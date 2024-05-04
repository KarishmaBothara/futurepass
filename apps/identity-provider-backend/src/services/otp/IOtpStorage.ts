import Redis from 'ioredis'

export interface IOTPStorage {
  setEmailOtp(email: string, otp: string): Promise<void>
  getEmailOtp(email: string): Promise<string | null>
  removeEmailOtp(email: string): Promise<void>
  setVerifiedSmsOtp(key: string, field: string, otp: string): Promise<void>
  getVerifiedSmsOtp(key: string, field: string): Promise<string | null>
}

export const OTP_EXPIRES_IN = 5 * 60 // 5 minutes

// TODO: Split this into one Email and one SMS class, they have no overlap
export class RedisOTPStorage implements IOTPStorage {
  private readonly redisClient: Redis
  constructor(redisClient: Redis) {
    this.redisClient = redisClient
  }
  private key(email: string) {
    return `otp:${email}`
  }

  public async setEmailOtp(email: string, otp: string) {
    await this.redisClient.set(this.key(email), otp, 'EX', OTP_EXPIRES_IN)
  }

  public async getEmailOtp(email: string): Promise<string | null> {
    return await this.redisClient.get(this.key(email))
  }

  public async removeEmailOtp(email: string): Promise<void> {
    await this.redisClient.del(this.key(email))
  }

  public async setVerifiedSmsOtp(
    key: string,
    field: string,
    value: string
  ): Promise<void> {
    await this.redisClient.set(`${key}:${field}`, value, 'EX', OTP_EXPIRES_IN)
  }

  public async getVerifiedSmsOtp(
    key: string,
    field: string
  ): Promise<string | null> {
    return await this.redisClient.get(`${key}:${field}`)
  }
}

// In-memory storage for OTPs
export class MemoryOTPStorage implements IOTPStorage {
  private store: Record<string, string> = {}
  private retryStorage: Record<string, number> = {}

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  public async setEmailOtp(email: string, otp: string) {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[email] could be undefined at runtime
    if (this.store[email] == null) {
      this.store[email] = otp

      setTimeout(() => {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- it is safe to delete since we know email is the key of this.store
        delete this.store[email]
      }, OTP_EXPIRES_IN * 1000)
    }
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  public async getEmailOtp(email: string): Promise<string | null> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[email] could be undefined at runtime
    return this.store[email] ?? null
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  public async removeEmailOtp(email: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- it is safe to delete since we know email is the key of this.store
    delete this.store[email]
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  public async setVerifiedSmsOtp(
    key: string,
    field: string,
    value: string
  ): Promise<void> {
    const storeKey = `${key}:${field}`
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[storeKey] could be undefined at runtime
    if (this.store[storeKey] == null) {
      this.store[storeKey] = value

      setTimeout(() => {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- it is safe to delete since we know storeKey is the key of this.store
        delete this.store[storeKey]
      }, OTP_EXPIRES_IN * 1000)
    }
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  public async getVerifiedSmsOtp(
    key: string,
    field: string
  ): Promise<string | null> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[`${key}:${field}`] could be undefined at runtime
    return this.store[`${key}:${field}`] ?? null
  }
}
