import {
  JsonRpcProvider,
  JsonRpcSigner,
  WebSocketProvider,
} from '@ethersproject/providers';
import * as sdk from '@futureverse/experience-sdk';
import { FutureverseConnector } from '@futureverse/experience-sdk/wagmi';
import { PropsWithChildren, useCallback, useMemo } from 'react';
import * as Wagmi from 'wagmi';
import { WagmiConfig } from 'wagmi';
import { CoinbaseWalletConnector } from 'wagmi/connectors/coinbaseWallet';
import { MetaMaskConnector } from 'wagmi/connectors/metaMask';
import { WalletConnectConnector } from 'wagmi/connectors/walletConnect';
import { alchemyProvider } from 'wagmi/providers/alchemy';
import { jsonRpcProvider } from 'wagmi/providers/jsonRpc';
import {
  ConnectorId,
  CustomizeContext,
  LoginAdapter,
  LoginFn,
  LogoutFn,
  useFutureverse,
  Web3ProviderProps,
} from './context';

export const WagmiWeb3Provider = (props: Web3ProviderProps): JSX.Element => {
  const {
    userSession,
    environment,
    walletConnectProjectId,
    ethereumProviderApiKeys,
  } = props;

  const { CONSTANTS } = useFutureverse();

  const providers: Wagmi.ChainProviderFn<
    Wagmi.Chain,
    JsonRpcProvider,
    WebSocketProvider
  >[] = useMemo(() => {
    if (ethereumProviderApiKeys?.alchemy == null) {
      return [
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
      ];
    }

    // TODO: support various provider api keys been provided, will need to consider preferred priority as well
    // If an API key is available prioritise it over the public rpc url
    return [
      alchemyProvider({
        apiKey: ethereumProviderApiKeys.alchemy,
        priority: 0,
      }),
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
        priority: 1,
      }),
    ];
  }, [ethereumProviderApiKeys]);

  const wagmiClient = useMemo(() => {
    const wagmiConfig = Wagmi.configureChains(
      [
        sdk.CHAINS.ETHEREUM.GOERLI,
        sdk.CHAINS.ETHEREUM.HOMESTEAD,
        sdk.CHAINS.TRN.PORCINI,
        sdk.CHAINS.TRN.MAINNET,
      ],
      providers
    );

    // WalletConnectV2 implements session restrictions based on chain requirements so we have a separate config for it.
    const walletConnectWagmiConfig = Wagmi.configureChains(
      props.requiredChains.reduce<Wagmi.Chain[]>((acc, chain) => {
        if (chain === 'XRPL') return acc;
        return [...acc, CONSTANTS.CHAINS[chain]];
      }, []),
      providers
    );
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
                        ? this.environment.chain
                        : (() => {
                            const chainId =
                              config.chainId ?? this.environment.chain.id;
                            for (const chain of Object.values({
                              ...sdk.CHAINS.ETHEREUM,
                              ...sdk.CHAINS.TRN,
                            })) {
                              if (chain.id === chainId) return chain;
                            }
                            throw new Error(
                              'Chain not supported; id=' + config.chainId
                            );
                          })();
                    return new JsonRpcProvider(
                      chain.rpcUrls.default.http[0] ??
                        sdk.resolveSupportedChainRpcHttpUrl(chain.id)
                    );
                  },
                },
              }),
            ]),
      ],
      // We can leave config provider as the general one as if the user is using WalletConnect the selected chains will be a subset of all chains
      provider: wagmiConfig.provider,
    });
  }, [
    providers,
    props.requiredChains,
    walletConnectProjectId,
    userSession,
    environment,
    CONSTANTS.CHAINS,
  ]);
  return (
    <WagmiConfig client={wagmiClient}>
      <WagmiWeb3ProviderInner>{props.children}</WagmiWeb3ProviderInner>
    </WagmiConfig>
  );
};

const connectorLookup: Record<
  ConnectorId,
  (c: Wagmi.Connector) => c is Wagmi.Connector<unknown, unknown, JsonRpcSigner>
> = {
  // type guard function sigs are not inferred
  // see https://github.com/microsoft/TypeScript/issues/38390
  MetaMask: (c): c is MetaMaskConnector => c instanceof MetaMaskConnector,
  WalletConnect: (c): c is WalletConnectConnector =>
    c instanceof WalletConnectConnector,
  Coinbase: (c): c is CoinbaseWalletConnector =>
    c instanceof CoinbaseWalletConnector,
};

function findConnector(
  client: Wagmi.Client,
  connectorId: ConnectorId
): Wagmi.Connector<unknown, unknown, JsonRpcSigner> | null {
  for (const c of client.connectors ?? []) {
    if (connectorLookup[connectorId](c)) return c;
  }
  return null;
}

function WagmiWeb3ProviderInner(props: PropsWithChildren) {
  const client = Wagmi.useClient();
  const { connectAsync } = Wagmi.useConnect();
  const { disconnectAsync } = Wagmi.useDisconnect();

  const loginAdapter = useMemo(() => {
    const adapter: LoginAdapter = {
      async connect(selectedConnectorId: ConnectorId) {
        if (client == null) throw new Error('Wagmi client not found');
        const connector = findConnector(client, selectedConnectorId);
        if (connector == null) {
          throw new Error(
            `Connector not found; selectedConnectorId=${selectedConnectorId}; have=${client.connectors
              .map((x) => x.id)
              .join(',')}`
          );
        }
        try {
          await connectAsync({ connector });
        } catch (e) {
          if (e instanceof Wagmi.ConnectorAlreadyConnectedError) {
            console.warn('[wagmi] already connected!');
            // ignore!
          } else {
            throw e;
          }
        }
        const signer = await connector.getSigner();
        return signer.getAddress();
      },
      async signMessage(selectedConnectorId: ConnectorId, message: string) {
        let connector: Wagmi.Connector<unknown, unknown, JsonRpcSigner> | null =
          null;
        if (client == null) throw new Error('Wagmi client not found');
        for (const c of client.connectors ?? []) {
          if (
            selectedConnectorId === 'MetaMask' &&
            c instanceof MetaMaskConnector
          ) {
            connector = c;
            break;
          }
          if (
            selectedConnectorId === 'WalletConnect' &&
            c instanceof WalletConnectConnector
          ) {
            connector = c;
            break;
          }
          if (
            selectedConnectorId === 'Coinbase' &&
            c instanceof CoinbaseWalletConnector
          ) {
            connector = c;
            break;
          }
        }
        if (connector == null) {
          throw new Error(
            `Connector not found; selectedConnectorId=${selectedConnectorId}; have=${client.connectors
              .map((x) => x.id)
              .join(',')}`
          );
        }
        const signer = await connector.getSigner();
        return signer.signMessage(message);
      },
    };
    return adapter;
  }, [client, connectAsync]);

  const value = useFutureverse();

  const parentLogoutFn = value.logout;
  const logout: LogoutFn = useCallback(() => {
    parentLogoutFn({
      async onBeforeRedirect() {
        console.info('[wagmi] disconnecting due to logout');
        await disconnectAsync().catch((e) => {
          console.warn('[wagmi] failed to disconnect', e);
        });
      },
    });
  }, [parentLogoutFn, disconnectAsync]);

  const parentLoginFn = value.login;
  const login: LoginFn = useCallback(
    (opts) => {
      parentLoginFn({ ...opts, adapter: loginAdapter });
    },
    [parentLoginFn, loginAdapter]
  );

  return (
    <CustomizeContext login={login} logout={logout}>
      {props.children}
    </CustomizeContext>
  );
}
