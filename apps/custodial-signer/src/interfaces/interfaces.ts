import { SignRequest } from '@futureverse/experience-sdk'
import * as t from '@sylo/io-ts'
import { BigNumber, Transaction, providers } from 'ethers'
import { TransactionDescription } from 'ethers/lib/utils'

export type InteractiveSignRequest = {
  type: 'sign'
  request: SignRequest
  origin: string
  accept: () => void
  reject: () => void
}

export type AppHost = {
  appName: string
  appUrl: string
  appImage?: string
}

export type EthereumNetworkNames = 'eth_mainnet' | 'eth_goerli' | 'eth_sepolia'

export type EthereumNetwork = {
  name: EthereumNetworkNames
  chainId: 1 | 5 | 11_155_111
}

export type RootNetworkNames = 'root_mainnet' | 'root_porcini'

export type RootNetwork = {
  name: RootNetworkNames
  chainId: 7668 | 7672
}

export type TransactionNetwork = EthereumNetwork | RootNetwork

// Includes eth and Root
export type BaseTransfer = {
  type: 'baseTransfer'
  value: BigNumber
  network: TransactionNetwork
  transaction: Transaction
  to: string
  from: string
  fee: BigNumber | null
}

// TODO include a Token in this so we can correctly display UI values
export type TokenTransfer = {
  type: 'tokenTransfer'
  value: BigNumber
  contractAddress: string
  to: string
  from: string
  network: EthereumNetwork
  transaction: Transaction
  transactionDescription: TransactionDescription
  fee: BigNumber | null
}

export type TokenApprove = {
  type: 'tokenApprove'
  value: BigNumber
  contractAddress: string
  spender: string
  from: string
  network: EthereumNetwork
  transaction: Transaction
  transactionDescription: TransactionDescription
  fee: BigNumber | null
}

export type NftTransfer = {
  type: 'nftTransfer'
  contractAddress: string
  tokenId: BigNumber
  to: string
  from: string
  network: EthereumNetwork
  transaction: Transaction
  transactionDescription: TransactionDescription
  fee: BigNumber | null
}

export type KnownContractTransfer = {
  type: 'knownContractTransfer'
  contractAddress: string
  from: string
  network: EthereumNetwork
  transactionDescription: TransactionDescription
  transaction: Transaction
  fee: BigNumber | null
}

/**
 * Encompasses ethereum contract interactions we can't verify on etherscan and all Root Network
 * transactions that aren't a basic XRP transfer.
 * TODO: Once we can query contract ABIs based on a contract address we should update the above
 * types to include the Root Network.
 */
export type UnknownTransfer = {
  type: 'unknownTransfer'
  from: string
  network: TransactionNetwork
  transaction: Transaction
  rawTransaction: string
  fee: BigNumber | null
}

export type Transfer =
  | BaseTransfer
  | TokenTransfer
  | NftTransfer
  | KnownContractTransfer
  | UnknownTransfer
  | TokenApprove

/**
 * Matches schema defined here https://www.notion.so/futureverse/RFC-Futureverse-Graph-NFT-485016d2438d442e893857e60dd8da15?p=68b11d79bfa342d1bcdff6701852d206&pm=s
 */
export type Token = {
  id: string
  symbol: string
  chainId: number
  chainType: 'evm' | 'root'
  decimals: number
}

export const EtherscanContractAbiResponse = t.type(
  {
    result: t.string,
  },
  'EtherscanContractAbiResponse'
)
export type EtherscanContractAbiResponse = t.TypeOf<
  typeof EtherscanContractAbiResponse
>

export type EvmProvider = providers.JsonRpcProvider | providers.BaseProvider
