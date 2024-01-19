import * as sdk from '@futureverse/experience-sdk'
import { getDefaultProvider, providers } from 'ethers'
import { Interface, TransactionDescription } from 'ethers/lib/utils.js'
import { either as E } from 'fp-ts'
import { PathReporter } from 'io-ts/lib/PathReporter'
import { config } from '../../config'
import * as CONSTANTS from '../constants'
import {
  EthereumNetwork,
  EtherscanContractAbiResponse,
  EvmProvider,
  TransactionNetwork,
} from '../interfaces/interfaces'
import { isRootNetwork } from '../utils'

/**
 * Constants for checking if the transaction method is one we handle with unique UI.
 * We use the full text signatures as hex signatures can technically have duplicates.
 */
export const NETWORK_TOKEN_TRANSFER_DATA = '0x'
export const KNOWN_CONTRACT_METHOD_SIGNATURES = {
  tokenTransfer: ['transfer(address,uint256)', 'send(address,uint256,bytes)'],
  nftTransfer: [
    'transferFrom(address,address,uint256)',
    'safeTransferFrom(address,address,uint256)',
    'safeTransferFrom(address,address,uint256,bytes)',
  ],
  tokenApproval: ['approve(address,uint256)'],
}

export function isKnownContractMethod(
  signatureType: keyof typeof KNOWN_CONTRACT_METHOD_SIGNATURES,
  transactionDescription: TransactionDescription
): boolean {
  return (
    KNOWN_CONTRACT_METHOD_SIGNATURES[signatureType].find(
      (sig) => sig === transactionDescription.signature
    ) != null
  )
}

export async function getEthereumContractAbi(
  contractAddress: string,
  network: EthereumNetwork
): Promise<Interface | null> {
  const apiEndpoint =
    network.chainId === 1
      ? CONSTANTS.ETHERSCAN_MAINNET_URL
      : CONSTANTS.ETHERSCAN_SEPOLIA_URL

  const params: { [key: string]: string } = {
    action: 'getabi',
    module: 'contract',
    address: contractAddress,
    apikey: config.public.etherscanAPIKey,
  }

  try {
    const url = new URL(apiEndpoint)

    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, value)
    })

    const dataR = await sdk.io.fetchDecoded(
      () =>
        fetch(url, {
          method: 'GET',
        }),
      {
        200: (raw) => {
          const r = sdk.io.fromJSONString(EtherscanContractAbiResponse, raw)
          const out: E.Either<string, EtherscanContractAbiResponse> = (() => {
            if (E.isLeft(r)) {
              console.warn(
                'failed to decode etherscan contract abi response; raw=' + raw
              )
              return E.left(PathReporter.report(r).join(', '))
            }
            return E.right(r.right)
          })()
          return out
        },
      }
    )

    if (E.isLeft(dataR)) {
      console.warn('Invalid etherscan contract abi response: ', dataR.left)
      return null
    }

    try {
      return new Interface(dataR.right.result)
    } catch (e) {
      console.warn('Failed to create contract interface from json ABI: ', e)
      return null
    }
  } catch (e) {
    // Should never happen
    console.warn('Failed to create url: ', e)
    return null
  }
}

export function createProvider(
  network: TransactionNetwork
): EvmProvider | null {
  try {
    if (isRootNetwork(network)) {
      const rpcUrl =
        network.chainId === 7672
          ? sdk.CHAINS.TRN.PORCINI.rpcUrls.default.http[0]
          : sdk.CHAINS.TRN.MAINNET.rpcUrls.default.http[0]
      return new providers.JsonRpcProvider(rpcUrl, network.chainId)
    } else {
      return getDefaultProvider(network.chainId)
    }
  } catch (e) {
    console.warn(
      `Failed to create provider for chainId=${network.chainId}: `,
      e
    )
    return null
  }
}

export function chainIdToNetwork(chainId: number): TransactionNetwork | null {
  switch (chainId) {
    case 1:
      return {
        name: 'eth_mainnet',
        chainId,
      }
    case 5:
      return {
        name: 'eth_goerli',
        chainId: 5,
      }
    case 11_155_111:
      return {
        name: 'eth_sepolia',
        chainId,
      }
    case 7672:
      return {
        name: 'root_porcini',
        chainId,
      }
    case 7668:
      return {
        name: 'root_mainnet',
        chainId,
      }
    default:
      return null
  }
}

export function toChainLocation(chainId: number, contractAddress: string) {
  const chainType = chainId === 1 || chainId === 11_155_111 ? 'evm' : 'root'
  const chainLocationE = sdk.ChainLocation.decode({
    chainId: chainId.toString(),
    chainType,
    chainAddress: contractAddress,
  })
  if (E.isLeft(chainLocationE)) {
    throw new Error('Invalid chain location')
  }
  return chainLocationE.right
}
