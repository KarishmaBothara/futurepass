import Redis from 'ioredis'

export type OTP = string
export type Email = string

export interface IOTPStorage {
  setOTP(email: Email, otp: OTP): Promise<void>
  incrementRetryCount(key: string): Promise<void>
  getRetryCount(key: string): Promise<number>
  getOTP(email: Email): Promise<OTP | null>
  removeOTP(email: Email): Promise<void>
  setExpire(key: string, expire: number): Promise<void>
  setVerifiedOtp(key: string, field: string, otp: OTP): Promise<void>
  getVerifiedOtp(key: string, field: string): Promise<OTP | null>
}

const EXPIRE_IN = 3600 // One hour

export class RedisOTPStorage implements IOTPStorage {
  private readonly redisClient: Redis
  constructor(redisClient: Redis) {
    this.redisClient = redisClient
  }
  private key(email: Email) {
    return `OTP:${email}`
  }
  public async setExpire(key: string, expire: number) {
    await this.redisClient.expire(key, expire)
  }
  public async setOTP(email: Email, otp: OTP) {
    await this.redisClient.set(this.key(email), otp, 'EX', EXPIRE_IN)
  }

  public async incrementRetryCount(key: string) {
    await this.redisClient.incr(key)
  }
  public async getRetryCount(key: string): Promise<number> {
    const count = await this.redisClient.get(key)
    return count ? parseInt(count) : 0
  }
  public async getOTP(email: Email): Promise<OTP | null> {
    return (await this.redisClient.get(this.key(email))) ?? null
  }
  public async removeOTP(email: Email): Promise<void> {
    await this.redisClient.del(this.key(email))
  }

  public async setVerifiedOtp(
    key: string,
    field: string,
    value: string,
  ): Promise<void> {
    await this.redisClient.set(`${key}:${field}`, value, 'EX', EXPIRE_IN)
  }
  public async getVerifiedOtp(key: string, field: string): Promise<OTP | null> {
    return (await this.redisClient.get(`${key}:${field}`)) ?? null
  }
}

// In-memory storage for OTPs
export class MemoryOTPStorage implements IOTPStorage {
  private store: Record<Email, OTP> = {}
  private retryStorage: Record<string, number> = {}

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  public async setOTP(email: Email, otp: OTP) {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[email] could be undefined at runtime
    if (this.store[email] == null) {
      this.store[email] = otp

      setTimeout(() => {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- it is safe to delete since we know email is the key of this.store
        delete this.store[email]
      }, EXPIRE_IN * 1000)
    }
  }

  public async incrementRetryCount(key: string) {
    const promise = new Promise((resolve) => {
      if (!this.retryStorage[key]) {
        this.retryStorage[key] = 0;
      } else {
        this.retryStorage[key] += 1;
      }
      resolve(true)
    })
    await promise;
  }
  
  public async setExpire(_: string) {
    await Promise.resolve(true)
  }

  public async getRetryCount(key: string): Promise<number> {
    return Promise.resolve(this.retryStorage[key])
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  public async getOTP(email: Email): Promise<OTP | null> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[email] could be undefined at runtime
    return this.store[email] ?? null
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  public async removeOTP(email: Email): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- it is safe to delete since we know email is the key of this.store
    delete this.store[email]
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  public async setVerifiedOtp(
    key: string,
    field: string,
    value: string,
  ): Promise<void> {
    const storeKey = `${key}:${field}`
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[storeKey] could be undefined at runtime
    if (this.store[storeKey] == null) {
      this.store[storeKey] = value

      setTimeout(() => {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- it is safe to delete since we know storeKey is the key of this.store
        delete this.store[storeKey]
      }, EXPIRE_IN * 1000)
    }
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  public async getVerifiedOtp(key: string, field: string): Promise<OTP | null> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[`${key}:${field}`] could be undefined at runtime
    return this.store[`${key}:${field}`] ?? null
  }
}
