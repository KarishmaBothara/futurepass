import {
  Environment,
  User as FVUser,
  Address as SdkAddress,
  PublicKey,
} from '@futureverse/experience-sdk'
import * as t from '@sylo/io-ts'
import { User } from 'oidc-client-ts'
import { GenericTokenBalancesQuery, NftsQuery } from '../__generated__/graphql'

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

export const WagmiConnectorId = t.union([
  t.literal('MetaMask'),
  t.literal('WalletConnect'),
  t.literal('Coinbase'),
  t.literal('FutureverseConnector'),
])
export type WagmiConnectorId = t.TypeOf<typeof WagmiConnectorId>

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

// export type SignMessageResponse = {
//   signedMessage: HexString | string
//   signature: HexString
//   details: XamanSignInTxResponse | null
// }

export const HexString = t.HexString
export type HexString = t.TypeOf<typeof HexString>

// Made a codec so we can validate the data returned from XRPL subscriptions
export const SignMessageResponse = t.type(
  {
    signedMessage: t.union([HexString, t.string]),
    signature: HexString,
    details: t.union([XamanSignInTxResponse, t.null]),
  },
  'SignMessageResponse'
)

export type SignMessageResponse = t.TypeOf<typeof SignMessageResponse>

export type SignMessageFunction = (
  payload:
    | {
        connectorId: WagmiConnectorId
        body: { message: HexString | string }
      }
    | {
        connectorId: XamanConnectorId
        body: XamanSignMessageParams
      }
) => Promise<SignMessageResponse>

export type GetEthAccountFunction = (
  connectorId: ConnectorId
) => Promise<{ eoa: SdkAddress; publicKey: PublicKey | null }>

export interface ILoginAdapter {
  /**
   * Returns EOA for Wagmi, rAddress for Xaman.
   */
  connect(connector: ConnectorId): Promise<string /* address */>
  signMessage: SignMessageFunction
  getEthAccount: GetEthAccountFunction
}
