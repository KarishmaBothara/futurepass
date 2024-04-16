import * as ethers from 'ethers'
import Redis from 'ioredis'

export class NonceManager {
  private wallet: ethers.Wallet
  private store: RedisNonceStore | MemoryNonceStore
  private NONCE_LOCK = 'register:nonce:lock'
  private MAX_RETRY_TIME = 10 * 60 * 1000 // 10min

  constructor(
    wallet: ethers.Wallet,
    store: RedisNonceStore | MemoryNonceStore
  ) {
    this.wallet = wallet
    this.store = store
  }

  private nonceKey(walletAddress: string): string {
    return `nonceManager:${walletAddress.toLowerCase()}`
  }

  private getNextNonce = async (startTime = Date.now()) => {
    const key = this.nonceKey(this.wallet.address)

    // Check if the nonce key exists
    const keyExist = await this.store.exist(key)

    if (!keyExist) {
      // Acquire a lock for initialization
      const initLock = await this.store.setnx(this.NONCE_LOCK, 'INIT_LOCKED')

      const now = Date.now()
      if (initLock === 0) {
        if (now - startTime < this.MAX_RETRY_TIME) {
          // Another process is already initializing, wait and retry
          await new Promise((resolve) => setTimeout(resolve, 100))
          return this.getNextNonce(startTime) // Retry
        } else {
          throw new Error(
            `Timeout reached during initialization - ${now - startTime} - ${
              this.MAX_RETRY_TIME
            }`
          )
        }
      }
      try {
        // Initialization process
        const remoteCurrent = await this.wallet.getTransactionCount('pending')
        await this.store.setnx(key, (remoteCurrent - 1).toString())
        await this.store.expire(key, 1800)
        console.log('key no exist - initializing', remoteCurrent)
      } finally {
        // Release the initialization lock
        await this.store.del(this.NONCE_LOCK)
      }
    }

    // Read the current nonce
    const currentNonce = await this.store.incr(key)
    return currentNonce
  }

  async withNonceLock<T>(fn: (nonce: number) => Promise<T>): Promise<T> {
    const nextNonce = await this.getNextNonce()
    if (nextNonce == null) {
      throw Error('Wrong nonce value')
    }
    const result = await fn(nextNonce)
    return result
  }
}

interface INonceStore {
  set(key: string, value: string): Promise<void>
  get(key: string): Promise<string | null>
  incr(key: string): Promise<number | null>
  exist(key: string): Promise<number | null>
  setnx(key: string, value: string): Promise<number>
  expire(key: string, value: number): Promise<void>
  del(key: string): Promise<void>
}

export class RedisNonceStore implements INonceStore {
  constructor(private store: Redis) {}

  async set(key: string, value: string): Promise<void> {
    await this.store.set(key, value, 'EX', 3600)
  }
  async get(key: string): Promise<string | null> {
    return (await this.store.get(key)) ?? null
  }
  async incr(key: string): Promise<number | null> {
    return this.store.incr(key)
  }
  async exist(key: string): Promise<number | null> {
    return this.store.exists(key)
  }
  async setnx(key: string, value: string): Promise<number> {
    return this.store.setnx(key, value)
  }
  async expire(key: string, value: number): Promise<void> {
    await this.store.expire(key, value)
  }
  async del(key: string): Promise<void> {
    await this.store.del(key)
  }
}

export class MemoryNonceStore implements INonceStore {
  private store: Record<string, string> = {}

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  async set(key: string, value: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[key] could be undefined at runtime
    this.store[key] = value
  }
  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  async del(key: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition, @typescript-eslint/no-dynamic-delete -- this.store[key] could be undefined at runtime
    delete this.store[key]
  }
  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  async expire(key: string, value: number): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[key] could be undefined at runtime
    this.store[`expiry:${key}`] = `${value}`
  }

  async setnx(key: string, value: string): Promise<number> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[key] could be undefined at runtime
    this.store[key] = value
    return 1
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  async get(key: string): Promise<string | null> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[key] could be undefined at runtime
    return this.store[key] ?? null
  }
  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  async incr(key: string): Promise<number | null> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[key] could be undefined at runtime
    const current = parseInt(this.store[key]) ?? null
    this.store[key] = `${current + 1}`
    return current
  }
  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  async exist(key: string): Promise<number | null> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[key] could be undefined at runtime
    return this.store[key] ? 1 : 0
  }
}
