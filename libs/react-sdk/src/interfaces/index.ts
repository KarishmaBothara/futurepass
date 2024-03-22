import { Environment, User as FVUser } from '@futureverse/experience-sdk'
import * as t from '@sylo/io-ts'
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

export const WagmiConnectorIds = [
  'MetaMask',
  'WalletConnect',
  'Coinbase',
  'FutureverseConnector',
] as const

export type WagmiConnectorId = (typeof WagmiConnectorIds)[number]

export type XamanConnectorId = 'Xaman'

export type ConnectorId = WagmiConnectorId | XamanConnectorId

export type XamanSignMessageParams = {
  instructions?: string
  genesisHash: string
  accountNonce: string
  maxBlockNumber: string
  hashedExtrinsicWithoutPrefix: string
}

export const XamanSignInTxResponse = t.type({
  AccountTxnID: t.string,
  SigningPubKey: t.string,
  TxnSignature: t.string,
  Account: t.string,
})

export type XamanSignInTxResponse = t.TypeOf<typeof XamanSignInTxResponse>

export type XamanSignMessageResponse = {
  signingMessage: string
  signature: string
  details: XamanSignInTxResponse | null
}

export type SignMessageFunction = (
  payload:
    | {
        connectorId: WagmiConnectorId
        body: { message: string }
      }
    | {
        connectorId: XamanConnectorId
        body: XamanSignMessageParams
      }
) => Promise<XamanSignMessageResponse>

export type GetEthAccount = (
  connectorId: ConnectorId
) => Promise<{ eoa: string; publicKey: string | null }>

export interface ILoginAdapter {
  connect(connector: ConnectorId): Promise<string /* address */>
  signMessage: SignMessageFunction
  getEthAccount: GetEthAccount
}
