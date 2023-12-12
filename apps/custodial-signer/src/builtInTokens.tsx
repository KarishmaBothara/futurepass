import {
  Token,
  TransactionNetwork,
  RootNetworkNames,
  EthereumNetworkNames,
} from './interfaces/interfaces'
import { isRootNetwork } from './utils'
import { IconFactory } from '@futureverse/component-library'

const ETH_ADDRESS = '0x0000000000000000000000000000000000000000'
const XRP_ADDRESS = '2'
const ROOT_ADDRESS = '1'

export const BuilInMainnetEthereumTokens = {
  eth: {
    id: ETH_ADDRESS,
    symbol: 'ETH',
    chainId: 1,
    chainType: 'evm',
    decimals: 18,
  },
} as const

export const BuilInGoerliEthereumTokens = {
  eth: {
    id: ETH_ADDRESS,
    symbol: 'ETH',
    chainId: 5,
    chainType: 'evm',
    decimals: 18,
  },
} as const

export const BuiltInMainnetRootTokens = {
  xrp: {
    id: XRP_ADDRESS,
    symbol: 'XRP',
    chainId: 7668,
    chainType: 'root',
    decimals: 6,
  },
  root: {
    id: ROOT_ADDRESS,
    symbol: 'XRP',
    chainId: 7668,
    chainType: 'root',
    decimals: 6,
  },
} as const

export const BuiltInPorciniRootTokens = {
  xrp: {
    id: XRP_ADDRESS,
    symbol: 'XRP',
    chainId: 7672,
    chainType: 'root',
    decimals: 6,
  },
  root: {
    id: ROOT_ADDRESS,
    symbol: 'XRP',
    chainId: 7672,
    chainType: 'root',
    decimals: 6,
  },
} as const

const NetworkTokens: Record<EthereumNetworkNames | RootNetworkNames, Token[]> =
  {
    eth_mainnet: Object.values(BuilInMainnetEthereumTokens),
    eth_goerli: Object.values(BuilInGoerliEthereumTokens),
    root_mainnet: Object.values(BuiltInMainnetRootTokens),
    root_porcini: Object.values(BuiltInPorciniRootTokens),
  }

export function findToken(
  contract: string,
  network: TransactionNetwork,
): Token | null {
  const tokenIdToFind = contract.toLowerCase()

  const tokensToSearch = NetworkTokens[network.name]

  return (
    tokensToSearch.find(
      (builtInToken) => builtInToken.id.toLowerCase() === tokenIdToFind,
    ) ?? null
  )
}

export function getDefaultNetworkAsset(network: TransactionNetwork): Token {
  if (isRootNetwork(network)) {
    return network.chainId === 7668
      ? BuiltInMainnetRootTokens.xrp
      : BuiltInPorciniRootTokens.xrp
  }

  return network.chainId === 1
    ? BuilInMainnetEthereumTokens.eth
    : BuilInGoerliEthereumTokens.eth
}

export function getDefaultNetworkAssetAddress(
  network: TransactionNetwork,
): string {
  if (isRootNetwork(network)) {
    return XRP_ADDRESS
  }

  return ETH_ADDRESS
}

export function getTokenIcon(symbol: string): React.ReactElement | null {
  switch (symbol.toLowerCase()) {
    case 'eth':
      return <IconFactory name="Ethereum" width={24} />
    case 'xrp':
      return <IconFactory name="XRP" width={24} />
    case 'sylo':
      return <IconFactory name="SYLO" width={24} />
    case 'asto':
      return <IconFactory name="ASTO" width={24} />
    default:
      return null
  }
}
