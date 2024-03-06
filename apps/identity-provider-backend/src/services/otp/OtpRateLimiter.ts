import { createHash } from 'crypto'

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

// set the default try timeout settings, but this can be overridden if needed in the future
const DEFAULT_RETRY_TIMEOUTS = Object.freeze({
  1: 60,
  2: 90,
  3: 120,
  4: 300,
  5: 600,
  6: 60 * 60 * 24,
} as const)

type RetryTimeoutKey = keyof typeof DEFAULT_RETRY_TIMEOUTS

const NEXT_RETRY_TIME_KEY = 'next:retry'

export abstract class OtpRateLimiter implements IOtp {
  abstract _otpStorage: IOTPStorage
  private _redisClient: Redis | undefined
  private _rateLimiter: RateLimiter | undefined

  constructor(namespace: string, maxRetry: number, duration: number) {
    if (C.redisClient != null) {
      this._redisClient = C.redisClient
      this._rateLimiter = new RateLimiter({
        db: C.redisClient,
        max: maxRetry,
        duration,
        namespace,
      })
    }
  }

  protected async getNextRetryRemainingTime(
    identifier: string,
    action?: string
  ): Promise<number> {
    if (this._rateLimiter == null) {
      // this should only happens on local development
      // redis must have been set in prod, so there is pretty much for dev only.
      // for dev, even if there is no redis running in local, the code should still work
      return this.getRemainingTime(1)
    }

    const hashedIdentifier = this.hashIdentifier(identifier, action)
    const limit = await this._rateLimiter.get({
      id: hashedIdentifier,
    })
    // remainingRetry === ${ maxRetry } , ${ maxRetry - 1 } , ... , 0
    const remainingRetries = limit.remaining

    let remainingTimeForNextRetry: number
    if (remainingRetries > 0) {
      remainingTimeForNextRetry = this.getRemainingTime(
        // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- it is safe here since we are responsible for calculating the remainingRetries
        (limit.total - remainingRetries + 1) as RetryTimeoutKey
      )
    } else {
      // no more retry
      const maxRetryTimeoutKey = parseInt(
        Object.keys(DEFAULT_RETRY_TIMEOUTS).sort().slice(-1).at(0) ?? ''
      )

      remainingTimeForNextRetry = this.getRemainingTime(
        // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- it is safe here since we are responsible for calculating the maxRetryTimeoutKey
        maxRetryTimeoutKey as RetryTimeoutKey
      )

      if (this._redisClient != null) {
        await this._redisClient.set(
          identifier,
          Date.now() + remainingTimeForNextRetry * 1000
        )
        await this._redisClient.expire(identifier, remainingTimeForNextRetry)
      }
    }

    await this.setNextRetryTime(hashedIdentifier, remainingTimeForNextRetry)
    return remainingTimeForNextRetry
  }

  private getRemainingTime(retryTimeoutKey: RetryTimeoutKey): number {
    return DEFAULT_RETRY_TIMEOUTS[retryTimeoutKey]
  }

  private async setNextRetryTime(
    hashedIdentifier: string,
    remainingTimeForNextRetry: number
  ): Promise<void> {
    if (this._redisClient != null) {
      const nextRetryTime = Date.now() + remainingTimeForNextRetry * 1000
      await this._redisClient.hset(
        NEXT_RETRY_TIME_KEY,
        hashedIdentifier,
        nextRetryTime
      )
    }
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
    action?: string
  ): Promise<number> {
    if (this._redisClient == null) {
      // this should only happens on local development
      return 0
    }

    const hashedIdentifier = this.hashIdentifier(identifier, action)
    const savedNextRetryTime = parseInt(
      (await this._redisClient.hget(NEXT_RETRY_TIME_KEY, hashedIdentifier)) ??
        '0'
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

  private hashIdentifier(identifier: string, action?: string): string {
    return createHash('sha256')
      .update(action != null ? `${identifier}:${action}` : identifier)
      .digest('hex')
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
}
