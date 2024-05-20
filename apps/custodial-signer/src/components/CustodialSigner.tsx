import { IconFactory } from '@futureverse/component-library'
import * as React from 'react'
import styles from '../styles/index.module.css'

type Props = {
  onConfirm: () => void
  onCancel: () => void
}

const CustodialSigner = ({ onConfirm, onCancel }: Props): JSX.Element => {
  const [isLoading, setIsLoading] = React.useState(false)

  return (
    <div className={styles.custodialContainer}>
      <IconFactory name="FPassLight" width={94} />
      {isLoading ? (
        <div className={styles.loaderContainer}>
          <div className={styles.loader} />
        </div>
      ) : (
        <>
          <div className={styles.textContainer}>
            <p className={styles.textContents}>
              Please confirm you would like to transact with:
            </p>
            <div className={styles.urlTextContainer}>
              <p className={styles.urlText}>
                https://futurepass.futureverse.app/
              </p>
            </div>
          </div>
          <div className={styles.buttonContainer}>
            <button
              className={styles.cancelButton}
              onClick={() => {
                onCancel()
                setIsLoading(true)
              }}
            >
              Cancel
            </button>
            <button
              className={styles.confirmButton}
              onClick={() => {
                onConfirm()
                setIsLoading(true)
              }}
            >
              Confirm
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default CustodialSigner
