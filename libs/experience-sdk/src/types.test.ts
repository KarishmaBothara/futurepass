import { either as E } from 'fp-ts'
import { AssetId, Address, ChainLocation } from './types'
import { hush } from './utils'

describe('AssetId', () => {
  const testCases = [
    {
      input: 123,
      expected: true,
    },
    {
      input: '123',
      expected: true,
    },
    {
      // Should be a number format string
      input: 'abc',
      expected: false,
    },
  ]
  testCases.forEach(({ input, expected }) => {
    it(`${expected ? 'should' : 'should not'} decode a ${
      expected ? 'valid' : 'invalid'
    } AssetId`, () => {
      expect(E.isRight(AssetId.decode(input))).toBe(expected)
    })
  })
})

describe('Sdk types unit tests', () => {
  describe('ChainLocation type round trip tests', () => {
    const validChainLocationStringVal =
      '5:evm:0x7D05fbF91Ca3664A929FFeAa0DC0Bf3051513B3e'
    const invalidChainLocationStringVal =
      '9:eth:0x7D05fbF91Ca3664A929FFeAa0DC0Bf3051513B3e'

    it('it should successfully decode the valid chain location', () => {
      const chainLocation = hush(
        ChainLocation.decode(validChainLocationStringVal)
      )

      expect(chainLocation).toStrictEqual({
        chainId: '5',
        chainType: 'evm',
        chainAddress: hush(
          Address.decode('0x7D05fbF91Ca3664A929FFeAa0DC0Bf3051513B3e')
        ),
      })
    })

    it('it should successfully encode the valid chain location', () => {
      const address = hush(
        Address.decode('0x7D05fbF91Ca3664A929FFeAa0DC0Bf3051513B3e')
      )
      if (address) {
        expect(
          ChainLocation.encode({
            chainId: '5',
            chainType: 'evm',
            chainAddress: address,
          })
        ).toBe(validChainLocationStringVal)
      }
    })

    it('it should fail to decode the invalid chain location', () => {
      const chainLocation = hush(
        ChainLocation.decode(invalidChainLocationStringVal)
      )

      expect(chainLocation).toBeNull()
    })

    it('round-trip test', () => {
      const chainLocation = hush(
        ChainLocation.decode(validChainLocationStringVal)
      )

      if (chainLocation) {
        expect(ChainLocation.encode(chainLocation)).toBe(
          validChainLocationStringVal
        )
      }
    })
  })
})
