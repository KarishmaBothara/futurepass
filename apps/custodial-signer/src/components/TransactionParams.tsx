import * as React from 'react'
import styles from '../styles/index.module.css'
import { ParamType } from 'ethers/lib/utils.js'
import { bytesFromHexString } from '../utils'
import CopyButton from './base/CopyButton'
import { Typography } from '@futureverse/component-library'
import DataItem from './base/DataItem'

type Props = {
  functionType?: string
  functionInputs?: ParamType[]
  hexData: string
  hexDataTitle?: string
}

const TransactionParams: React.FC<Props> = (props) => {
  const { functionType, functionInputs, hexData, hexDataTitle } = props

  return (
    <div className={styles['mediumSpacedColumn']}>
      <div className={styles['valueDataDetails']}>
        {functionType != null && (
          <DataItem title="Function Type:" value={functionType} />
        )}
        {functionInputs != null && (
          <div className={styles['parameters']}>
            <Typography variant="caption" fontWeight="bold">
              Parameters
            </Typography>
            <div className={styles['codeWrap']}>
              <pre style={{ margin: 0 }}>
                <code className={styles['code']}>
                  {JSON.stringify(functionInputs, null, 2)}
                </code>
              </pre>
            </div>
          </div>
        )}
        <DataItem
          title={hexDataTitle ?? 'Hex data:'}
          value={`${bytesFromHexString(hexData)} bytes`}
        />
        <div className={styles['parameters']}>
          <Typography
            variant="caption"
            fontWeight="light"
            color="text.secondary"
            sx={{ overflowWrap: 'break-word' }}
          >
            {hexData}
          </Typography>
        </div>
      </div>
      <CopyButton copyValue={hexData} />
    </div>
  )
}

export default TransactionParams
