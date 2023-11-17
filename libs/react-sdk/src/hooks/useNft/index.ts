import { QueryHookOptions } from '@apollo/client'
import { useQuery } from '@apollo/client/react/hooks/useQuery.js'
import {
  BlockchainLocationInput,
  NftDocument,
  NftQuery,
  NftQueryVariables,
} from '../../__generated__/graphql'

import { useFutureverse } from '../../providers'
import { collectionConfig } from '../../constants'

interface QueryNftProps {
  tokenId: string
  chainLocation: BlockchainLocationInput | keyof typeof collectionConfig
  options?: Omit<QueryHookOptions<NftQuery, NftQueryVariables>, 'variables'>
}

export function useNft(args: QueryNftProps) {
  const { apolloClient } = useFutureverse()

  if (typeof args.chainLocation === 'string') {
    args.chainLocation = collectionConfig[args.chainLocation]
  }

  const response = useQuery(NftDocument, {
    client: apolloClient,
    ...args.options,
    variables: { chainLocation: args.chainLocation, tokenId: args.tokenId },
  })

  return response
}

export default useNft
