import * as React from 'react'
import styles from '../styles/index.module.css'
import { Typography } from '@futureverse/component-library'

type Props = {
  confirm: () => void
  cancel: () => void
  setIsLoading: (isLoading: boolean) => void
}

const ConfirmCancelButtons: React.FC<Props> = (props) => {
  const { confirm, cancel, setIsLoading } = props
  // TODO update to use comp lib buttons when available - needed variants still look like default MUI buttons at the moment
  return (
    <div className={styles['buttonGroup']}>
      <button
        className={styles['button']}
        style={{
          borderRadius: '32px',
          borderWidth: '1px',
        }}
        onClick={() => {
          setIsLoading(true)
          confirm()
        }}
      >
        <Typography variant="button" sx={{ textTransform: 'none' }}>
          Confirm
        </Typography>
      </button>
      <button
        className={styles['button']}
        style={{
          border: 'none',
        }}
        onClick={() => {
          setIsLoading(true)
          cancel()
        }}
      >
        <Typography variant="button" sx={{ textTransform: 'none' }}>
          Cancel
        </Typography>
      </button>
    </div>
  )
}

export default ConfirmCancelButtons
