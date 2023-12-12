import * as React from 'react'
import { useUser } from './useUser'
import { Transfer } from '../interfaces/interfaces'
import { TransactionDecoder, TransactionRequest } from '../decoder'

const transactionDecoder = new TransactionDecoder()

export function useDecodedTransaction(
  request: TransactionRequest | null, // Allow null to avoid conditional hooks
): {
  data: Transfer | null
  isLoading: boolean
} {
  const user = useUser()

  const [isLoading, setIsLoading] = React.useState<boolean>(request != null)

  const [decodedTransaction, setDecodedTransaction] =
    React.useState<Transfer | null>(null)

  const decodeTransactionInner = React.useCallback(
    async (request: TransactionRequest) => {
      const transaction = await transactionDecoder.decode(request)
      setDecodedTransaction(transaction)
      setIsLoading(false)
    },
    [],
  )

  React.useEffect(() => {
    if (
      user === 'loading' ||
      user == null ||
      request == null ||
      decodedTransaction != null
    ) {
      return
    }

    void decodeTransactionInner(request)
  }, [decodeTransactionInner, request, user, decodedTransaction])

  return React.useMemo(() => {
    return {
      data: decodedTransaction,
      isLoading,
    }
  }, [decodedTransaction, isLoading])
}
