import { GenerateOtpResponse, VerifyOtpResponse } from './IOtp'
import { IOtpStorage } from './IOtpStorage'
import { OtpRateLimiter } from './OtpRateLimiter'

const RATE_LIMITER_NAMESPACE = 'rateLimiter:email:otp'
const RATE_LIMITER_MAX_RETRY = 5
const RATE_LIMITER_DURATION = 1000 * 60 * 60 * 24

const EMAIL_SEND_OTP_RETRIES = Object.freeze({
  1: 10,
  2: 20,
  3: 30,
  4: 300,
  5: 600,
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

// TODO: Change this to inject Rate Limiter as a dependency it's not an extension of that class
export class EmailOtpService extends OtpRateLimiter {
  _otpStorage: IOtpStorage

  constructor(otpStorage: IOtpStorage) {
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
    const { timestampOfNextRetry, canRetry: canRetrySending } =
      await this.getTimestampOfNextRetry(email, 'sendOtp')

    if (canRetrySending) {
      // user is allowed to send otp immediately
      const otp = Math.floor(Math.random() * 1000000)
        .toString()
        .padStart(6, '0')
      await this._otpStorage.setOtp(email, otp, 'email')
      const newlySetTimestampOfNextRetry = await this.setTimestampOfNextRetry(
        email,
        'sendOtp'
      )

      // A new code warrants new retries, so we clear the old timeout
      await this.clearTimestampOfNextRetry(email, 'verifyOtp')

      console.log(
        `sending OTP, otp=${otp}, newlySetTimestampOfNextRetry=${newlySetTimestampOfNextRetry}`
      )

      return {
        otp,
        timestampOfNextRetry: newlySetTimestampOfNextRetry,
      }
    }

    console.log(`can't send OTP, timestampOfNextRetry=${timestampOfNextRetry}`)

    return {
      otp: null,
      timestampOfNextRetry,
    }
  }

  async verifyOtp(email: string, otp: string): Promise<VerifyOtpResponse> {
    const { timestampOfNextRetry, canRetry: canRetryVerifying } =
      await this.getTimestampOfNextRetry(email, 'verifyOtp')

    const newlySetTimestampOfNextRetry = await this.setTimestampOfNextRetry(
      email,
      'verifyOtp'
    )

    if (canRetryVerifying) {
      // user is allowed to verify otp immediately
      const savedOtp = await this._otpStorage.getOtp(email, 'email')

      if (savedOtp === otp) {
        await this._otpStorage.deleteOtp(email, 'email')

        /*
         * On successful verification we clear the remaining timestamps
         * to ensure that if the user logs out and wants to log back in,
         * they don't need to wait.
         */
        await this.clearTimestampOfNextRetry(email, 'sendOtp')
        await this.clearTimestampOfNextRetry(email, 'verifyOtp')
        return {
          isVerified: true,
          errorType: undefined,
          timestampOfNextRetry: undefined,
        }
      }

      let errorType:
        | 'codeIncorrect'
        | 'revalidateTimeout'
        | 'codeNoLongerValid'
        | undefined
      if (savedOtp == null) {
        errorType = 'codeNoLongerValid'
      } else if (otp.length !== 6 || savedOtp !== otp) {
        errorType = 'codeIncorrect'
      } else if (newlySetTimestampOfNextRetry >= Date.now()) {
        errorType = 'revalidateTimeout'
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- condition left for readability
      }

      return {
        isVerified: false,
        errorType,
        timestampOfNextRetry: newlySetTimestampOfNextRetry,
      }
    }

    return {
      isVerified: false,
      errorType: 'revalidateTimeout',
      timestampOfNextRetry,
    }
  }

  /**
   *  this function is not used at this moment
   */
  async isOtpVerified(): Promise<boolean> {
    return Promise.resolve(true)
  }
}
