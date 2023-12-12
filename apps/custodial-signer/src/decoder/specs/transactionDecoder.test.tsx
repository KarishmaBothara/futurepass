import { mock, when, anything, spy } from 'ts-mockito'
import * as ethers from 'ethers'
import { TransactionDecoder, TransactionRequest } from '..'
import { Interface } from 'ethers/lib/utils.js'

const mockFeeData: ethers.ethers.providers.FeeData = {
  gasPrice: ethers.BigNumber.from('0x5b'),
  lastBaseFeePerGas: ethers.BigNumber.from('0x09'),
  maxPriorityFeePerGas: ethers.BigNumber.from('0x59682f12'),
  maxFeePerGas: ethers.BigNumber.from('0x59682f00'),
}
const mockGasEstimation = ethers.BigNumber.from('0xbb61')

describe('TransactionDecoder', () => {
  it('should be able to decode NFT transfer', async () => {
    const mockedNFTTransferTransactionRequest: TransactionRequest = {
      account: '0xf4264ceE8aA50EAAD2bc9124dcceB0b4faBf8C94',
      unsignedTransaction:
        '0xf884055c82bb61941cac32d9893deca7769a2e64edc186163125d43b80b86442842e0e000000000000000000000000f4264cee8aa50eaad2bc9124dcceb0b4fabf8c9400000000000000000000000031dc7ef5d4884240513c6c7734142c85f9710e45000000000000000000000000000000000000000000000000000000000000004d058080',
    }
    const decoder = new TransactionDecoder()
    const decoderSpy = spy(decoder)

    const mockProvider = mock(ethers.providers.JsonRpcProvider)
    when(mockProvider.getFeeData()).thenResolve(mockFeeData)
    when(mockProvider.estimateGas(anything())).thenResolve(mockGasEstimation)
    when(decoderSpy.createProvider(anything())).thenReturn(mockProvider)

    const NFTInterface = new Interface(
      JSON.parse(
        '[{"inputs":[],"stateMutability":"nonpayable","type":"constructor"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"owner","type":"address"},{"indexed":true,"internalType":"address","name":"approved","type":"address"},{"indexed":true,"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"Approval","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"owner","type":"address"},{"indexed":true,"internalType":"address","name":"operator","type":"address"},{"indexed":false,"internalType":"bool","name":"approved","type":"bool"}],"name":"ApprovalForAll","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"from","type":"address"},{"indexed":true,"internalType":"address","name":"to","type":"address"},{"indexed":true,"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"Transfer","type":"event"},{"inputs":[{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"approve","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"owner","type":"address"}],"name":"balanceOf","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"baseTokenURI","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"getApproved","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"owner","type":"address"},{"internalType":"address","name":"operator","type":"address"}],"name":"isApprovedForAll","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"mint","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[],"name":"name","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"ownerOf","outputs":[{"internalType":"address","name":"","type":"address"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"from","type":"address"},{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"safeTransferFrom","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"from","type":"address"},{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"tokenId","type":"uint256"},{"internalType":"bytes","name":"data","type":"bytes"}],"name":"safeTransferFrom","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"operator","type":"address"},{"internalType":"bool","name":"approved","type":"bool"}],"name":"setApprovalForAll","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"string","name":"tokenUriBase_","type":"string"}],"name":"setTokenURI","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"bytes4","name":"interfaceId","type":"bytes4"}],"name":"supportsInterface","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"symbol","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"tokenURI","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"from","type":"address"},{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"tokenId","type":"uint256"}],"name":"transferFrom","outputs":[],"stateMutability":"nonpayable","type":"function"}]',
      ),
    )
    when(decoderSpy.getEthereumContractAbi(anything(), anything())).thenResolve(
      NFTInterface,
    )
    const decodedTransaction = await decoder.decode(
      mockedNFTTransferTransactionRequest,
    )

    if (decodedTransaction?.type !== 'nftTransfer') {
      throw new Error('Invalid type')
    }

    expect(decodedTransaction.type).toEqual('nftTransfer')
    expect(decodedTransaction.contractAddress).toEqual(
      '0x1caC32d9893deCA7769A2E64edC186163125d43b',
    )
    expect(decodedTransaction.network.chainId).toEqual(5)
    expect(decodedTransaction.tokenId).toEqual(ethers.BigNumber.from('0x4d'))
    expect(decodedTransaction.to).toEqual(
      '0x31dc7ef5D4884240513C6c7734142C85f9710E45',
    )
    expect(decodedTransaction.from).toEqual(
      '0xf4264ceE8aA50EAAD2bc9124dcceB0b4faBf8C94',
    )
  })
  it('should be able to decode ERC20Token transfer', async () => {
    const mockedERC20TransferTransactionRequest: TransactionRequest = {
      account: '0xf4264ceE8aA50EAAD2bc9124dcceB0b4faBf8C94',
      unsignedTransaction:
        '0xf864055e82864294522ac784c68ecdece2a84225488b2438162d261980b844a9059cbb00000000000000000000000031dc7ef5d4884240513c6c7734142c85f9710e450000000000000000000000000000000000000000000000000de0b6b3a7640000058080',
    }
    const decoder = new TransactionDecoder()
    const decoderSpy = spy(decoder)

    const mockProvider = mock(ethers.providers.JsonRpcProvider)
    when(mockProvider.getFeeData()).thenResolve(mockFeeData)
    when(mockProvider.estimateGas(anything())).thenResolve(mockGasEstimation)
    when(decoderSpy.createProvider(anything())).thenReturn(mockProvider)

    const ERC20Interface = new Interface(
      JSON.parse(
        '[{"inputs":[],"stateMutability":"payable","type":"constructor"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"owner","type":"address"},{"indexed":true,"internalType":"address","name":"spender","type":"address"},{"indexed":false,"internalType":"uint256","name":"value","type":"uint256"}],"name":"Approval","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"from","type":"address"},{"indexed":true,"internalType":"address","name":"to","type":"address"},{"indexed":false,"internalType":"uint256","name":"value","type":"uint256"}],"name":"Transfer","type":"event"},{"inputs":[{"internalType":"address","name":"owner","type":"address"},{"internalType":"address","name":"spender","type":"address"}],"name":"allowance","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"approve","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"account","type":"address"}],"name":"balanceOf","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"decimals","outputs":[{"internalType":"uint8","name":"","type":"uint8"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"subtractedValue","type":"uint256"}],"name":"decreaseAllowance","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"addedValue","type":"uint256"}],"name":"increaseAllowance","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"account","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"mint","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[],"name":"name","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"symbol","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"totalSupply","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"transfer","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"from","type":"address"},{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"transferFrom","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"}]',
      ),
    )
    when(decoderSpy.getEthereumContractAbi(anything(), anything())).thenResolve(
      ERC20Interface,
    )
    const decodedTransaction = await decoder.decode(
      mockedERC20TransferTransactionRequest,
    )

    if (decodedTransaction?.type !== 'tokenTransfer') {
      throw new Error('Invalid type')
    }

    expect(decodedTransaction.type).toEqual('tokenTransfer')
    expect(decodedTransaction.contractAddress).toEqual(
      '0x522aC784C68eCdEce2a84225488b2438162D2619',
    )
    expect(decodedTransaction.network.chainId).toEqual(5)
    expect(decodedTransaction.to).toEqual(
      '0x31dc7ef5D4884240513C6c7734142C85f9710E45',
    )
    expect(decodedTransaction.from).toEqual(
      '0xf4264ceE8aA50EAAD2bc9124dcceB0b4faBf8C94',
    )
  })

  it('should be able to decode ETH transfer', async () => {
    const mockedEthTransferTransactionRequest: TransactionRequest = {
      account: '0xf4264ceE8aA50EAAD2bc9124dcceB0b4faBf8C94',
      unsignedTransaction:
        '0xe5055a8252089431dc7ef5d4884240513c6c7734142c85f9710e458609184e72a00080058080',
    }
    const decoder = new TransactionDecoder()
    const decoderSpy = spy(decoder)

    const mockProvider = mock(ethers.providers.JsonRpcProvider)
    when(mockProvider.getFeeData()).thenResolve(mockFeeData)
    when(mockProvider.estimateGas(anything())).thenResolve(mockGasEstimation)
    when(decoderSpy.createProvider(anything())).thenReturn(mockProvider)

    const ETHInterface = new Interface(
      JSON.parse(
        '[{"inputs":[],"stateMutability":"payable","type":"constructor"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"owner","type":"address"},{"indexed":true,"internalType":"address","name":"spender","type":"address"},{"indexed":false,"internalType":"uint256","name":"value","type":"uint256"}],"name":"Approval","type":"event"},{"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"from","type":"address"},{"indexed":true,"internalType":"address","name":"to","type":"address"},{"indexed":false,"internalType":"uint256","name":"value","type":"uint256"}],"name":"Transfer","type":"event"},{"inputs":[{"internalType":"address","name":"owner","type":"address"},{"internalType":"address","name":"spender","type":"address"}],"name":"allowance","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"approve","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"account","type":"address"}],"name":"balanceOf","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"decimals","outputs":[{"internalType":"uint8","name":"","type":"uint8"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"subtractedValue","type":"uint256"}],"name":"decreaseAllowance","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"spender","type":"address"},{"internalType":"uint256","name":"addedValue","type":"uint256"}],"name":"increaseAllowance","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"account","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"mint","outputs":[],"stateMutability":"nonpayable","type":"function"},{"inputs":[],"name":"name","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"symbol","outputs":[{"internalType":"string","name":"","type":"string"}],"stateMutability":"view","type":"function"},{"inputs":[],"name":"totalSupply","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},{"inputs":[{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"transfer","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"},{"inputs":[{"internalType":"address","name":"from","type":"address"},{"internalType":"address","name":"to","type":"address"},{"internalType":"uint256","name":"amount","type":"uint256"}],"name":"transferFrom","outputs":[{"internalType":"bool","name":"","type":"bool"}],"stateMutability":"nonpayable","type":"function"}]',
      ),
    )
    when(decoderSpy.getEthereumContractAbi(anything(), anything())).thenResolve(
      ETHInterface,
    )
    const decodedTransaction = await decoder.decode(
      mockedEthTransferTransactionRequest,
    )

    if (decodedTransaction?.type !== 'baseTransfer') {
      throw new Error('Invalid type')
    }

    expect(decodedTransaction.type).toEqual('baseTransfer')
    expect(decodedTransaction.network.chainId).toEqual(5)
    expect(decodedTransaction.to).toEqual(
      '0x31dc7ef5D4884240513C6c7734142C85f9710E45',
    )
    expect(decodedTransaction.from).toEqual(
      '0xf4264ceE8aA50EAAD2bc9124dcceB0b4faBf8C94',
    )
    expect(decodedTransaction.value).toEqual(
      ethers.BigNumber.from('0x09184e72a000'),
    )
  })
})
