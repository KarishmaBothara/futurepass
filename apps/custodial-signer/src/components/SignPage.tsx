import * as React from 'react'
import Transfer from './Transfer'
import Signature from './Signature'
import NftTransfer from './NftTransfer'
import { CircularProgress } from '@mui/material'
import { User } from '@futureverse/experience-sdk'
import styles from '../styles/index.module.css'
import { useDecodedTransaction } from '../hooks'
import { Typography } from '@futureverse/component-library'
import UnknownContractTransfer from './UnknownContractTransfer'
import KnownContractTransaction from './KnownContractTransaction'
import { AppHost, InteractiveSignRequest } from '../interfaces/interfaces'

export function SignPage(props: {
  user?: User | null
  request: InteractiveSignRequest
  appHost?: AppHost // TODO how to retrieve this? Does it need to come with the request?
}) {
  const { user, request } = props
  const { request: requestData } = request

  const [view, setView] = React.useState<'simple' | 'detailed'>('simple')

  const [isLoading, setIsLoading] = React.useState(false)

  const { data: decodedTransaction, isLoading: isLoadingTransaction } =
    useDecodedTransaction(
      requestData.type === 'transaction'
        ? {
            account: requestData.account,
            unsignedTransaction: requestData.transaction,
          }
        : null,
    )

  if (user === undefined || isLoadingTransaction || isLoading)
    return (
      <div className={styles['loadingContainer']}>
        <CircularProgress
          size={70}
          sx={{
            color: 'black',
          }}
        />
      </div>
    )

  if (requestData.type === 'message') {
    return (
      <Signature
        props={{
          setIsLoading: setIsLoading,
          request: {
            origin: request.origin,
            accept: request.accept,
            reject: request.reject,
            request: requestData,
          },
          view: view,
          setView: setView,
          appHost: props.appHost,
        }}
      />
    )
  }

  if (decodedTransaction == null || user == null) {
    return (
      <div className={styles['loadingContainer']}>
        <Typography variant="h6">
          Oops. Something went wrong. Please try again.
        </Typography>
      </div>
    )
  }

  if (
    decodedTransaction.type === 'baseTransfer' ||
    decodedTransaction.type === 'tokenTransfer' ||
    decodedTransaction.type === 'tokenApprove'
  ) {
    return (
      <Transfer
        props={{
          setIsLoading: setIsLoading,
          request: props.request,
          transactionInfo: decodedTransaction,
          view: view,
          setView: setView,
          appHost: props.appHost,
        }}
      />
    )
  }

  if (decodedTransaction.type === 'nftTransfer') {
    return (
      <NftTransfer
        props={{
          setIsLoading: setIsLoading,
          request: props.request,
          transactionInfo: decodedTransaction,
          view: view,
          setView: setView,
          appHost: props.appHost,
        }}
      />
    )
  }

  if (decodedTransaction.type === 'knownContractTransfer') {
    return (
      <KnownContractTransaction
        props={{
          setIsLoading: setIsLoading,
          request: props.request,
          transactionInfo: decodedTransaction,
          appHost: props.appHost,
        }}
      />
    )
  }

  return (
    <UnknownContractTransfer
      props={{
        setIsLoading: setIsLoading,
        request: props.request,
        transactionInfo: decodedTransaction,
        appHost: props.appHost,
      }}
    />
  )
}
