import { getNFT, toChainLocation } from '../utils'
import { useQuery } from '@tanstack/react-query'

export const useNftMetadata = (
  chainId: number,
  contractAddress: string,
  tokenId: string,
) => {
  const chainLocation = toChainLocation(chainId, contractAddress)
  const nftQuery = useQuery({
    queryKey: ['nft-metadata', chainLocation, tokenId],
    queryFn: () => getNFT(chainLocation, tokenId),
  })

  return nftQuery
}
