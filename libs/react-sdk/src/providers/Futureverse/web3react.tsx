import { Web3Provider } from '@ethersproject/providers'
import { unreachable } from '@futureverse/rpc-kit'
import { CoinbaseWallet as Web3React_CoinbaseWallet } from '@web3-react/coinbase-wallet'
import { initializeConnector, Web3ReactProvider } from '@web3-react/core'
import { MetaMask as Web3React_MetaMask } from '@web3-react/metamask'
import { WalletConnect as Web3React_WalletConnectV2 } from '@web3-react/walletconnect-v2'
import { useCallback, useMemo } from 'react'
import {
  CustomizeContext,
  LoginAdapter,
  LoginFn,
  LogoutFn,
  useFutureverse,
  WagmiConnectorId,
  Web3ProviderProps,
} from './context'

export const Web3ReactWeb3Provider = (
  props: Web3ProviderProps
): JSX.Element => {
  const { CONSTANTS } = useFutureverse()
  const metaMask = useMemo(
    () => initializeConnector((actions) => new Web3React_MetaMask({ actions })),
    []
  )
  const coinbase = useMemo(
    () =>
      initializeConnector(
        (actions) =>
          new Web3React_CoinbaseWallet({
            actions,
            options: {
              // todo: what is the default url ?
              url: 'https://root.au.rootnet.live/',
              appName: 'Futureverse',
            },
          })
      ),
    []
  )
  const walletConnect = useMemo(() => {
    const supportedChains = props.requiredChains.map(
      (reqChain) => CONSTANTS.CHAINS[reqChain]
    )

    return initializeConnector(
      (actions) =>
        new Web3React_WalletConnectV2({
          actions,
          options: {
            rpcMap: supportedChains.reduce((prev, current) => {
              return {
                ...prev,
                [current.id]: current.rpcUrls.default.http,
              }
            }, {}),
            projectId: props.walletConnectProjectId,
            chains: supportedChains.map((chain) => chain.id),
            showQrModal: true,
          },
        })
    )
  }, [props.requiredChains, props.walletConnectProjectId, CONSTANTS.CHAINS])
  const connectors = useMemo(
    () => [metaMask, coinbase, walletConnect],
    [metaMask, coinbase, walletConnect]
  )
  const loginAdapter: LoginAdapter = useMemo(
    () =>
      createWeb3ReactLoginAdapter({
        metaMask: metaMask[0],
        coinbase: coinbase[0],
        walletConnect: walletConnect[0],
      }),
    [coinbase, metaMask, walletConnect]
  )

  const value = useFutureverse()
  const parentLogoutFn = value.logout
  const logout: LogoutFn = useCallback(async () => {
    parentLogoutFn({
      async onBeforeRedirect() {
        console.info('[web3react] disconnecting due to logout')
        // TODO what to do here?
      },
    })
  }, [parentLogoutFn])

  const parentLoginFn = value.login
  const login: LoginFn = useCallback(
    (opts) => {
      parentLoginFn({ ...opts, adapter: loginAdapter })
    },
    [parentLoginFn, loginAdapter]
  )

  return (
    <Web3ReactProvider key="futurepass" connectors={connectors}>
      <CustomizeContext login={login} logout={logout}>
        {props.children}
      </CustomizeContext>
    </Web3ReactProvider>
  )
}

function createWeb3ReactLoginAdapter(opts: {
  metaMask: Web3React_MetaMask
  walletConnect: Web3React_WalletConnectV2
  coinbase: Web3React_CoinbaseWallet
}): LoginAdapter {
  return {
    async signMessage(type: WagmiConnectorId, msg) {
      // TODO this code could be DRY-ied up ...
      if (type === 'MetaMask') {
        if (!opts.metaMask.provider) {
          throw new Error('No wallet connected')
        }
        const provider = new Web3Provider(opts.metaMask.provider)
        return provider.getSigner().signMessage(msg)
      }
      if (type === 'WalletConnect') {
        if (!opts.walletConnect.provider) {
          throw new Error('No wallet connected')
        }
        const provider = new Web3Provider(opts.walletConnect.provider)
        return provider.getSigner().signMessage(msg)
      }
      if (type === 'Coinbase') {
        if (!opts.coinbase.provider) {
          throw new Error('No wallet connected')
        }
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/consistent-type-assertions, @typescript-eslint/no-explicit-any -- ''
        const provider = new Web3Provider(opts.coinbase.provider as any)
        return provider.getSigner().signMessage(msg)
      }
      if (type === 'FutureverseConnector') {
        throw new Error('FutureverseConnector not supported for Web3React')
      }
      return unreachable(type)
    },
    async connect(type: WagmiConnectorId) {
      // TODO this code could be DRY-ied up ...
      if (type === 'MetaMask') {
        await opts.metaMask.activate()
        if (opts.metaMask.provider == null) {
          // TODO error handling
          throw new Error('Failed to activate Metamask')
        }
        const provider = new Web3Provider(opts.metaMask.provider)
        return provider.getSigner().getAddress()
      }

      if (type === 'WalletConnect') {
        await opts.walletConnect.activate()
        if (opts.walletConnect.provider == null) {
          // TODO error handling
          throw new Error('Failed to activate WalletConnect')
        }
        const provider = new Web3Provider(opts.walletConnect.provider)
        return provider.getSigner().getAddress()
      }

      if (type === 'Coinbase') {
        await opts.coinbase.activate()
        if (opts.coinbase.provider == null) {
          // TODO error handling
          throw new Error('Failed to activate WalletConnect')
        }

        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/consistent-type-assertions, @typescript-eslint/no-explicit-any -- ''
        const provider = new Web3Provider(opts.coinbase.provider as any)
        return provider.getSigner().getAddress()
      }

      if (type === 'FutureverseConnector') {
        throw new Error('FutureverseConnector not supported for Web3React')
      }

      return unreachable(type)
    },
    async getEOA() {
      throw new Error('Not supported')
    },
  }
}
