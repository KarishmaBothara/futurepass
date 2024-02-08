import { GenerateOtpResponse } from './IOtp'
import { IOTPStorage } from './IOtpStorage'
import { OtpRateLimiter } from './OtpRateLimiter'

const RATELIMITER_NAMESPACE = 'email:otp'
const RATELIMITER_MAX_RETRY = 5
const RATELIMITER_DURATION = 1000 * 60 * 60 * 24

export class EmailOtpService extends OtpRateLimiter {
  _otpStorage: IOTPStorage

  constructor(otpStorage: IOTPStorage) {
    super(RATELIMITER_NAMESPACE, RATELIMITER_MAX_RETRY, RATELIMITER_DURATION)
    this._otpStorage = otpStorage
  }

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
    return 'Incorrect code entered'
  }

  async isOtpVerified(): Promise<boolean> {
    // this function is not used at this moment
    return Promise.resolve(true)
  }
}
