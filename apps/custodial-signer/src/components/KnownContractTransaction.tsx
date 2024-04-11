import { Typography } from '@futureverse/component-library'
import * as React from 'react'
import { getDefaultNetworkAsset } from '../builtInTokens'
import {
  AppHost,
  InteractiveSignRequest,
  KnownContractTransfer,
} from '../interfaces/interfaces'
import styles from '../styles/index.module.css'
import TabLayout from './base/TabLayout'
import ConfirmCancelButtons from './ConfirmCancelButtons'
import DAppProfile from './DAppProfile'
import Header from './Header'
import TransactionData from './TransactionData'
import TransactionFee from './TransactionFee'
import TransactionParams from './TransactionParams'

interface TransferProps {
  setIsLoading: (isLoading: boolean) => void
  request: InteractiveSignRequest
  transactionInfo: KnownContractTransfer
  appHost?: AppHost
}

export const KnownContractTransaction: React.FC<{
  props: TransferProps
}> = ({ props }) => {
  const { setIsLoading, request, transactionInfo, appHost } = props
  const feeToken = getDefaultNetworkAsset(transactionInfo.network)
  return (
    <div className={styles['container']}>
      <Header setView={null} view={null} showInfo={false} />
      <div className={styles['contents']}>
        <DAppProfile appHost={appHost} urlOnly={true} />
        <TabLayout
          view="detailed"
          detailsTabComponent={
            <div className={styles['fixedHeightContainer']}>
              <Typography
                variant="caption"
                color="text.secondary"
                textAlign="center"
              >
                You are transacting with {transactionInfo.contractAddress}
                address
              </Typography>
              <TransactionFee fee={transactionInfo.fee} feeToken={feeToken} />
            </div>
          }
          dataTabComponent={
            <TransactionData
              functionType={transactionInfo.transactionDescription.signature}
              from={transactionInfo.from}
              data={transactionInfo.transaction.data}
              isVerified={true}
              contract={transactionInfo.contractAddress}
            />
          }
          hexTabComponent={
            <TransactionParams
              functionType={transactionInfo.transactionDescription.signature}
              functionInputs={
                transactionInfo.transactionDescription.functionFragment.inputs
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

export default KnownContractTransaction
