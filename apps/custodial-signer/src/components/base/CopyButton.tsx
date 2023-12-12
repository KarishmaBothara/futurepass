import * as React from 'react'
import styles from '../../styles/index.module.css'
import { Typography, IconFont } from '@futureverse/component-library'

type Props = {
  copyValue: string
}

/**
 * TODO: use CopyButton from component library when we can change icon positions
 */
const CopyButton: React.FC<Props> = (props) => {
  const { copyValue } = props

  const [hasCopied, setHasCopied] = React.useState<boolean>(false)

  const handleCopyClick = React.useCallback(() => {
    setHasCopied(true)
    navigator.clipboard.writeText(copyValue)
    setTimeout(() => {
      setHasCopied(false)
    }, 2000)
  }, [copyValue])

  return (
    <button className={styles['copyData']} onClick={handleCopyClick}>
      <IconFont name="content_copy" fontSize={20} />
      <Typography
        variant="caption"
        fontWeight="light"
        sx={{ textDecoration: 'underline' }}
      >
        {hasCopied ? 'Copied!' : 'Copy data'}
      </Typography>
    </button>
  )
}

export default CopyButton
