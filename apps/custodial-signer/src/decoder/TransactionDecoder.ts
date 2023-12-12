import * as t from '@sylo/io-ts'
import { BigNumber } from 'ethers'
import { parseTransaction, TransactionDescription } from 'ethers/lib/utils.js'
import {
  isRootNetwork,
  NETWORK_TOKEN_TRANSFER_DATA,
  isKnownContractMethod,
  decodeOrThrow,
  chainIdToNetwork,
  createProvider,
  getEthereumContractAbi,
} from '../utils'
import {
  Transfer,
  UnknownTransfer,
  EvmProvider,
  EthereumNetwork,
  TransactionNetwork,
} from '../interfaces/interfaces'
import * as ethers from 'ethers'

export type TransactionRequest = {
  account: string
  unsignedTransaction: string
}

export class TransactionDecoder {
  async estimateFee(provider: EvmProvider, transaction: ethers.Transaction) {
    if (provider == null) return null

    const feeData = await provider.getFeeData()

    let estimatedGas: BigNumber | null = null
    try {
      estimatedGas = await provider.estimateGas({
        ...transaction,
        type: transaction.type ?? undefined,
      })
    } catch (e) {
      console.warn('Failed to estimate fee: ', e)
      return null
    }

    if (feeData.maxFeePerGas == null) {
      console.log('Fee data undefined.')
      return null
    }
    return feeData.maxFeePerGas.mul(estimatedGas)
  }

  createProvider(network: TransactionNetwork) {
    return createProvider(network)
  }

  // creating a class function instead of using directly so its easier to unit test the whole class.
  async getEthereumContractAbi(
    contractAddress: string,
    network: EthereumNetwork,
  ) {
    return getEthereumContractAbi(contractAddress, network)
  }

  async decode(request: TransactionRequest): Promise<Transfer | null> {
    const parsedTransaction = parseTransaction(request.unsignedTransaction)

    const network = chainIdToNetwork(parsedTransaction.chainId)

    if (network == null) {
      return null
    }

    const provider = this.createProvider(network)

    if (provider == null) {
      return null
    }

    const fee = await this.estimateFee(provider, {
      ...parsedTransaction,
      from: request.account, // Ensure from is defined otherwise we get estimation errors
    })

    const unknownTransfer: UnknownTransfer = {
      type: 'unknownTransfer',
      network,
      transaction: parsedTransaction,
      fee,
      from: request.account,
      rawTransaction: request.unsignedTransaction,
    }

    // No contract address so can't do much to decode
    if (!parsedTransaction.to) {
      return unknownTransfer
    }

    // Handle basic eth or xrp transfers
    if (parsedTransaction.data === NETWORK_TOKEN_TRANSFER_DATA) {
      return {
        type: 'baseTransfer',
        network,
        transaction: parsedTransaction,
        value: parsedTransaction.value,
        from: parsedTransaction.from ?? request.account,
        to: parsedTransaction.to,
        fee,
      }
    }

    // TODO implement decoding root network transactions once we can query contract ABIs
    if (isRootNetwork(network)) {
      return unknownTransfer
    }

    const contractInterface = await this.getEthereumContractAbi(
      parsedTransaction.to,
      network,
    )

    // Means contract can't be verified by etherscan
    if (contractInterface == null) {
      return unknownTransfer
    }

    let transactionDescription: TransactionDescription | null = null
    try {
      transactionDescription = contractInterface.parseTransaction({
        data: parsedTransaction.data,
      })
    } catch (e) {
      console.warn('Failed to parse transactional data: ', e)
    }

    if (transactionDescription == null) {
      return unknownTransfer
    }

    if (isKnownContractMethod('tokenTransfer', transactionDescription)) {
      const to = decodeOrThrow(t.string.decode(transactionDescription.args[0]))

      const value = ethers.BigNumber.from(transactionDescription.args[1])

      return {
        type: 'tokenTransfer',
        contractAddress: parsedTransaction.to,
        to,
        from: parsedTransaction.from ?? request.account,
        value,
        transaction: parsedTransaction,
        transactionDescription,
        network,
        fee,
      }
    } else if (isKnownContractMethod('nftTransfer', transactionDescription)) {
      const from = decodeOrThrow(
        t.string.decode(transactionDescription.args[0]),
      )
      const to = decodeOrThrow(t.string.decode(transactionDescription.args[1]))
      const tokenId = ethers.BigNumber.from(transactionDescription.args[2])

      return {
        type: 'nftTransfer',
        contractAddress: parsedTransaction.to,
        tokenId,
        to,
        from,
        network,
        transaction: parsedTransaction,
        transactionDescription,
        fee,
      }
    } else if (isKnownContractMethod('tokenApproval', transactionDescription)) {
      const spender = decodeOrThrow(
        t.string.decode(transactionDescription.args[0]),
      )
      const value = ethers.BigNumber.from(transactionDescription.args[1])

      return {
        type: 'tokenApprove',
        contractAddress: parsedTransaction.to,
        network,
        transaction: parsedTransaction,
        transactionDescription: transactionDescription,
        fee,
        from: request.account,
        spender,
        value,
      }
    } else {
      return {
        type: 'knownContractTransfer',
        contractAddress: parsedTransaction.to,
        network,
        transaction: parsedTransaction,
        transactionDescription: transactionDescription,
        fee,
        from: request.account,
      }
    }
  }
}
