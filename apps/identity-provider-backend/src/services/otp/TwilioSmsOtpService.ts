/* eslint-disable @typescript-eslint/no-unsafe-assignment -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-disable @typescript-eslint/no-unsafe-call -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-disable @typescript-eslint/no-unsafe-return -- the lint issue all comes form the twilio api call which we can trust */

import { createHash } from 'crypto'
import { Address } from '@futureverse/experience-sdk'
import * as t from 'io-ts'
import TwilioSDK from 'twilio'

import { hush } from '../../common'
import { identityProviderBackendLogger } from '../../logger'
import { SendOtpResponse } from './IOtp'
import { IOTPStorage } from './IOtpStorage'

import { OtpRateLimiter, SendOTPAction } from './OtpRateLimiter'

const STORAGE_KEY = '2fa:sms:verified'
const RATELIMITER_NAMESPACE = '2af:sms:phonenumber'
const RATELIMITER_MAX_RETRY = 5
const RATELIMITER_DURATION = 1000 * 60 * 60 * 24

const TWILIO_RATE_LIMIT_UNIQUE_NAME = 'user_ip_address_and_ph_number_hash'
const TWILIO_RATE_LIMIT_INTERVAL_SECONDS = 24 * 60 * 60
const TWILIO_RATE_LIMIT_MAX_PER_INTERVAL = 20

export class TwilioSmsOtpService extends OtpRateLimiter {
  _otpStorage
  private _twilioClient
  private _twilioSmsServiceId
  private _twilioRateLimitSid

  constructor(
    otpStorage: IOTPStorage,
    twilioAccountId: string,
    twilioAuthToken: string,
    twilioSmsServiceId: string
  ) {
    super(RATELIMITER_NAMESPACE, RATELIMITER_MAX_RETRY, RATELIMITER_DURATION)
    this._otpStorage = otpStorage
    this._twilioClient = TwilioSDK(twilioAccountId, twilioAuthToken)
    this._twilioSmsServiceId = twilioSmsServiceId
    void this.initRateLimit()
  }

  // Create/Update rate limit for the verification service
  async initRateLimit() {
    try {
      identityProviderBackendLogger.info('started: init rate limit for Twilio')
      const allRateLimits = await this._twilioClient.verify.v2
        .services(this._twilioSmsServiceId)
        .rateLimits.list({ limit: 100 })

      const existingRateLimit = allRateLimits.find(
        (r) => r.uniqueName === TWILIO_RATE_LIMIT_UNIQUE_NAME
      )

      if (existingRateLimit == null) {
        identityProviderBackendLogger.info('Creating rate limit for Twilio')
        const newRateLimit = await this._twilioClient.verify.v2
          .services(this._twilioSmsServiceId)
          .rateLimits.create({
            description: 'Futurepass SMS 2FA Rate Limit',
            uniqueName: TWILIO_RATE_LIMIT_UNIQUE_NAME,
          })
        this._twilioRateLimitSid = newRateLimit.sid
      } else {
        this._twilioRateLimitSid = existingRateLimit.sid
      }

      const existingBuckets = await this._twilioClient.verify.v2
        .services(this._twilioSmsServiceId)
        .rateLimits(this._twilioRateLimitSid)
        .buckets.list({ limit: 1 })

      const bucket = existingBuckets[0]
      if (bucket == null) {
        identityProviderBackendLogger.info(
          'creating rate bucket limit bucket for Twilio'
        )
        await this._twilioClient.verify.v2
          .services(this._twilioSmsServiceId)
          .rateLimits(this._twilioRateLimitSid)
          .buckets.create({
            max: TWILIO_RATE_LIMIT_MAX_PER_INTERVAL,
            interval: TWILIO_RATE_LIMIT_INTERVAL_SECONDS,
          })
      }
      if (
        bucket != null &&
        (bucket.max !== TWILIO_RATE_LIMIT_MAX_PER_INTERVAL ||
          bucket.interval !== TWILIO_RATE_LIMIT_INTERVAL_SECONDS)
      ) {
        identityProviderBackendLogger.info(
          'updating rate limit bucket for Twilio'
        )
        await this._twilioClient.verify.v2
          .services(this._twilioSmsServiceId)
          .rateLimits(this._twilioRateLimitSid)
          .buckets(bucket.sid)
          .update({
            max: TWILIO_RATE_LIMIT_MAX_PER_INTERVAL,
            interval: TWILIO_RATE_LIMIT_INTERVAL_SECONDS,
          })
      }
      identityProviderBackendLogger.info('finished: init rate limit for Twilio')
    } catch (e) {
      identityProviderBackendLogger.error(
        `Failed to init rate limit for Twilio`,
        4004507,
        {
          error: e,
        }
      )
    }
  }

  async sendOtp(
    phoneNumber: string,
    clientIp: string | null
  ): Promise<SendOtpResponse> {
    const validPhoneNumber = await this.lookupPhoneNumber(phoneNumber)

    if (validPhoneNumber == null) {
      return {
        isOtpGenerated: false,
        retryRemainingTime: 0,
      }
    }

    if (clientIp == null) {
      throw new Error('clientIp is required to send otp')
    }

    const now = Date.now()
    const nextRetryTime = await this.getNextRetryTime(
      validPhoneNumber,
      SendOTPAction
    )

    if (now >= nextRetryTime) {
      // https://www.twilio.com/docs/verify/api/verification
      const requestStartTime = identityProviderBackendLogger.streamApiData(
        `Calling Twilio API to send otp`,
        4004503,
        'POST'
      )
      const smsVerificationResponse = await this._twilioClient.verify.v2
        .services(this._twilioSmsServiceId)
        .verifications.create({
          to: validPhoneNumber,
          channel: 'sms',
          rateLimits:
            this._twilioRateLimitSid != null
              ? {
                  [TWILIO_RATE_LIMIT_UNIQUE_NAME]: `${clientIp}:${createHash(
                    'sha256'
                  )
                    .update(validPhoneNumber)
                    .digest('hex')}`,
                }
              : undefined,
        })

      identityProviderBackendLogger.streamApiData(
        `Calling Twilio API to send otp`,
        4004503,
        'GET',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- we know that smsVerificationResponse.valid is a string
        smsVerificationResponse.status,
        requestStartTime
      )
      if (smsVerificationResponse.status !== 'pending') {
        return {
          isOtpGenerated: false,
          retryRemainingTime: 0,
        }
      }

      return {
        isOtpGenerated: true,
        retryRemainingTime: await this.getNextRetryRemainingTime(
          validPhoneNumber,
          SendOTPAction
        ),
      }
    }

    return {
      isOtpGenerated: false,
      retryRemainingTime: Math.ceil((nextRetryTime - now) / 1000),
    }
  }

  async verifyOtp(
    phoneNumber: string,
    code: string,
    options?: unknown
  ): Promise<string | null> {
    const validPhoneNumber = await this.lookupPhoneNumber(phoneNumber)

    if (validPhoneNumber == null) {
      return null
    }

    const requestStartTime = identityProviderBackendLogger.streamApiData(
      `Calling Twilio API to verify otp`,
      4004504,
      'GET'
    )
    const smsVerificationCheckResponse = await this._twilioClient.verify.v2
      .services(this._twilioSmsServiceId)
      .verificationChecks.create({ to: validPhoneNumber, code })

    identityProviderBackendLogger.streamApiData(
      `Calling Twilio API to verify otp`,
      4004504,
      'GET',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- we know that lookupResponse.valid is a string
      smsVerificationCheckResponse.status,
      requestStartTime
    )

    if (smsVerificationCheckResponse.status !== 'approved') {
      return null
    }

    const verifyOtpOption = hush(VerifyOtpOptions.decode(options))

    if (verifyOtpOption != null) {
      await this._otpStorage.setVerifiedOtp(
        STORAGE_KEY,
        verifyOtpOption.eoa.toLowerCase(),
        JSON.stringify({
          verifiedSmsOTPSid: smsVerificationCheckResponse.sid,
        })
      )
    }

    return smsVerificationCheckResponse.sid
  }

  async isOtpVerified(options?: unknown): Promise<boolean> {
    const verifyOtpOption = hush(VerifyOtpOptions.decode(options))

    if (verifyOtpOption != null) {
      const verifiedOtp = await this._otpStorage.getVerifiedOtp(
        STORAGE_KEY,
        verifyOtpOption.eoa.toLowerCase()
      )

      return verifiedOtp != null
    }

    return true
  }

  private async lookupPhoneNumber(phoneNumber: string): Promise<string | null> {
    // check if it is a valid phone number user twilio lookup v2 api
    // https://www.twilio.com/docs/lookup/v2-api
    const requestStartTime = identityProviderBackendLogger.streamApiData(
      `Calling Twilio API to lookup phone number`,
      4004505,
      'GET'
    )

    const lookupResponse = await this._twilioClient.lookups.v2
      .phoneNumbers(phoneNumber)
      .fetch()

    identityProviderBackendLogger.streamApiData(
      `Calling Twilio API to lookup phone number`,
      4004505,
      'GET',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- we know that lookupResponse.valid is a boolean
      lookupResponse.valid ? 'valid' : 'invalid',
      requestStartTime
    )

    if (!lookupResponse.valid) {
      return null
    }

    return lookupResponse.phoneNumber
  }
}

export const VerifyOtpOptions = t.type(
  {
    eoa: Address,
  },
  'VerifyOtpOptions'
)
export type VerifyOtpOptions = t.TypeOf<typeof VerifyOtpOptions>

/* eslint-enable @typescript-eslint/no-unsafe-assignment -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-enable @typescript-eslint/no-unsafe-call -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-enable @typescript-eslint/no-unsafe-member-access -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-enable @typescript-eslint/no-unsafe-return -- the lint issue all comes form the twilio api call which we can trust */
