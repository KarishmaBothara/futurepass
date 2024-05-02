import { Typography } from '@futureverse/component-library'
import * as React from 'react'
import {
  AppHost,
  InteractiveSignRequest,
  UnknownTransfer,
} from '../interfaces/interfaces'
import styles from '../styles/index.module.css'
import TabLayout from './base/TabLayout'
import ConfirmCancelButtons from './ConfirmCancelButtons'
import DAppProfile from './DAppProfile'
import Header from './Header'
import TransactionData from './TransactionData'
import TransactionParams from './TransactionParams'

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
