// App.js

import { FutureverseThemeProvider } from '@futureverse/component-library'
import * as sdk from '@futureverse/experience-sdk'
import { LoggerProvider } from '@futureverse/stateboss'
import * as L from '@sylo/logger'
// import { initialize } from 'launchdarkly-react-client-sdk'
import * as React from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import {
  configureChains,
  createClient,
  mainnet,
  sepolia,
  WagmiConfig,
} from 'wagmi'

import { CoinbaseWalletConnector } from 'wagmi/connectors/coinbaseWallet'
import { MetaMaskConnector } from 'wagmi/connectors/metaMask'
import { WalletConnectConnector } from 'wagmi/connectors/walletConnect'
import { jsonRpcProvider } from 'wagmi/providers/jsonRpc'

// import { getLaunchdarklyHash } from '../common'
import { Layout } from '../components'
import { environment } from '../environments/environment'
import Index from '../pages'

import FVLogin from '../pages/fvlogin'
import TwoFactorAuthSms from '../pages/login/auth/sms'
import Custodial from '../pages/login/custodial'
import Terms from '../pages/login/terms'
import ManageClients from '../pages/manageclients'
import Signout from '../pages/signout'
import { globalStyles } from '../styles'

const hcaptchaSiteKey = environment.NX_PUBLIC_HCAPTCHA_SITE_KEY
const walletConnectProjectId = environment.NX_PUBLIC_WALLET_CONNECT_PROJECT_ID
const enableCustodialSupport = environment.NX_PUBLIC_ENABLE_CUSTODIAL_SUPPORT

// TODO: is this still used? Do we need to refine the chains here? If so how?
const { chains, provider, webSocketProvider } = configureChains(
  [sdk.CHAINS.TRN.PORCINI, sdk.CHAINS.TRN.MAINNET, sepolia, mainnet],
  [
    jsonRpcProvider({
      rpc: (chain) => {
        const http = chain.rpcUrls.default.http[0]
        return { http }
      },
    }),
  ]
)

const client = createClient({
  // TODO which connectors will we support?
  // TODO remember which connector we used during login and auto-connect to it
  autoConnect: true,
  connectors: [
    new MetaMaskConnector({ chains }),
    new WalletConnectConnector({
      chains,
      options: {
        projectId: walletConnectProjectId,
      },
    }),
    new CoinbaseWalletConnector({ chains, options: { appName: 'FVpass' } }),
  ],
  provider,
  webSocketProvider,
})

function App() {
  globalStyles()

  const router = createBrowserRouter([
    {
      path: '/',
      element: <Index />,
    },
    {
      path: '/fvlogin',
      element: <FVLogin />,
    },
    {
      path: '/login/social',
      element: <Custodial enableCustodialSupport={enableCustodialSupport} />,
    },
    {
      path: '/login/email',
      element: <Custodial enableCustodialSupport={enableCustodialSupport} />,
    },
    {
      path: '/login/terms',
      element: <Terms sitekey={hcaptchaSiteKey} />,
    },
    {
      path: '/login/auth/sms',
      element: <TwoFactorAuthSms />,
    },
    {
      path: '/signout',
      element: <Signout />,
    },
    {
      path: '/manageclients',
      element: <ManageClients />,
    },
  ])

  // React.useEffect(() => {
  //   initialize(
  //     '6542d4625128a7121b989172',
  //     {
  //       kind: 'User',
  //       key: 'identity-provider-frontend',
  //       anonymous: true,
  //     },
  //     {
  //       hash: getLaunchdarklyHash(),
  //     }
  //   )
  //   // identification of new contexts
  //   // client.identify(newContext, hash, function () {
  //   //   console.log("New context's flags available")
  //   // })
  // }, [])

  return (
    <>
      <head>
        <title>FuturePass</title>
        <link rel="icon" href="/image/favicon-96x96.png" />
      </head>
      <main className="app">
        <LoggerProvider logger={L.consoleLogger}>
          <FutureverseThemeProvider>
            <WagmiConfig client={client}>
              <Layout>
                <RouterProvider router={router} />
              </Layout>
            </WagmiConfig>
          </FutureverseThemeProvider>
        </LoggerProvider>
      </main>
    </>
  )
}

export default App
