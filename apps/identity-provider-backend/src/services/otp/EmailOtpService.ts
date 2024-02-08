import { GenerateOtpResponse } from './IOtp'
import { IOTPStorage } from './IOtpStorage'
import { OtpRateLimiter } from './OtpRateLimiter'

const RATE_LIMITER_NAMESPACE = 'email:otp'
const RATE_LIMITER_MAX_RETRY = 5
const RATE_LIMITER_DURATION = 1000 * 60 * 60 * 24

export class EmailOtpService extends OtpRateLimiter {
  _otpStorage: IOTPStorage

  constructor(otpStorage: IOTPStorage) {
    super(RATE_LIMITER_NAMESPACE, RATE_LIMITER_MAX_RETRY, RATE_LIMITER_DURATION)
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
    const now = Date.now()
    const nextRetryTime = await this.getNextRetryTime(email)

    if (now >= nextRetryTime) {
      const otp = Math.floor(Math.random() * 1000000)
        .toString()
        .padStart(6, '0')
      await this._otpStorage.setOTP(email, otp)

      return {
        otp,
        retryRemainingTime: await this.getNextRetryRemainingTime(email),
      }
    }

    return {
      otp: null,
      retryRemainingTime: Math.ceil((nextRetryTime - now) / 1000),
    }
  }

  async verifyOtp(email: string, otp: string): Promise<string | null> {
    if (otp.length !== 6) return 'Incorrect code entered'
    const savedOTP = await this._otpStorage.getOTP(email)
    if (savedOTP == null) return 'Password is no longer valid'
    if (savedOTP === otp) {
      await this._otpStorage.removeOTP(email)
      return 'code valid'
    }
    return 'Incorrect one-time password entered'
  }

  /**
   *  this function is not used at this moment
   */
  async isOtpVerified(): Promise<boolean> {
    return Promise.resolve(true)
  }

  /**
   *
   * @param key
   *
   * Increment the retry count; if no key is found, initialize it as zero.
   *
   */
  incrementRetryCount(
    key: string,
  ): Promise<void> {
    return this._otpStorage.incrementRetryCount(key)
  }
  
  /**
   *
   * @param key
   *
   * Retrieves the retry count for the given key
   *
   */
  getRetryCount(
    key: string,
  ): Promise<number> {
    return this._otpStorage.getRetryCount(key)
  }
  
   /**
   *
   * @param key
   * @param expire
   *
   * Set the expire date for a given key
   *
   */
  setExpire(
    key: string,
    expire: number,
  ): Promise<void> {
    return this._otpStorage.setExpire(key, expire)
  }
  
  /**
   *
   * @param key
   * @param expire
   *
   * Deletes the OTP
   *
   */
  removeOtp(email: string,): Promise<void> {
    return this._otpStorage.removeOTP(email)
  }
}
