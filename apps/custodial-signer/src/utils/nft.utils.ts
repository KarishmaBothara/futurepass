import * as sdk from '@futureverse/experience-sdk'
import * as t from 'io-ts'
import { PathReporter } from 'io-ts/lib/PathReporter'
import * as E from 'fp-ts/lib/Either'
import { config } from '../../config'

export const NFTMetadata = t.type({
  data: t.type({
    nft: t.type({
      collection: t.type({
        name: t.string,
      }),
      metadata: t.type({
        properties: t.type({
          image: t.string,
          name: t.string,
        }),
      }),
    }),
  }),
})
export type NFTMetadata = t.TypeOf<typeof NFTMetadata>

export async function getNFT(
  chainLocation: sdk.ChainLocation,
  tokenId: string,
) {
  const response = await sdk.io.fetchDecoded(
    fetch(config.public.graphQLUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        operationName: 'Nft',
        query:
          'query Nft($chainLocation: BlockchainLocationInput, $tokenId: String) { nft(chainLocation: $chainLocation, tokenId: $tokenId) { collection { name } metadata {  properties } } }',
        variables: {
          chainLocation: {
            chainId: parseInt(chainLocation.chainId),
            chainType: chainLocation.chainType,
            location: chainLocation.chainAddress,
          },
          tokenId: tokenId,
        },
      }),
    }),
    {
      200: (raw) => {
        const r = sdk.io.fromJSONString(NFTMetadata, raw)
        const out: E.Either<string, t.TypeOf<typeof NFTMetadata>> = (() => {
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
