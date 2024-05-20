// import { Typography } from '@futureverse/component-library'
import { User } from '@futureverse/experience-sdk'
// import { CircularProgress } from '@mui/material'
import * as React from 'react'
// import { useDecodedTransaction } from '../hooks'
import { AppHost, InteractiveSignRequest } from '../interfaces/interfaces'
// import styles from '../styles/index.module.css'
// import KnownContractTransaction from './KnownContractTransaction'
// import NftTransfer from './NftTransfer'
// import Signature from './Signature'
// import Transfer from './Transfer'
// import UnknownContractTransfer from './UnknownContractTransfer'
import CustodialSigner from './CustodialSigner'

export function SignPage(props: {
  user?: User | null
  request: InteractiveSignRequest
  appHost?: AppHost // TODO how to retrieve this? Does it need to come with the request?
}) {
  const { request } = props

  return (
    <CustodialSigner onConfirm={request.accept} onCancel={request.reject} />
  )

  // const [view, setView] = React.useState<'simple' | 'detailed'>('simple')

  // const [isLoading, setIsLoading] = React.useState(false)

  // const { data: decodedTransaction, isLoading: isLoadingTransaction } =
  //   useDecodedTransaction(
  //     requestData.type === 'transaction'
  //       ? {
  //           account: requestData.account,
  //           unsignedTransaction: requestData.transaction,
  //         }
  //       : null
  //   )

  // if (user === undefined || isLoadingTransaction || isLoading)
  //   return (
  //     <div className={styles['loadingContainer']}>
  //       <CircularProgress
  //         size={70}
  //         sx={{
  //           color: 'black',
  //         }}
  //       />
  //     </div>
  //   )

  // if (requestData.type === 'message') {
  //   return (
  //     <Signature
  //       props={{
  //         setIsLoading,
  //         request: {
  //           origin: request.origin,
  //           accept: request.accept,
  //           reject: request.reject,
  //           request: requestData,
  //         },
  //         view,
  //         setView,
  //         appHost: props.appHost,
  //       }}
  //     />
  //   )
  // }

  // if (decodedTransaction == null || user == null) {
  //   return (
  //     <div className={styles['loadingContainer']}>
  //       <Typography variant="h6">
  //         Oops. Something went wrong. Please try again.
  //       </Typography>
  //     </div>
  //   )
  // }

  // if (
  //   decodedTransaction.type === 'baseTransfer' ||
  //   decodedTransaction.type === 'tokenTransfer' ||
  //   decodedTransaction.type === 'tokenApprove'
  // ) {
  //   return (
  //     <Transfer
  //       props={{
  //         setIsLoading,
  //         request: props.request,
  //         transactionInfo: decodedTransaction,
  //         view,
  //         setView,
  //         appHost: props.appHost,
  //       }}
  //     />
  //   )
  // }

  // if (decodedTransaction.type === 'nftTransfer') {
  //   return (
  //     <NftTransfer
  //       props={{
  //         setIsLoading,
  //         request: props.request,
  //         transactionInfo: decodedTransaction,
  //         view,
  //         setView,
  //         appHost: props.appHost,
  //       }}
  //     />
  //   )
  // }

  // if (decodedTransaction.type === 'knownContractTransfer') {
  //   return (
  //     <KnownContractTransaction
  //       props={{
  //         setIsLoading,
  //         request: props.request,
  //         transactionInfo: decodedTransaction,
  //         appHost: props.appHost,
  //       }}
  //     />
  //   )
  // }

  // return (
  //   <UnknownContractTransfer
  //     props={{
  //       setIsLoading,
  //       request: props.request,
  //       transactionInfo: decodedTransaction,
  //       appHost: props.appHost,
  //     }}
  //   />
  // )
}
