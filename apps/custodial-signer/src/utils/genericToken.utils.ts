import * as sdk from '@futureverse/experience-sdk'
import * as t from 'io-ts'
import { PathReporter } from 'io-ts/lib/PathReporter'
import * as E from 'fp-ts/lib/Either'
import { config } from '../../config'

export const GenericTokenMetadata = t.type({
  data: t.type({
    genericToken: t.type({
      chainId: t.number,
      chainType: t.union([t.literal('evm'), t.literal('root')]),
      symbol: t.string,
      location: t.string,
      decimals: t.number,
      id: t.string,
    }),
  }),
})
export type GenericTokenMetadata = t.TypeOf<typeof GenericTokenMetadata>

export async function getGenericToken(chainLocation: sdk.ChainLocation) {
  const response = await sdk.io.fetchDecoded(
    fetch(config.public.graphQLUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operationName: 'Nft',
        query:
          'query Nft($chainLocation: BlockchainLocationInput) { genericToken(chainLocation: $chainLocation) { chainId chainType symbol location decimals id } }',
        variables: {
          chainLocation: {
            chainId: parseInt(chainLocation.chainId),
            chainType: chainLocation.chainType,
            location: chainLocation.chainAddress,
          },
        },
      }),
    }),
    {
      200: (raw) => {
        const r = sdk.io.fromJSONString(GenericTokenMetadata, raw)
        const out: E.Either<
          string,
          t.TypeOf<typeof GenericTokenMetadata>
        > = (() => {
          if (E.isLeft(r)) {
            return E.left(PathReporter.report(r).join(', '))
          }
          return E.right(r.right)
        })()
        return out
      },
    },
  )
  if (E.isLeft(response)) {
    throw new Error(response.left)
  }
  return response.right
}
