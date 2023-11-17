import { either as E } from 'fp-ts'
import { AssetId } from './types'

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
