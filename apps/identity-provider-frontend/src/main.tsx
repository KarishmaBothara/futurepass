/* eslint-disable @typescript-eslint/no-floating-promises -- '' */
import { asyncWithLDProvider } from 'launchdarkly-react-client-sdk'
import { StrictMode } from 'react'
import * as ReactDOM from 'react-dom/client'
import App from './app/app'
import { getLaunchDarklyHash } from './common'
import { environment } from './environments/environment'

const launchdarklyClientSideId = environment.NX_PUBLIC_LAUNCHDARKLY_SIDE_ID

const LAUNCHDARKLY_DEFAULT_CONTEXT = {
  kind: 'User',
  key: 'identity-provider-anonymous',
  anonymous: true,
}

;(async () => {
  const LDProvider = await asyncWithLDProvider({
    clientSideID: launchdarklyClientSideId,
    context: LAUNCHDARKLY_DEFAULT_CONTEXT,
    options: {
      hash: getLaunchDarklyHash(),
    },
    reactOptions: {
      useCamelCaseFlagKeys: true,
    },
    flags: {
      'disabled-xaman-auth-client-ids': [],
      'disabled-custodial-on-fvlogin-client-ids': [],
    },
  })

  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- it is safe since we know that the root exists
  const root = ReactDOM.createRoot(document.getElementById('root')!)
  root.render(
    <StrictMode>
      <LDProvider>
        <App />
      </LDProvider>
    </StrictMode>
  )
})()
/* eslint-enable @typescript-eslint/no-floating-promises -- '' */
