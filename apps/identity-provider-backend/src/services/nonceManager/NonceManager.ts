import * as ethers from 'ethers';
import Redis from 'ioredis';

export class NonceManager {
  private wallet: ethers.Wallet;
  private store: RedisNonceStore | MemoryNonceStore;
  private NONCE_LOCK = 'register:nonce:lock';
  private BLOCK_LOCK = 'register:block:lock';

  constructor(
    wallet: ethers.Wallet,
    store: RedisNonceStore | MemoryNonceStore
  ) {
    this.wallet = wallet;
    this.store = store;
    void this.initLock(this.BLOCK_LOCK);
    void this.initLock(this.NONCE_LOCK);
  }

  private blockKey(blockNumber: number): string {
    return `${this.BLOCK_LOCK}:${blockNumber}`;
  }

  private async initLock(lock: string): Promise<void> {
    const _lock = await this.store.get(lock);
    if (!_lock) {
      await this.store.set(lock, 'false');
    }
  }

  private async isLocked(lock: string): Promise<boolean> {
    const _lock = await this.store.get(lock);
    return _lock === 'true';
  }

  private async acquireLock(lock: string): Promise<void> {
    if (await this.isLocked(lock)) {
      await sleep(Math.random() * 100);
      return this.acquireLock(lock);
    }
    await this.store.set(lock, 'true');
  }

  private async releaseLock(lock: string): Promise<void> {
    await this.store.set(lock, 'false');
  }

  async withBlockLock<T>(fn: (block: number) => Promise<T>): Promise<T> {
    const block = await this.wallet.provider.getBlock('latest');
    await this.acquireLock(this.BLOCK_LOCK);
    try {
      const result = await fn(block.number);
      return result;
    } finally {
      await this.releaseLock(this.BLOCK_LOCK);
    }
  }

  async withNonceLock<T>(fn: (nonce: number) => Promise<T>): Promise<T> {
    try {
      await this.acquireLock(this.NONCE_LOCK);
      const blockIncrements = await this.withBlockLock(async (block) => {
        let increment = 0;
        const _block = await this.store.get(this.blockKey(block));
        if (!_block) {
          await this.store.set(this.blockKey(block), '0');
        } else {
          increment = parseInt(_block) + 1;
        }

        await this.store.set(this.blockKey(block), increment.toString());
        return increment;
      });
      const nonce = await this.wallet.getTransactionCount('pending');
      const result = await fn(nonce + blockIncrements);
      return result;
    } finally {
      await this.releaseLock(this.NONCE_LOCK);
    }
  }
}

interface INonceStore {
  set(key: string, value: string): Promise<void>;
  get(key: string): Promise<string | null>;
}

export class RedisNonceStore implements INonceStore {
  constructor(private store: Redis) {}

  async set(key: string, value: string): Promise<void> {
    await this.store.set(key, value, 'EX', 30);
  }
  async get(key: string): Promise<string | null> {
    return (await this.store.get(key)) ?? null;
  }
}

export class MemoryNonceStore implements INonceStore {
  private store: Record<string, string> = {};

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  async set(key: string, value: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[key] could be undefined at runtime
    this.store[key] = value;
  }

  // eslint-disable-next-line @typescript-eslint/require-await -- async make function compitable with the interface
  async get(key: string): Promise<string | null> {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- this.store[key] could be undefined at runtime
    return this.store[key] ?? null;
  }
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
