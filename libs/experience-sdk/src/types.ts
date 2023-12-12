import { BigNumber, ethers } from 'ethers'
import { either as E } from 'fp-ts'
import * as t from 'io-ts'

export const Custodian = t.union(
  [t.literal('fv'), t.literal('self')],
  'Custody',
)
export type Custodian = t.TypeOf<typeof Custodian>

export const User = t.type(
  {
    eoa: t.string,
    chainId: t.number,
    custodian: Custodian,
  },
  'User',
)
export type User = t.TypeOf<typeof User>

export const BigNumberC = new t.Type<BigNumber, string, unknown>(
  'BigNumber',
  (s: unknown): s is BigNumber => s instanceof BigNumber,
  (i, c) => {
    if (i instanceof BigNumber) {
      return t.success(i)
    }

    if (typeof i === 'string' || typeof i === 'number') {
      try {
        const n = BigNumber.from(i)
        return t.success(n)
      } catch (error) {
        return t.failure(i, c, 'Invalid BigNumber')
      }
    }
    return t.failure(i, c, 'Expected a valid input number or string')
  },
  (a) => a.toString(),
)

export type BigNumberC = t.TypeOf<typeof BigNumberC>

export const TokenAmount = t.type({
  value: BigNumberC,
  symbol: t.string,
  decimals: t.number,
})

export type TokenAmount = t.TypeOf<typeof TokenAmount>

export interface UrlBrand {
  readonly Url: unique symbol
}

export const Url = t.brand(
  t.string,
  (s: string): s is t.Branded<string, UrlBrand> => {
    try {
      const url = new URL(s)
      return url.protocol === 'http:' || url.protocol === 'https:'
    } catch {
      return false
    }
  },
  'Url',
)

export type Url = t.TypeOf<typeof Url>

export const Stage = t.union(
  [
    t.literal('development'),
    t.literal('staging'),
    t.literal('audit'),
    t.literal('preview'),
    t.literal('production'),
  ],
  'stage',
)

export type Stage = t.TypeOf<typeof Stage>

export interface AddressBrand {
  readonly Address: unique symbol
}

export const Address = new t.Type<
  `0x${string}` & AddressBrand,
  `0x${string}`,
  unknown
>(
  'Address',
  (s: unknown): s is `0x${string}` & AddressBrand =>
    typeof s === 'string' && ethers.utils.isAddress(s),
  (i, c) => {
    if (typeof i === 'string' && ethers.utils.isAddress(i)) {
      try {
        const ethereumAddress: string = ethers.utils.getAddress(i)
        return t.success(ethereumAddress as `0x${string}` & AddressBrand)
      } catch {
        return t.failure(i, c, 'Expected a valid Ethereum-style address')
      }
    }
    return t.failure(i, c, 'Expected a valid Ethereum-style address')
  },
  (x) => x,
)
export type Address = t.TypeOf<typeof Address>

export interface AssetIdBrand {
  readonly AssetId: unique symbol
}

export type AssetIdImpl = number & AssetIdBrand

export const AssetId = new t.Type<AssetIdImpl, number, unknown>(
  'AssetId',
  (s: unknown): s is AssetIdImpl => {
    return typeof s === 'number'
  },
  (i, c) => {
    const assetId = Number(i)

    if (isNaN(assetId)) {
      return t.failure(i, c, 'Expected a valid number')
    }

    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- cast to distinguish from a standard number
    return t.success(assetId as AssetIdImpl)
  },
  (x) => x,
)

export type AssetId = t.TypeOf<typeof AssetId>

export interface TxHashBrand {
  readonly TxHash: unique symbol
}

export const TxHash = new t.Type<
  `0x${string}` & TxHashBrand,
  `0x${string}`,
  unknown
>(
  'TxHash',
  (s: unknown): s is `0x${string}` & TxHashBrand =>
    typeof s === 'string' && ethers.utils.isHexString(s, 32),
  (i, c) => {
    if (typeof i === 'string' && ethers.utils.isHexString(i, 32)) {
      try {
        const txHash: string = ethers.utils.hexlify(i)
        return t.success(txHash as `0x${string}` & TxHashBrand)
      } catch {
        return t.failure(i, c, 'Expected a valid Ethereum transaction hash')
      }
    }
    return t.failure(i, c, 'Expected a valid Ethereum transaction hash')
  },
  (x) => x,
)

export type TxHash = t.TypeOf<typeof TxHash>

export const ChainLocation = t.type({
  chainId: t.union([
    t.literal('1'),
    t.literal('5'),
    t.literal('7668'),
    t.literal('7672'),
  ]),
  chainType: t.union([t.literal('evm'), t.literal('root')]),
  chainAddress: Address,
})

export type ChainLocation = t.TypeOf<typeof ChainLocation>

export const ChainLocationString = new t.Type<Address, string, unknown>(
  'ChainLocationAddress',
  (s: unknown): s is Address => typeof s === 'string',
  (i, c) => {
    if (typeof i !== 'string') {
      return t.failure(i, c, 'Expected a valid ChainLocation value')
    }

    const chainLocationData = i.split(':')

    if (chainLocationData.length !== 3) {
      return t.failure(i, c, 'Expected a valid ChainLocation value')
    }

    const chainLocationR = ChainLocation.decode({
      chainId: chainLocationData[0],
      chainType: chainLocationData[1],
      chainAddress: chainLocationData[2],
    })

    if (E.isRight(chainLocationR)) {
      return t.success(chainLocationR.right.chainAddress)
    }

    return t.failure(i, c, 'Expected a valid ChainLocation value')
  },
  (x) => x,
)
export type ChainLocationString = t.TypeOf<typeof ChainLocationString>

export const FuturePassForEoaResponse = t.type(
  {
    eoa: ChainLocationString,
    ownedFuturepass: t.union([t.null, ChainLocationString]),
    linkedFuturepass: t.union([t.null, ChainLocationString]),
  },
  'EoaFuturePassAccountResponse',
)
export type FuturePassForEoaResponse = t.TypeOf<typeof FuturePassForEoaResponse>
