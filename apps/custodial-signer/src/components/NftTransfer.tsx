import * as React from 'react'
import styles from '../styles/index.module.css'
import {
  AppHost,
  InteractiveSignRequest,
  NftTransfer as NftTransferType,
} from '../interfaces/interfaces'
import Header from './Header'
import TransactionFee from './TransactionFee'
import DAppProfile from './DAppProfile'
import TransactionData from './TransactionData'
import TransactionParams from './TransactionParams'
import ConfirmCancelButtons from './ConfirmCancelButtons'
import TabLayout from './base/TabLayout'
import ToAddress from './ToAddress'
import { getDefaultNetworkAsset } from '../builtInTokens'
import { Typography } from '@futureverse/component-library'
import { useNftMetadata } from '../hooks'

interface NftTransferProps {
  setIsLoading: (isLoading: boolean) => void
  request: InteractiveSignRequest
  transactionInfo: NftTransferType
  view: 'simple' | 'detailed'
  setView: React.Dispatch<React.SetStateAction<'simple' | 'detailed'>>
  appHost?: AppHost
}

export const NftTransfer: React.FC<{ props: NftTransferProps }> = ({
  props,
}) => {
  const { setIsLoading, request, transactionInfo, view, setView, appHost } =
    props

  const { data: nftData, isLoading: isNFTLoading } = useNftMetadata(
    transactionInfo.transaction.chainId,
    transactionInfo.contractAddress,
    transactionInfo.tokenId.toString(),
  )

  const feeToken = getDefaultNetworkAsset(transactionInfo.network)

  return (
    <div className={styles['container']}>
      <Header setView={setView} view={view} showInfo={true} />
      <div className={styles['contents']}>
        <DAppProfile appHost={appHost} urlOnly={true} />
        <div className={styles['mediumSpacedColumn']}>
          {nftData != null && (
            <img
              src={nftData?.data.nft.metadata.properties.image}
              alt="nftImage"
              height={80}
              width={80}
            />
          )}
          <div>
            <Typography variant="h5" fontWeight="light" textAlign="center">{`${
              nftData != null ? nftData.data.nft.collection.name : ''
            } TokenId #${transactionInfo.tokenId.toString()}`}</Typography>
          </div>
        </div>
        <TabLayout
          view={view}
          detailsTabComponent={
            <div className={styles['mediumSpacedColumn']}>
              <Typography variant="body2" fontWeight="300" textAlign="center">
                {view === 'simple'
                  ? 'Transferring this asset to:'
                  : 'You are transferring this asset from your wallet to the following address:'}
              </Typography>
              <ToAddress address={transactionInfo.to} />
              <TransactionFee fee={transactionInfo.fee} feeToken={feeToken} />
            </div>
          }
          dataTabComponent={
            <TransactionData
              functionType={transactionInfo.transactionDescription.signature}
              from={transactionInfo.from}
              to={transactionInfo.to}
              contract={transactionInfo.contractAddress}
              tokenId={transactionInfo.tokenId.toString()}
              data={transactionInfo.transaction.data}
              isVerified={true}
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

export default NftTransfer
