import * as React from 'react'
import styles from '../styles/index.module.css'
import {
  AppHost,
  InteractiveSignRequest,
  UnknownTransfer,
} from '../interfaces/interfaces'
import Header from './Header'
import TransactionFee from './TransactionFee'
import DAppProfile from './DAppProfile'
import TransactionData from './TransactionData'
import TransactionParams from './TransactionParams'
import ConfirmCancelButtons from './ConfirmCancelButtons'
import TabLayout from './base/TabLayout'
import { getDefaultNetworkAsset } from '../builtInTokens'
import { Typography } from '@futureverse/component-library'
interface TransferProps {
  setIsLoading: (isLoading: boolean) => void
  request: InteractiveSignRequest
  transactionInfo: UnknownTransfer
  appHost?: AppHost
}

export const UnknownContractTransfer: React.FC<{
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
                Unrecognised contract.
              </Typography>
              <TransactionFee fee={transactionInfo.fee} feeToken={feeToken} />
            </div>
          }
          dataTabComponent={
            <TransactionData
              from={transactionInfo.from}
              data={transactionInfo.transaction.data}
              contract={transactionInfo.transaction.to}
              isVerified={false}
            />
          }
          hexTabComponent={
            <TransactionParams
              hexData={transactionInfo.rawTransaction}
              hexDataTitle="Raw Transaction:"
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

export default UnknownContractTransfer
