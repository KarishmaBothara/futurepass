import { JsonRpcProvider, JsonRpcSigner } from '@ethersproject/providers'
import * as sdk from '@futureverse/experience-sdk'
import { FutureverseConnector } from '@futureverse/experience-sdk/wagmi'
import { Signer } from 'ethers'
import { PropsWithChildren, useCallback, useMemo } from 'react'
import * as Wagmi from 'wagmi'
import { WagmiConfig } from 'wagmi'
import { CoinbaseWalletConnector } from 'wagmi/connectors/coinbaseWallet'
import { MetaMaskConnector } from 'wagmi/connectors/metaMask'
import { WalletConnectConnector } from 'wagmi/connectors/walletConnect'
import { jsonRpcProvider } from 'wagmi/providers/jsonRpc'
import {
  CustomizeContext,
  LoginAdapter,
  LoginFn,
  LogoutFn,
  WagmiConnectorId,
  Web3ProviderProps,
  useFutureverse,
} from './context'

export const WagmiWeb3Provider = (props: Web3ProviderProps): JSX.Element => {
  const { userSession, environment, walletConnectProjectId } = props

  const { CONSTANTS } = useFutureverse()

  const wagmiClient = useMemo(() => {
    const wagmiConfig = Wagmi.configureChains(
      [
        sdk.CHAINS.ETHEREUM.SEPOLIA,
        sdk.CHAINS.ETHEREUM.HOMESTEAD,
        sdk.CHAINS.TRN.PORCINI,
        sdk.CHAINS.TRN.MAINNET,
      ],
      [
        jsonRpcProvider({
          rpc: (chain) => ({
            http:
              chain.rpcUrls.public.http[0] ??
              /**
               * This will throw if it sees an invalid chainId. Should never happen as we define chain.rpcUrls.public.http[0]
               * for each supported chain. If it does something is seriously wrong with the config.
               */
              sdk.resolveSupportedChainRpcHttpUrl(chain.id),
          }),
          priority: 0,
        }),
        // TODO: add these in when we have api keys
        // infuraProvider({ apiKey: '', priority: 1 }),
        // alchemyProvider({
        //   apiKey: '',
        //   priority: 2,
        // }),
      ]
    )

    // WalletConnectV2 implements session restrictions based on chain requirements so we have a separate config for it.
    const walletConnectWagmiConfig = Wagmi.configureChains(
      props.requiredChains.map((chain) => CONSTANTS.CHAINS[chain]),
      [
        jsonRpcProvider({
          rpc: (chain) => ({
            http:
              chain.rpcUrls.public.http[0] ??
              /**
               * This will throw if it sees an invalid chainId. Should never happen as we define chain.rpcUrls.public.http[0]
               * for each supported chain. If it does something is seriously wrong with the config.
               */
              sdk.resolveSupportedChainRpcHttpUrl(chain.id),
          }),
          priority: 0,
        }),
      ]
    )
    return Wagmi.createClient({
      autoConnect: true,
      connectors: [
        new MetaMaskConnector({
          chains: wagmiConfig.chains,
          options: {
            shimDisconnect: true,
            // Allows selecting a different account when reconnecting to MetaMask
            UNSTABLE_shimOnConnectSelectAccount: true,
          },
        }),
        new CoinbaseWalletConnector({
          chains: wagmiConfig.chains,
          options: {
            appName: 'FuturePass', // TODO should experience app control this?
            appLogoUrl: '',
          },
        }),
        new WalletConnectConnector({
          chains: walletConnectWagmiConfig.chains,
          options: {
            projectId: walletConnectProjectId,
          },
        }),
        ...(userSession?.eoa == null || userSession.custodian !== 'fv'
          ? []
          : [
              new FutureverseConnector({
                chains: wagmiConfig.chains,
                options: {
                  user: {
                    // we reconstruct this to have only primitives in
                    // the hook input deps
                    eoa: userSession.eoa,
                    chainId: userSession.chainId,
                    custodian: userSession.custodian,
                  },
                  environment,
                  getProvider(config) {
                    const chain =
                      config?.chainId == null
                        ? environment.chain
                        : (() => {
                            const chainId =
                              config.chainId ?? this.environment.chain.id
                            for (const chain of Object.values({
                              ...sdk.CHAINS.ETHEREUM,
                              ...sdk.CHAINS.TRN,
                            })) {
                              if (chain.id === chainId) return chain
                            }
                            throw new Error(
                              'Chain not supported; id=' + config.chainId
                            )
                          })()
                    return new JsonRpcProvider(
                      sdk.resolveSupportedChainRpcHttpUrl(chain.id) ??
                        chain.rpcUrls.default.http[0]
                    )
                  },
                },
              }),
            ]),
      ],
      // We can leave config provider as the general one as if the user is using WalletConnect the selected chains will be a subset of all chains
      provider: wagmiConfig.provider,
    })
  }, [
    props.requiredChains,
    walletConnectProjectId,
    userSession?.eoa,
    userSession?.custodian,
    userSession?.chainId,
    environment,
    CONSTANTS.CHAINS,
  ])
  return (
    <WagmiConfig client={wagmiClient}>
      <WagmiWeb3ProviderInner>{props.children}</WagmiWeb3ProviderInner>
    </WagmiConfig>
  )
}

type InternalWagmiConnector = Wagmi.Connector<
  unknown,
  unknown,
  JsonRpcSigner | Signer
>

const connectorLookup: Record<
  WagmiConnectorId,
  (c: Wagmi.Connector) => c is InternalWagmiConnector
> = {
  // type guard function sigs are not inferred
  // see https://github.com/microsoft/TypeScript/issues/38390
  MetaMask: (c): c is MetaMaskConnector => c instanceof MetaMaskConnector,
  WalletConnect: (c): c is WalletConnectConnector =>
    c instanceof WalletConnectConnector,
  Coinbase: (c): c is CoinbaseWalletConnector =>
    c instanceof CoinbaseWalletConnector,
  FutureverseConnector: (c): c is FutureverseConnector =>
    c instanceof FutureverseConnector,
}

function findConnector(
  client: Wagmi.Client,
  connectorId: WagmiConnectorId
): InternalWagmiConnector | null {
  for (const c of client.connectors) {
    if (connectorLookup[connectorId](c)) return c
  }
  return null
}

function WagmiWeb3ProviderInner(props: PropsWithChildren) {
  const client = Wagmi.useClient()
  const { connectAsync } = Wagmi.useConnect()
  const { disconnectAsync } = Wagmi.useDisconnect()

  const loginAdapter = useMemo(() => {
    const adapter: LoginAdapter = {
      async connect(selectedConnectorId: WagmiConnectorId) {
        if (client == null) throw new Error('Wagmi client not found')
        const connector = findConnector(client, selectedConnectorId)
        if (connector == null) {
          throw new Error(
            `Connector not found; selectedConnectorId=${selectedConnectorId}; have=${client.connectors
              .map((x) => x.id)
              .join(',')}`
          )
        }
        try {
          await connectAsync({ connector })
        } catch (e) {
          if (e instanceof Wagmi.ConnectorAlreadyConnectedError) {
            console.warn('[wagmi] already connected!')
            // ignore!
          } else {
            throw e
          }
        }
        const signer = await connector.getSigner()
        return signer.getAddress()
      },
      async signMessage(
        selectedConnectorId: WagmiConnectorId,
        message: string
      ) {
        let connector: InternalWagmiConnector | null = null
        if (client == null) throw new Error('Wagmi client not found')
        for (const c of client.connectors ?? []) {
          if (
            selectedConnectorId === 'MetaMask' &&
            c instanceof MetaMaskConnector
          ) {
            connector = c
            break
          }
          if (
            selectedConnectorId === 'WalletConnect' &&
            c instanceof WalletConnectConnector
          ) {
            connector = c
            break
          }
          if (
            selectedConnectorId === 'Coinbase' &&
            c instanceof CoinbaseWalletConnector
          ) {
            connector = c
            break
          }
          if (
            selectedConnectorId === 'FutureverseConnector' &&
            c instanceof FutureverseConnector
          ) {
            connector = c
            break
          }
        }
        if (connector == null) {
          throw new Error(
            `Connector not found; selectedConnectorId=${selectedConnectorId}; have=${client.connectors
              .map((x) => x.id)
              .join(',')}`
          )
        }
        const signer = await connector.getSigner()
        return signer.signMessage(message)
      },
      async getEOA() {
        const signer = await client?.connector?.getSigner()
        const address = await signer?.getAddress()
        return address
      },
    }
    return adapter
  }, [client, connectAsync])

  const value = useFutureverse()

  const parentLogoutFn = value.logout
  const logout: LogoutFn = useCallback(async () => {
    await parentLogoutFn({
      async onBeforeRedirect() {
        console.info('[wagmi] disconnecting due to logout')
        await disconnectAsync().catch((e) => {
          console.warn('[wagmi] failed to disconnect', e)
        })
      },
    })
  }, [parentLogoutFn, disconnectAsync])

  const parentLoginFn = value.login
  const login: LoginFn = useCallback(
    (opts) => {
      parentLoginFn({ ...opts, adapter: loginAdapter })
    },
    [parentLoginFn, loginAdapter]
  )

  return (
    <CustomizeContext login={login} logout={logout}>
      {props.children}
    </CustomizeContext>
  )
}
