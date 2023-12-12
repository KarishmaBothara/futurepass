import * as React from 'react'
import styles from '../styles/index.module.css'
import { BigNumber } from 'ethers'
import { renderCryptoAmount } from '../utils'
import { Token } from '../interfaces/interfaces'
import { IconFont, Typography, Tooltip } from '@futureverse/component-library'

type Props = {
  fee: BigNumber | null
  feeToken: Token
}

const TransactionFee: React.FC<Props> = (props) => {
  const { fee, feeToken } = props

  return (
    <div className={styles['valueDetailsFee']}>
      {fee == null ? (
        <Typography variant="caption" color="error.main">
          Failed to estimate fee
        </Typography>
      ) : (
        <>
          <Typography variant="caption" fontWeight="bold">
            Tx Fee:
          </Typography>
          {/* TODO get token exchange rates*/}
          <Typography variant="caption" fontWeight="light">
            Ξ{renderCryptoAmount(fee, feeToken)}
          </Typography>
        </>
      )}
      <Tooltip
        title="This is how much the transaction will cost you"
        placement="top"
      >
        <IconFont name="help" fontSize={16} />
      </Tooltip>
    </div>
  )
}

export default TransactionFee
