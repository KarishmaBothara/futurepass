import * as React from 'react'
import styles from '../styles/index.module.css'
import { Typography, IconFont } from '@futureverse/component-library'

type Props = {
  address: string
}

const ToAddress: React.FC<Props> = (props) => {
  const { address } = props

  const [hasCopied, setHasCopied] = React.useState<boolean>(false)

  const handleCopyClick = React.useCallback(() => {
    setHasCopied(true)
    navigator.clipboard.writeText(address)
    setTimeout(() => {
      setHasCopied(false)
    }, 2000)
  }, [address])

  return (
    <div className={styles['transferToBox']}>
      <Typography variant="caption" fontWeight="light" color="text.secondary">
        {address}
      </Typography>
      <button
        onClick={handleCopyClick}
        style={{
          cursor: 'pointer',
          background: 'none',
          border: 'none',
        }}
      >
        <IconFont
          name={hasCopied ? 'check_circle' : 'content_copy'}
          fontSize={24}
        />
      </button>
    </div>
  )
}

export default ToAddress
