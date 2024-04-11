import { GenerateOtpResponse, VerifyOtpResponse } from './IOtp'
import { IOTPStorage } from './IOtpStorage'
import { OtpRateLimiter } from './OtpRateLimiter'

const RATE_LIMITER_NAMESPACE = 'email:otp'
const RATE_LIMITER_MAX_RETRY = 5
const RATE_LIMITER_DURATION = 1000 * 60 * 60 * 24

const RATE_LIMITER_SEND_OTP_ACTION = 'sendOtp'
const RATE_LIMITER_VERIFY_OTP_ACTION = 'verifyOtp'

const EMAIL_SEND_OTP_RETRIES = Object.freeze({
  1: 300,
  2: 300,
  3: 300,
  4: 300,
  5: 300,
  6: 60 * 60 * 24,
})

const EMAIL_VERIFY_OTP_RETRIES = Object.freeze({
  1: 0,
  2: 0,
  3: 0,
  4: 60,
  5: 60,
  6: 60 * 60 * 24,
})
export class EmailOtpService extends OtpRateLimiter {
  _otpStorage: IOTPStorage

  constructor(otpStorage: IOTPStorage) {
    super(
      RATE_LIMITER_NAMESPACE,
      RATE_LIMITER_MAX_RETRY,
      RATE_LIMITER_DURATION,
      EMAIL_SEND_OTP_RETRIES,
      EMAIL_VERIFY_OTP_RETRIES
    )
    this._otpStorage = otpStorage
  }

  /**
   *
   * @param email
   * @returns otp
   * @returns retryRemainingTime
   *
   * This method generates the otp only but doesn't actually send the otp to user
   * There 2 reasons why we keep using this function name
   * 1, EmailOtpService extends OtpRateLimiter. OtpRateLimiter is an interface defines all the name of abstract methods. If we want to change the name here, we change everything
   * 2, EmailOtpService is migrated from a legacy implementation otp.ts. We want to follow the legacy naming convention
   *
   * The actual send otp operation happens in LoginEmailRouterController.ts
   *
   */
  async sendOtp(email: string): Promise<GenerateOtpResponse> {
    const identifierActionNextRetryTime = await this.getNextRetryTime(
      email,
      RATE_LIMITER_SEND_OTP_ACTION
    )
    const identifierNextRetryTime = await this.getIdentifierNextRetryTime(email)

    if (identifierActionNextRetryTime === 0 && identifierNextRetryTime === 0) {
      // user is allowed to send otp immediately
      const otp = Math.floor(Math.random() * 1000000)
        .toString()
        .padStart(6, '0')
      await this._otpStorage.setOTP(email, otp)

      await this.resetVerifyRetryTime(email)

      return {
        otp,
        retryRemainingTime: await this.getNextRetryRemainingTime(
          email,
          RATE_LIMITER_SEND_OTP_ACTION
        ),
      }
    }

    return {
      otp: null,
      retryRemainingTime:
        identifierNextRetryTime > 0
          ? Math.ceil((identifierNextRetryTime - Date.now()) / 1000)
          : Math.ceil((identifierActionNextRetryTime - Date.now()) / 1000),
    }
  }

  async verifyOtp(email: string, otp: string): Promise<VerifyOtpResponse> {
    const identifierActionNextRetryTime = await this.getNextRetryTime(
      email,
      RATE_LIMITER_VERIFY_OTP_ACTION
    )

    if (identifierActionNextRetryTime === 0) {
      // user is allowed to verify otp immediately
      const savedOTP = await this._otpStorage.getOTP(email)
      if (savedOTP === otp) {
        await this._otpStorage.removeOTP(email)
        return {
          isVerified: true,
          message: 'code valid',
        }
      }

      const retryRemainingTime = await this.getNextRetryRemainingTime(
        email,
        RATE_LIMITER_VERIFY_OTP_ACTION
      )

      let message = ''
      if (otp.length !== 6) message = 'Incorrect code entered'
      if (savedOTP == null) message = 'Password is no longer valid'
      if (savedOTP !== otp) message = 'Incorrect one-time password entered'

      if (message.length > 0) {
        return {
          isVerified: false,
          message: `${message}. ${this.createRetryMessage(
            retryRemainingTime
          )} `,
        }
      }
    }

    return {
      isVerified: false,
      message: this.createRetryMessage(
        Math.ceil((identifierActionNextRetryTime - Date.now()) / 1000)
      ),
    }
  }

  private createRetryMessage(retryRemainingTime: number): string {
    if (retryRemainingTime === 0) {
      return 'Please retry'
    }
    return `Please retry in ${this.formatTimeSimplified(retryRemainingTime)}`
  }

  private formatTimeSimplified(seconds: number) {
    const hours = Math.floor(seconds / 3600)
    seconds %= 3600
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60

    if (hours > 0) {
      return hours + (hours === 1 ? ' hour' : ' hours')
    }

    if (minutes > 0) {
      return minutes + (minutes === 1 ? ' minute' : ' minutes')
    }

    return remainingSeconds + (remainingSeconds === 1 ? ' second' : ' seconds')
  }

  /**
   *  this function is not used at this moment
   */
  async isOtpVerified(): Promise<boolean> {
    return Promise.resolve(true)
  }
}
