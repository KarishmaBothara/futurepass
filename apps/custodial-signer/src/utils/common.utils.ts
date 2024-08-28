import crypto from 'crypto'
import { arrayify, BytesLike, joinSignature } from '@ethersproject/bytes'
import ASN1 from '@lapo/asn1js'
import Hex from '@lapo/asn1js/hex'
import { BN } from '@polkadot/util'
import { BigNumber } from 'ethers'
import { recoverAddress, formatUnits } from 'ethers/lib/utils'
import * as E from 'fp-ts/lib/Either'
import {
  TransactionNetwork,
  RootNetwork,
  Token,
} from '../interfaces/interfaces'

// max value on the curve
const secp256k1N = new BN(
  'fffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141',
  16
)
// half of the curve
const secp256k1halfN = secp256k1N.div(new BN(2))

export function rawHexString(hexString: string): string {
  return hexString.startsWith('0x') ? hexString.substring(2) : hexString
}

/**
 * Finds the correct 'v' value for a given Ethereum signature and expected address.
 * the value of `v` is required to generate the eip2 signature.
 *
 * There are two matching signatures on the elliptic curve
 * we need to find the one that matches to our public key
 * it can be v = 27 or v = 28
 *
 *
 * @param {BytesLike} digest - The message digest to verify the signature.
 * @param {BN} r - The 'r' component of the Ethereum signature.
 * @param {BN} s - The 's' component of the Ethereum signature.
 * @param {string} expectedEthAddr - The expected Ethereum address in lowercase.
 *
 * @returns {number} The correct 'v' value, which can be 27 or 28.
 * @throws {Error} Throws an error if the address doesn't match for both 'v' values.
 */
export function findRightKey(
  digest: BytesLike,
  r: BN,
  s: BN,
  expectedEthAddr: string
): number {
  expectedEthAddr = expectedEthAddr.toLowerCase()
  let v = 27
  let recoveredEthAddr = recoverAddress(
    digest,
    joinSignature({
      r: '0x' + r.toString(16),
      s: '0x' + s.toString(16),
      v,
    })
  )
  if (recoveredEthAddr.toLowerCase() !== expectedEthAddr) {
    // if the pub key for v = 27 does not match
    // it has to be v = 28
    v = 28
    recoveredEthAddr = recoverAddress(
      digest,
      joinSignature({
        r: '0x' + r.toString(16),
        s: '0x' + s.toString(16),
        v,
      })
    )
    // If neither v values match, throw an error since the address is not consistent with the signature
    if (recoveredEthAddr.toLowerCase() !== expectedEthAddr) {
      throw new Error('Address mismatch')
    }
  }
  return v
}

export function edscaToEip2Signature(
  edscaSignature: string,
  digest: string,
  expectedEthAdd: string
): string {
  const decoded = ASN1.decode(Hex.decode(rawHexString(edscaSignature)))

  if (decoded == null || decoded.sub?.[0] == null || decoded.sub[1] == null) {
    throw new Error('Invalid signature')
  }

  // BN from hex string
  const r = new BN(decoded.sub[0].toHexString().substring(4), 16)
  let s = new BN(decoded.sub[1].toHexString().substring(4), 16)

  // Because of EIP-2 not all elliptic curve signatures are accepted
  // the value of s needs to be SMALLER than half of the curve
  // i.e. we need to flip s if it's greater than half of the curve
  if (s.gt(secp256k1halfN)) {
    // According to EIP2 https://github.com/ethereum/EIPs/blob/master/EIPS/eip-2.md
    // if s < half the curve we need to invert it
    // s = curve.n - s
    s = secp256k1N.sub(s)
  }

  const v = findRightKey(arrayify(digest), r, s, expectedEthAdd)
  return '0x' + r.toString(16) + s.toString(16) + v.toString(16)
}

// TODO expand this to handle token values
export function renderCryptoAmount(value: BigNumber, token: Token): string {
  return formatUnits(value, token.decimals)
}

export function isRootNetwork(
  network: TransactionNetwork
): network is RootNetwork {
  return network.chainId === 7672 || network.chainId === 7668
}

export function bytesFromHexString(
  hexData: string /* assumes 0x prefix */
): number {
  if (!hexData.startsWith('0x')) return 0

  return Math.round(hexData.slice(2).length / 2)
}

export function decodeOrThrow<T>(data: E.Either<unknown, T>): T {
  if (E.isLeft(data)) {
    throw new Error('failed decoding: ' + data.left)
  }
  return data.right
}

export function hush<E, A>(e: E.Either<E, A>): A | null {
  if (E.isLeft(e)) {
    return null
  }
  return e.right
}

export function getProviderIdForIdpDomain(domain: string): string {
  return `fv_${crypto.createHash('md5').update(domain).digest('hex')}`
}
