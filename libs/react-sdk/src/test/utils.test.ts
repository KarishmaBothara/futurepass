/* eslint-disable @typescript-eslint/consistent-type-assertions -- unit test only */
/* eslint-disable @typescript-eslint/no-unsafe-call -- unit test only */
import { deriveAddressFromPublicKey } from '../util'

// Use own CLOWN account for testing,
const PUBLIC_KEY =
  '0x03c4a95bada4f0dc262bab0d3960587f392d574e6f2ba72fe5e60acaae0bc9f391'
const KNOWN_ETHEREUM_ADDRESS = '0xA5A5A6e97528a6BA1EE04f27582d37E9b612f6C3'
const KNOWN_XRPL_ADDRESS = 'r9mj4efk4symWrppQSXJCdJ2BzjZLwtE98'

describe('Derive Address from Public Key', () => {
  it('Should derive XRPL Address', () => {
    expect(deriveAddressFromPublicKey(PUBLIC_KEY, 'xrpl')).toBe(
      KNOWN_XRPL_ADDRESS
    )
  })

  it('Should derive Ethereum Address', () => {
    expect(deriveAddressFromPublicKey(PUBLIC_KEY, 'ethereum')).toBe(
      KNOWN_ETHEREUM_ADDRESS
    )
  })

  it('Throw an error for invalid public key', () => {
    try {
      deriveAddressFromPublicKey('invalid public key', 'xrpl')
    } catch (e) {
      const error = e as Error
      expect(error.message).toBe('Invalid public key format.')
    }
  })
})

/* eslint-enable @typescript-eslint/no-unsafe-call -- unit test only */
/* eslint-enable @typescript-eslint/consistent-type-assertions -- unit test only */
