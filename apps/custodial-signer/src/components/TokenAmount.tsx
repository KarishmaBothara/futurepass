import * as React from 'react'
import { Token } from '../interfaces/interfaces'
import styles from '../styles/index.module.css'
import { BigNumber } from 'ethers'
import { renderCryptoAmount } from '../utils'
import { getTokenIcon } from '../builtInTokens'
import { Typography } from '@futureverse/component-library'

type Props = {
  amount: BigNumber
  token: Token | null
}

const TokenAmount: React.FC<Props> = (props) => {
  const { amount, token } = props

  return (
    <div
      className={styles['mediumSpacedColumn']}
      style={{
        border: '1px solid #e7e7e7',
        borderRadius: '4px',
        padding: '16px',
        boxSizing: 'border-box',
      }}
    >
      {token != null ? (
        <div className={styles['valueContainer']}>
          {getTokenIcon(token.symbol)}
          <Typography variant="h3">
            {renderCryptoAmount(amount, token)}
          </Typography>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Typography variant="body2">{amount.toString()}</Typography>
          <Typography variant="caption" fontWeight="light">
            Unknown token. Amount shown is in atomic units.
          </Typography>
        </div>
      )}
      {/* TODO add this back once fiat conversion is avaialble */}
      {/* <div className={styles['text']}>(USD$API TBC)</div> */}
    </div>
  )
}

export default TokenAmount
