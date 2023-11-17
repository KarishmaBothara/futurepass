/* eslint-disable @typescript-eslint/no-unsafe-assignment -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-disable @typescript-eslint/no-unsafe-call -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-disable @typescript-eslint/no-unsafe-return -- the lint issue all comes form the twilio api call which we can trust */

import { Address } from '@futureverse/experience-sdk';
import * as t from 'io-ts';
import TwilioSDK from 'twilio';

import { hush } from '../../common';
import { SendOtpResponse } from './IOtp';
import { IOTPStorage } from './IOtpStorage';

import { OtpRateLimiter } from './OtpRateLimiter';

const STORAGE_KEY = '2fa:sms:verified';
const RATELIMITER_NAMESPACE = '2af:sms:phonenumber';
const RATELIMITER_MAX_RETRY = 5;
const RATELIMITER_DURATION = 1000 * 60 * 60 * 24;

export class TwilioSmsOtpService extends OtpRateLimiter {
  _otpStorage;
  private _twilioClient;
  private _twilioSmsServiceId;

  constructor(
    otpStorage: IOTPStorage,
    twilioAccountId: string,
    twilioAuthToken: string,
    twilioSmsServiceId: string
  ) {
    super(RATELIMITER_NAMESPACE, RATELIMITER_MAX_RETRY, RATELIMITER_DURATION);
    this._otpStorage = otpStorage;
    this._twilioClient = TwilioSDK(twilioAccountId, twilioAuthToken);
    this._twilioSmsServiceId = twilioSmsServiceId;
  }

  async sendOtp(phoneNumber: string): Promise<SendOtpResponse> {
    const validPhoneNumber = await this.lookupPhoneNumber(phoneNumber);

    if (validPhoneNumber == null) {
      return {
        isOtpGenerated: false,
        retryRemainingTime: 0,
      };
    }

    const now = Date.now();
    const nextRetryTime = await this.getNextRetryTime(validPhoneNumber);

    if (now >= nextRetryTime) {
      // https://www.twilio.com/docs/verify/api/verification
      const smsVerificationResponse = await this._twilioClient.verify.v2
        .services(this._twilioSmsServiceId)
        .verifications.create({ to: validPhoneNumber, channel: 'sms' });

      if (smsVerificationResponse.status !== 'pending') {
        return {
          isOtpGenerated: false,
          retryRemainingTime: 0,
        };
      }

      return {
        isOtpGenerated: true,
        retryRemainingTime: await this.getNextRetryRemainingTime(
          validPhoneNumber
        ),
      };
    }

    return {
      isOtpGenerated: false,
      retryRemainingTime: Math.ceil((nextRetryTime - now) / 1000),
    };
  }

  async verifyOtp(
    phoneNumber: string,
    code: string,
    options?: unknown
  ): Promise<string | null> {
    const validPhoneNumber = await this.lookupPhoneNumber(phoneNumber);

    if (validPhoneNumber == null) {
      return null;
    }

    const smsVerificationCheckResponse = await this._twilioClient.verify.v2
      .services(this._twilioSmsServiceId)
      .verificationChecks.create({ to: validPhoneNumber, code });

    if (smsVerificationCheckResponse.status !== 'approved') {
      return null;
    }

    const verifyOtpOption = hush(VerifyOtpOptions.decode(options));

    if (verifyOtpOption != null) {
      await this._otpStorage.setVerifiedOtp(
        STORAGE_KEY,
        verifyOtpOption.eoa.toLowerCase(),
        JSON.stringify({
          verifiedSmsOTPSid: smsVerificationCheckResponse.sid,
        })
      );
    }

    return smsVerificationCheckResponse.sid;
  }

  async isOtpVerified(options?: unknown): Promise<boolean> {
    const verifyOtpOption = hush(VerifyOtpOptions.decode(options));

    if (verifyOtpOption != null) {
      const verifiedOtp = await this._otpStorage.getVerifiedOtp(
        STORAGE_KEY,
        verifyOtpOption.eoa.toLowerCase()
      );

      return verifiedOtp != null;
    }

    return true;
  }

  private async lookupPhoneNumber(phoneNumber: string): Promise<string | null> {
    // check if it is a valid phone number user twilio lookup v2 api
    // https://www.twilio.com/docs/lookup/v2-api
    const loopupResponse = await this._twilioClient.lookups.v2
      .phoneNumbers(phoneNumber)
      .fetch();

    if (!loopupResponse.valid) {
      return null;
    }

    return loopupResponse.phoneNumber;
  }
}

export const VerifyOtpOptions = t.type(
  {
    eoa: Address,
  },
  'VerifyOtpOptions'
);
export type VerifyOtpOptions = t.TypeOf<typeof VerifyOtpOptions>;

/* eslint-enable @typescript-eslint/no-unsafe-assignment -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-enable @typescript-eslint/no-unsafe-call -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-enable @typescript-eslint/no-unsafe-member-access -- the lint issue all comes form the twilio api call which we can trust */
/* eslint-enable @typescript-eslint/no-unsafe-return -- the lint issue all comes form the twilio api call which we can trust */
