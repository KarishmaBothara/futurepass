import * as React from 'react'
import { useSearchParams } from 'react-router-dom'
import TwoFactorAuthSMSLogin from '../../../components/2faSmsOtp'

const TwoFactorAuthSms = (): JSX.Element => {
  const [URLSearchParams] = useSearchParams()
  const eoa = React.useMemo(() => {
    const queryEoa = URLSearchParams.get('eoa')
    if (queryEoa != null) {
      return queryEoa.split(',')[0]
    }
    return
  }, [URLSearchParams])

  return (
    <div className="page">
      <div
        className="container"
        style={{ width: 600, paddingBlock: '32px', border: 'none' }}
      >
        {eoa && <TwoFactorAuthSMSLogin eoa={eoa} />}
      </div>
    </div>
  )
}

export default TwoFactorAuthSms
