import RateLimiter from 'async-ratelimiter'
import { Redis } from 'ioredis'
import { config as C } from '../../serverConfig'
import {
  GenerateOtpResponse,
  IOtp,
  SendOtpResponse,
  VerifyOtpResponse,
} from './IOtp'
import { IOTPStorage } from './IOtpStorage'

// These can be overriden in the constructor if needed.
const DEFAULT_SEND_RETRY_TIMEOUTS = Object.freeze({
  1: 10,
  2: 20,
  3: 30,
  4: 300,
  5: 600,
  6: 60 * 60 * 24,
} as const)

const DEFAULT_VERIFY_RETRY_TIMEOUTS = Object.freeze({
  1: 0,
  2: 15,
  3: 30,
  4: 60,
  5: 300,
  6: 60 * 60 * 24,
} as const)

const TIMESTAMP_OF_NEXT_RETRY_REDIS_KEY = 'otp:timestampOfNextRetry'

type Action = 'sendOtp' | 'verifyOtp'

export abstract class OtpRateLimiter implements IOtp {
  abstract _otpStorage: IOTPStorage

  // TODO: Make these truly private with #
  // TODO: these should not be allowed to be undefined
  private _redisClient: Redis
  private _rateLimiter: RateLimiter
  private rateLimiterNamespace: string
  private sendRetryTimeouts: Record<number, number>
  private verifyRetryTimeouts: Record<number, number>

  constructor(
    namespace: string,
    maxRetry: number,
    duration: number,
    customSendRetryTimeouts?: Record<number, number>,
    customVerifyRetryTimeouts?: Record<number, number>
  ) {
    if (C.redisClient == null) {
      throw new Error('redisClient cannot be null')
    }

    this._redisClient = C.redisClient
    this._rateLimiter = new RateLimiter({
      db: C.redisClient,
      max: maxRetry,
      duration,
      namespace,
    })
    this.rateLimiterNamespace = namespace
    this.sendRetryTimeouts =
      customSendRetryTimeouts ?? DEFAULT_SEND_RETRY_TIMEOUTS
    this.verifyRetryTimeouts =
      customVerifyRetryTimeouts ?? DEFAULT_VERIFY_RETRY_TIMEOUTS
  }

  abstract sendOtp(
    sendOtpTo: string,
    clientIp: string | null
  ): Promise<SendOtpResponse | GenerateOtpResponse>
  abstract verifyOtp(
    sendOtpTo: string,
    otp: string,
    options?: unknown
  ): Promise<string | null | VerifyOtpResponse>
  abstract isOtpVerified(options?: unknown): Promise<boolean>

  /**
   * Hashes the identifier with action to obscure Redis keys.
   */
  private hashIdentifier(identifier: string, action?: string): string {
    // FIXME: just for testing
    return `${identifier}:${action ?? 'no-action'}`
    // return createHash('sha256')
    //   .update(action != null ? `${identifier}:${action}` : identifier)
    //   .digest('hex')
  }

  /**
   * Retrieves the retry timeout from the configured mapping.
   * @param retryTimeoutKey if out of bounds, the function will return the value of largest key
   * @param action the type of action (e.g. sendOtp or verifyOtp)
   */
  getRetryTimeout(retryTimeoutKey: number, action: Action): number {
    const timeoutsMapping =
      action === 'sendOtp' ? this.sendRetryTimeouts : this.verifyRetryTimeouts

    const maxMappingKey = parseInt(
      Object.keys(timeoutsMapping).sort().slice(-1).at(0) ?? '6'
    )

    if (retryTimeoutKey > maxMappingKey || retryTimeoutKey === 0) {
      return timeoutsMapping[maxMappingKey]
    }

    return timeoutsMapping[retryTimeoutKey]
  }

  /**
   * Calculates the time remaining until next OTP retry (i.e. when the next OTP can be sent).
   * @param identifier of the record (e.g. email or phone number)
   * @param action the type of action (e.g. sendOtp or verifyOtp)
   * @returns
   */
  protected async getTimeoutUntilNextRetry(
    identifier: string,
    action: Action
  ): Promise<number> {
    const hashedIdentifier = this.hashIdentifier(identifier, action)

    const rateLimit = await this._rateLimiter.get({
      id: hashedIdentifier,
    })
    console.log(
      '🚀 ~ rateLimit:',
      rateLimit.remaining,
      rateLimit.reset,
      rateLimit.total
    )

    let remainingTimeUntilNextRetry: number
    if (rateLimit.remaining > 0) {
      remainingTimeUntilNextRetry = this.getRetryTimeout(
        rateLimit.total - rateLimit.remaining + 1,
        action
      )
    } else {
      remainingTimeUntilNextRetry = this.getRetryTimeout(0, action)

      await this._redisClient.set(
        identifier,
        Date.now() + remainingTimeUntilNextRetry * 1000,
        'EX',
        remainingTimeUntilNextRetry
      )
    }

    const nextRetryTime = Date.now() + remainingTimeUntilNextRetry * 1000
    await this._redisClient.hset(
      TIMESTAMP_OF_NEXT_RETRY_REDIS_KEY,
      hashedIdentifier,
      nextRetryTime
    )

    return remainingTimeUntilNextRetry
  }

  protected async setTimestampOfNextRetry(
    identifier: string,
    action: Action
  ): Promise<number> {
    const hashedIdentifier = this.hashIdentifier(identifier, action)

    const rateLimit = await this._rateLimiter.get({
      id: hashedIdentifier,
    })

    const nextRetryTimeout = this.getRetryTimeout(
      rateLimit.remaining > 0 ? rateLimit.total - rateLimit.remaining + 1 : 0,
      action
    )

    const timestampOfNextRetry = Date.now() + nextRetryTimeout * 1000

    // Clear the previous timestamp before setting a new one
    // await this._redisClient.hdel(
    //   TIMESTAMP_OF_NEXT_RETRY_REDIS_KEY,
    //   hashedIdentifier
    // )

    await this._redisClient.hset(
      TIMESTAMP_OF_NEXT_RETRY_REDIS_KEY,
      hashedIdentifier,
      timestampOfNextRetry
    )

    return timestampOfNextRetry
  }

  protected async getTimestampOfNextRetry(
    identifier: string,
    action: Action
  ): Promise<{ timestampOfNextRetry: number; canRetry: boolean }> {
    const hashedIdentifier = this.hashIdentifier(identifier, action)
    const timestampOfNextRetry = parseInt(
      (await this._redisClient.hget(
        TIMESTAMP_OF_NEXT_RETRY_REDIS_KEY,
        hashedIdentifier
      )) ?? '0'
    )

    return {
      timestampOfNextRetry,
      canRetry: Date.now() >= timestampOfNextRetry,
    }
  }

  /**
   * Clears the OTP timestamp and rate limiter entry of the next retry.
   * @param identifier of the record (email or phone number)
   * @param action the type of action (sendOtp or verifyOtp)
   */
  protected async clearTimestampOfNextRetry(
    identifier: string,
    action: Action
  ) {
    const hashedIdentifier = this.hashIdentifier(identifier, action)
    await this._redisClient.hdel(
      TIMESTAMP_OF_NEXT_RETRY_REDIS_KEY,
      hashedIdentifier
    )

    await this._redisClient.del(
      `${this.rateLimiterNamespace}:${hashedIdentifier}`
    )
  }

  /**
   *
   * @param identifier
   * @param action
   *
   * @returns 0 or a future timestamp in milliseconds
   *          - 0 : user can retry immediately
   *          - future timestamp : user can retry after this timestamp
   *
   */
  protected async getNextRetryTime(
    identifier: string,
    action: Action
  ): Promise<number> {
    if (this._redisClient == null) {
      // this should only happens on local development
      return 0
    }

    const hashedIdentifier = this.hashIdentifier(identifier, action)
    const savedNextRetryTime = parseInt(
      (await this._redisClient.hget(
        TIMESTAMP_OF_NEXT_RETRY_REDIS_KEY,
        hashedIdentifier
      )) ?? '0'
    )
    console.log(
      '🚀 ~ savedNextRetryTime:',
      savedNextRetryTime,
      `next:retry${hashedIdentifier}`
    )

    const nextRetryTime = isNaN(savedNextRetryTime) ? 0 : savedNextRetryTime

    const now = Date.now()

    if (now < nextRetryTime) {
      // handle the case that the nextRetryTime is a future timestamp

      return nextRetryTime
    } else {
      // handle the case that the nextRetryTime is a past timestamp

      return 0
    }
  }

  /**
   *
   * @param identifier
   * @returns 0 or a future timestamp in milliseconds
   *          - 0 : identifier is not locked, user can retry immediately
   *          - future timestamp : identifier is locked, user can retry after this timestamp
   */
  protected async getIdentifierNextRetryTime(
    identifier: string
  ): Promise<number> {
    if (this._redisClient == null) {
      // this should only happens on local development
      return 0
    }

    const savedNextRetryTime = parseInt(
      (await this._redisClient.get(identifier)) ?? '0'
    )

    return isNaN(savedNextRetryTime) ? 0 : savedNextRetryTime
  }
}
