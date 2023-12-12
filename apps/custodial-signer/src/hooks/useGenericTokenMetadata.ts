import { getGenericToken, toChainLocation } from '../utils'
import { useQuery } from '@tanstack/react-query'

export const useGenericTokenMetadata = (
  chainId: number,
  contractAddress: string,
) => {
  const chainLocation = toChainLocation(chainId, contractAddress)
  const genericTokenQuery = useQuery({
    queryKey: ['generic-token-metadata', chainLocation],
    queryFn: () => getGenericToken(chainLocation),
  })

  return genericTokenQuery
}
