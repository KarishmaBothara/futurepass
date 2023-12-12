import * as React from 'react'
import Image from 'next/image'
import styles from '../styles/index.module.css'
import {
  AppHost,
  InteractiveSignRequest,
  TokenTransfer,
  BaseTransfer,
  TokenApprove,
} from '../interfaces/interfaces'
import Header from './Header'
import TransactionFee from './TransactionFee'
import DAppProfile from './DAppProfile'
import TokenAmount from './TokenAmount'
import TransactionData from './TransactionData'
import TransactionParams from './TransactionParams'
import ConfirmCancelButtons from './ConfirmCancelButtons'
import ToAddress from './ToAddress'
import { isRootNetwork } from '../utils'
import TabLayout from './base/TabLayout'
import {
  findToken,
  getDefaultNetworkAsset,
  getDefaultNetworkAssetAddress,
} from '../builtInTokens'
import { IconFont, Typography } from '@futureverse/component-library'
import { styled } from '@mui/material'
import { useGenericTokenMetadata } from '../hooks'

// Icon ends up to the right for some reason so adjust here
const StyledIconFont = styled(IconFont)`
  translate: -100%;
`

interface TransferProps {
  setIsLoading: (isLoading: boolean) => void
  request: InteractiveSignRequest
  transactionInfo: TokenTransfer | BaseTransfer | TokenApprove // TODO include Approve tx
  view: 'simple' | 'detailed'
  setView: React.Dispatch<React.SetStateAction<'simple' | 'detailed'>>
  appHost?: AppHost
}

export const Transfer: React.FC<{ props: TransferProps }> = ({ props }) => {
  const { setIsLoading, request, transactionInfo, view, setView, appHost } =
    props

  const transactionDescription = React.useMemo(() => {
    if (transactionInfo.type === 'tokenTransfer') {
      return 'You are about to transfer the following token into the following address:'
    } else if (transactionInfo.type === 'tokenApprove') {
      return 'You are about to approve the following amount for spending by the following address:'
    }

    return `You are about to transfer ${
      isRootNetwork(transactionInfo.network) ? 'XRP' : 'ETH'
    } to the following address:`
  }, [transactionInfo])

  const { data: token } = useGenericTokenMetadata(
    transactionInfo.transaction.chainId,
    transactionInfo.type === 'baseTransfer'
      ? getDefaultNetworkAssetAddress(transactionInfo.network)
      : transactionInfo.contractAddress,
  )

  const feeToken = getDefaultNetworkAsset(transactionInfo.network)

  return (
    <div className={styles['container']}>
      <Header setView={setView} view={view} showInfo={true} />
      <div className={styles['contents']}>
        <DAppProfile appHost={appHost} urlOnly={true} />
        <div className={styles['mediumSpacedColumn']}>
          {transactionInfo.type === 'tokenApprove' ? (
            <StyledIconFont name="check_circle" fontSize={80} fill />
          ) : (
            <Image
              src={'/image/swap.png'}
              alt="appImage"
              height={80}
              width={80}
            />
          )}
          <Typography variant="h5" fontWeight="light">
            {transactionInfo.type === 'tokenApprove'
              ? 'Approve'
              : `Transfer${
                  transactionInfo.type === 'tokenTransfer' ? ' token' : ''
                }`}
          </Typography>
          <Typography variant="body2" fontWeight="light" textAlign="center">
            {transactionDescription}
          </Typography>
        </div>
        <TabLayout
          view={view}
          detailsTabComponent={
            <div className={styles['mediumSpacedColumn']}>
              {token && (
                <TokenAmount
                  amount={transactionInfo.value}
                  token={token.data.genericToken}
                />
              )}
              <IconFont name="arrow_circle_down" fontSize={32} />
              <ToAddress
                address={
                  transactionInfo.type === 'tokenApprove'
                    ? transactionInfo.spender
                    : transactionInfo.to
                }
              />
              <TransactionFee fee={transactionInfo.fee} feeToken={feeToken} />
            </div>
          }
          dataTabComponent={
            <TransactionData
              functionType={
                transactionInfo.type === 'baseTransfer'
                  ? undefined
                  : transactionInfo.transactionDescription.signature
              }
              from={transactionInfo.from}
              to={
                transactionInfo.type === 'tokenApprove'
                  ? undefined
                  : transactionInfo.to
              }
              data={transactionInfo.transaction.data}
              isVerified={true}
              contract={
                transactionInfo.type === 'baseTransfer'
                  ? undefined
                  : transactionInfo.contractAddress
              }
              spender={
                transactionInfo.type === 'tokenApprove'
                  ? transactionInfo.spender
                  : undefined
              }
            />
          }
          hexTabComponent={
            <TransactionParams
              functionType={
                transactionInfo.type === 'baseTransfer'
                  ? undefined
                  : transactionInfo.transactionDescription.signature
              }
              functionInputs={
                transactionInfo.type === 'baseTransfer'
                  ? []
                  : transactionInfo.transactionDescription.functionFragment
                      .inputs
              }
              hexData={transactionInfo.transaction.data}
            />
          }
        />

        <ConfirmCancelButtons
          confirm={request.accept}
          cancel={request.reject}
          setIsLoading={setIsLoading}
        />
      </div>
    </div>
  )
}

export default Transfer
