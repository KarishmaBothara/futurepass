import { Environment, User as FVUser } from '@futureverse/experience-sdk'
import { User } from 'oidc-client-ts'
import { NftsQuery, GenericTokenBalancesQuery } from '../__generated__/graphql'

export interface Address {
  eoa: string
  chainId: number
}

export type UserSession = FVUser & {
  linked: Address[]
  user: User | null
}

export interface FVEnvironmentConfig {
  clientId: string
  redirectUri: string
  environment?: Environment
}

export type NFT = NonNullable<NftsQuery['nfts']>['edges'][number]['node']
export type TokenRaw = NonNullable<
  GenericTokenBalancesQuery['genericTokenBalances']
>['edges']
