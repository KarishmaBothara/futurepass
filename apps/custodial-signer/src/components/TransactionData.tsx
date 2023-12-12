import * as React from 'react'
import styles from '../styles/index.module.css'
import CopyButton from './base/CopyButton'
import { Typography, IconFont } from '@futureverse/component-library'
import DataItem from './base/DataItem'

type Props = {
  from: string
  data: string
  isVerified: boolean
  to?: string
  functionType?: string
  contract?: string
  tokenId?: string
  spender?: string
}

const TransactionData: React.FC<Props> = (props) => {
  const {
    isVerified,
    functionType,
    from,
    to,
    contract,
    tokenId,
    data,
    spender,
  } = props

  return (
    <div className={styles['mediumSpacedColumn']}>
      <div className={styles['valueDataDetails']}>
        {functionType != null && (
          <DataItem title="Function Type:" value={functionType} />
        )}
        <DataItem title="From:" value={from} />
        {to != null && <DataItem title="To:" value={to} />}
        {spender != null && <DataItem title="Spender:" value={spender} />}
        {contract != null && <DataItem title="Contract:" value={contract} />}
        {tokenId != null && <DataItem title="Token ID:" value={tokenId} />}
        <DataItem title="Data:" value={data} />
      </div>
      <CopyButton copyValue={data} />

      {isVerified && (
        <div className={styles['verified']}>
          <IconFont name="check_circle" fontSize={16} />
          <Typography variant="caption" fontWeight="light">
            Verified contract on&nbsp;
            {/* TODO link to etherscan */}
            <span style={{ textDecoration: 'underline', cursor: 'pointer' }}>
              etherscan
            </span>
          </Typography>
        </div>
      )}
    </div>
  )
}

export default TransactionData
