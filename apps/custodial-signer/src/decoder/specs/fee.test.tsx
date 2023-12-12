import { mock, instance, when, anything, verify, spy } from 'ts-mockito'
import * as ethers from 'ethers'
import { TransactionDecoder } from '..'

const mockedTransactionObject: ethers.Transaction = {
  chainId: 1,
  data: '0x',
  gasLimit: ethers.BigNumber.from(21000),
  from: '0x31dc7ef5D4884240513C6c7734142C85f9710E45',
  to: '0xa4593663bD1c96dc04799b4f21f2F8ef6834f874',
  value: ethers.utils.parseEther('0.1'),
  gasPrice: ethers.utils.parseUnits('20', 'gwei'),
  nonce: 0,
}

const mockFeeData: ethers.ethers.providers.FeeData = {
  gasPrice: ethers.BigNumber.from('0x5b'),
  lastBaseFeePerGas: ethers.BigNumber.from('0x09'),
  maxPriorityFeePerGas: ethers.BigNumber.from('0x59682f12'),
  maxFeePerGas: ethers.BigNumber.from('0x59682f00'),
}

describe('estimateFee', () => {
  it('should handle successful fee estimation', async () => {
    const decoder = new TransactionDecoder()
    const mockProvider = mock(ethers.providers.JsonRpcProvider)
    const mockGasEstimation = ethers.BigNumber.from('0xbb61')

    when(mockProvider.getFeeData()).thenResolve(mockFeeData)
    when(mockProvider.estimateGas(anything())).thenResolve(mockGasEstimation)

    const result = await decoder.estimateFee(
      instance(mockProvider),
      mockedTransactionObject,
    )

    expect(result).toEqual(ethers.BigNumber.from('0x4170facecf00'))
    verify(mockProvider.getFeeData()).once()
    verify(mockProvider.estimateGas(anything())).once()
  })

  it('should handle fee estimation failure', async () => {
    const decoder = new TransactionDecoder()
    const mockProvider = mock(ethers.providers.JsonRpcProvider)
    const estimationError = new Error('Estimation failed')

    when(mockProvider.getFeeData()).thenResolve(mockFeeData)
    when(mockProvider.estimateGas(anything())).thenReject(estimationError)

    const result = await decoder.estimateFee(
      instance(mockProvider),
      mockedTransactionObject,
    )

    expect(result).toBeNull()
    verify(mockProvider.getFeeData()).once()
    verify(mockProvider.estimateGas(anything())).once()
  })
})
