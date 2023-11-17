import { AppHost } from '../interfaces/interfaces'
import styles from '../styles/index.module.css'
import Header from './Header'
import { SignRequestMessage } from '@futureverse/experience-sdk'
import { Typography } from '@futureverse/component-library'
import ConfirmCancelButtons from './ConfirmCancelButtons'
import DAppProfile from './DAppProfile'
import DataItem from './base/DataItem'

interface SignatureProps {
  setIsLoading: (isLoading: boolean) => void
  request: {
    request: SignRequestMessage
    origin: string
    accept: () => void
    reject: () => void
  }
  view: 'simple' | 'detailed'
  setView: React.Dispatch<React.SetStateAction<'simple' | 'detailed'>>
  appHost?: AppHost
}

export const Signature: React.FC<{ props: SignatureProps }> = ({ props }) => {
  const { setIsLoading, request, appHost } = props

  return (
    <div className={styles['container']}>
      <Header
        setView={null}
        view={null}
        showInfo={false}
        title="Signature Request"
      />
      <div className={styles['contents']}>
        <DAppProfile appHost={appHost} urlOnly={true} />
        <div
          className={styles['mediumSpacedColumn']}
          style={{ marginBlockEnd: '200px' }}
        >
          <Typography variant="h5" fontWeight="250">
            You are signing
          </Typography>
          <DataItem title={'Message:'} value={request.request.message} />
          <Typography
            variant="caption"
            color="text.secondary"
            textAlign="center"
          >
            Sign only if you fully understand and trust this site
          </Typography>
        </div>
        <ConfirmCancelButtons
          confirm={request.accept}
          cancel={request.reject}
          setIsLoading={setIsLoading}
        />
      </div>
    </div>
  )
}

export default Signature
