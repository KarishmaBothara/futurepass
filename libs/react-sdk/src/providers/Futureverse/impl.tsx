import { ApolloClient, InMemoryCache } from '@apollo/client'
import { InMemoryCacheConfig } from '@apollo/client/cache/inmemory/types'
import {
  FutureverseThemeProvider,
  NoMetamaskInstalledModal,
} from '@futureverse/component-library'
import * as sdk from '@futureverse/experience-sdk'
import { Dialog } from '@mui/material'
import * as React from 'react'
import { generateNonce, SiweMessage } from 'siwe'
import ConnectWalletModal from '../../component/ConnectWalletModal/ConnectWalletModal'
import { useXamanLoginAdapter } from '../../hooks/loginAdapters/useXamanLoginAdapter'
import { useXamanClient } from '../../hooks/useXamanClient'
import {
  ConnectorId,
  ILoginAdapter,
  SignMessageCallbacks,
  UserSession,
} from '../../interfaces'

import {
  context,
  LoginFn,
  LoginModal,
  LogoutFn,
  ProviderApiKeys,
  RequiredChains,
  Web3ProviderProps,
} from './context'
import { FutureverseAuthClient, UserState } from './FutureverseAuthClient'

export type LoginMethod =
  | {
      type: 'eoa'
      address: string
      connector: ConnectorId
    }
  | { type: 'silent'; targetEOA: string | null }
  | { type: 'email' }
  | { type: 'social'; targetSSO: 'google' | 'facebook' }
  | { type: 'xaman'; publicKey?: string; eoa?: string }

type ProviderProps = React.PropsWithChildren<{
  stage: 'development' | 'production'
  authClient: FutureverseAuthClient
  // Some experiences don't need connected wallets to be able to support TRN yet
  // so we leave it up to the experience to define the chains they need.
  requiredChains?: RequiredChains

  // Each experience will need to provide and manage their own project id. We could consider making this
  // optional and exclude WalletConnect as a connection option if it's undefined.
  walletConnectProjectId: string
  ethereumProviderApiKeys?: ProviderApiKeys
  Web3Provider?: 'web3react' | 'wagmi' | React.ComponentType<Web3ProviderProps>
  graphqlConfig?: {
    uri?: string
    cacheConfig?: InMemoryCacheConfig
  }

  // It is used to determine if enabling the custodial login
  isCustodialLoginEnabled?: boolean
}>

export const FutureverseProvider = (props: ProviderProps) => {
  const {
    stage,
    authClient,
    graphqlConfig,
    requiredChains,
    walletConnectProjectId,
    ethereumProviderApiKeys,
    isCustodialLoginEnabled,
  } = props
  const [loginModal, setLoginModal] = React.useState<LoginModal | null>(null)
  const [userSession, setUserSession] = React.useState<UserSession | null>(null)
  const [customClientState, setCustomClientState] =
    React.useState<unknown>(null)

  //pass the error to user
  const [error, setError] = React.useState<Error | null>(null)

  //TODO: we can expose those event handlers to user as well
  const xamanErrorHandler = React.useCallback(
    (err: Error) => {
      setError(err)
    },
    [setError]
  )

  const { xamanClient } = useXamanClient('process.env.Xaman_Api_Key', {
    xummPkceEvents: {
      error: xamanErrorHandler,
    },
  })

  const { xamanLoginAdapter } = useXamanLoginAdapter(xamanClient, {
    xummPkceEventKeys: ['error'],
  })

  const CONSTANTS = sdk.getConstantsForStage(stage)

  const apolloClient = React.useMemo(() => {
    return new ApolloClient({
      uri: graphqlConfig?.uri ?? CONSTANTS.ENDPOINTS.ASSET_INDEXER_GRAPHQL_URL,
      cache: new InMemoryCache(graphqlConfig?.cacheConfig),
    })
  }, [
    CONSTANTS.ENDPOINTS.ASSET_INDEXER_GRAPHQL_URL,
    graphqlConfig?.cacheConfig,
    graphqlConfig?.uri,
  ])

  React.useEffect(() => {
    const userStateChange = (
      _: UserState,
      userSessionArg: UserSession | null
    ) => {
      setUserSession(userSessionArg)
    }
    authClient.addUserStateListener(userStateChange)
    return () => {
      authClient.removeUserStateListener(userStateChange)
    }
  }, [authClient])

  const logout: LogoutFn = React.useCallback(
    async (opts?: { onBeforeRedirect?: () => Promise<void> }) => {
      await xamanLoginAdapter.logout()
      await authClient.logout(opts)
    },
    [authClient, xamanLoginAdapter]
  )

  const loginImpl = React.useCallback(
    async (
      adapter: ILoginAdapter,
      method: LoginMethod,
      customClientState?: unknown
    ) => {
      const nonce = generateNonce()

      let login_hint: string | undefined
      if (method.type === 'eoa' && method.connector !== 'Xaman') {
        const msg = new SiweMessage({
          version: '1',
          nonce: generateNonce(),
          issuedAt: new Date().toISOString(),
          address: method.address,
          uri: authClient.environment.idpURL,
          domain: typeof window === 'undefined' ? '' : window.location.host,
          chainId: authClient.environment.chain.id,
        })

        const signatureResponse = await adapter.signMessage({
          connectorId: method.connector,
          body: {
            message: msg.toMessage(),
          },
        })

        // capture all params the server needs to reconstruct this SIWE message.
        const params = new URLSearchParams({
          nonce: msg.nonce,
          address: msg.address,
          issuedAt: msg.issuedAt,
          domain: msg.domain, // TODO this should be inferred by client id instead (shortcut!)
          signature: signatureResponse.signature,
        })

        login_hint = 'eoa:' + params.toString()
      }

      if (method.type === 'email') {
        login_hint = 'email:'
      }

      if (method.type === 'social') {
        login_hint = `social:${method.targetSSO}`
      }

      if (method.type === 'xaman') {
        login_hint = `xrpl:${method.publicKey}:eoa:${method.eoa}`
      }

      await authClient.login({
        prompt:
          method.type === 'silent'
            ? 'none'
            : method.type === 'eoa' || method.type === 'xaman'
            ? 'login' // REQUIRED for login_hint to work
            : '',
        nonce,
        login_hint:
          method.type === 'silent' ? method.targetEOA ?? '' : login_hint ?? '',
        scope: 'openid',
        state: customClientState,
      })
    },
    [authClient]
  )

  const login: LoginFn = React.useCallback(
    async (opts) => {
      const adapter = opts?.adapter
      if (adapter == null) {
        throw new Error('login adapter is required')
      }

      setCustomClientState(opts?.customClientState)

      const loginMethod = opts?.loginMethod

      if (loginMethod?.type === 'silent') {
        await loginImpl(
          adapter,
          {
            type: 'silent',
            targetEOA: loginMethod.targetEOA,
          },
          opts?.customClientState
        )
        return
      }

      if (loginMethod?.type === 'email') {
        await loginImpl(adapter, { type: 'email' }, opts?.customClientState)
        return
      }

      if (loginMethod?.type === 'social') {
        await loginImpl(
          adapter,
          {
            type: 'social',
            targetSSO: loginMethod.targetSSO,
          },
          opts?.customClientState
        )
        return
      }

      setLoginModal({
        adapter,
        connect: async (
          connectorId,
          signMessageCallbacks?: SignMessageCallbacks
        ) => {
          if (connectorId === 'Xaman') {
            await xamanLoginAdapter.connect(connectorId)
            const { eoa, publicKey } = await xamanLoginAdapter.getEthAccount(
              connectorId,
              signMessageCallbacks
            )

            if (publicKey == null) throw new Error('publicKey is null')
            await loginImpl(
              adapter,
              {
                type: 'xaman',
                publicKey,
                eoa,
              },
              opts?.customClientState
            )
          } else {
            const address = await adapter.connect(connectorId)
            await loginImpl(
              adapter,
              {
                type: 'eoa',
                address,
                connector: connectorId,
              },
              opts?.customClientState
            )
          }
        },
      })
    },
    [loginImpl, xamanLoginAdapter]
  )

  const [isNoMetamaskInstalledModalOpen, setIsNoMetamaskInstalledModalOpen] =
    React.useState(false)

  const [Web3Provider, setWeb3Provider] =
    React.useState<React.ComponentType<Web3ProviderProps> | null>(null)

  React.useEffect(() => {
    if (
      props.Web3Provider === 'wagmi' ||
      props.Web3Provider == null /* default */
    ) {
      void import('./wagmi').then((x) => {
        setWeb3Provider(() => x.WagmiWeb3Provider)
      })
      return
    }

    if (props.Web3Provider === 'web3react') {
      void import('./web3react').then((x) => {
        setWeb3Provider(() => x.Web3ReactWeb3Provider)
      })
      return
    }

    const provider = props.Web3Provider ?? NoWeb3Provider
    setWeb3Provider(() => provider)
  }, [props.Web3Provider])

  React.useEffect(() => {
    if (Web3Provider == null) return
    void authClient.loadUser()
  }, [Web3Provider, authClient])

  return (
    <context.Provider
      value={{
        userSession,
        logout,
        login,
        loginModal,
        apolloClient,
        authClient,
        CONSTANTS,
        xamanClient,
        error,
      }}
    >
      <FutureverseThemeProvider>
        <Dialog
          open={loginModal != null && !isNoMetamaskInstalledModalOpen}
          slotProps={{
            root: {
              style: {
                /**
                 * We set this to one less than default WalletConnect Web3Modal zIndex so that the
                 * qrCode isn't hidden by the "Waiting to connect..." UI.
                 * See https://github.com/WalletConnect/web3modal/blob/c1fa14b4e1425695a6cafb98185fa162574b6e56/packages/ui/src/utils/ThemeUtil.ts#LL35C27-L35C27
                 */
                background: 'black',
                zIndex: 88,
              },
            },
          }}
        >
          <ConnectWalletModal
            isCustodialLoginEnabled={!!isCustodialLoginEnabled}
            handleConnect={async (connectorId, signMessageCallbacks) => {
              await loginModal?.connect(connectorId, signMessageCallbacks)
            }}
            handleNoMetamaskInstalled={() =>
              setIsNoMetamaskInstalledModalOpen(true)
            }
            handleLogin={login}
            customClientState={customClientState}
          />
        </Dialog>
        <Dialog open={isNoMetamaskInstalledModalOpen}>
          <NoMetamaskInstalledModal
            handleGoBack={() => setIsNoMetamaskInstalledModalOpen(false)}
          />
        </Dialog>
      </FutureverseThemeProvider>

      {/* wait for it to load */}
      {Web3Provider == null ? null : (
        <Web3Provider
          userSession={userSession}
          environment={authClient.environment}
          requiredChains={
            requiredChains == null || requiredChains.length === 0
              ? ['ETHEREUM']
              : requiredChains
          }
          walletConnectProjectId={walletConnectProjectId}
          ethereumProviderApiKeys={ethereumProviderApiKeys}
        >
          {props.children}
        </Web3Provider>
      )}
    </context.Provider>
  )
}

const NoWeb3Provider: React.FC<Web3ProviderProps> = (props) => {
  return <div>{props.children}</div>
}
