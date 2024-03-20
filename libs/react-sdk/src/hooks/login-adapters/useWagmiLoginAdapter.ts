import { JsonRpcSigner } from '@ethersproject/providers'
import { FutureverseConnector } from '@futureverse/experience-sdk/wagmi'
import { Signer } from 'ethers'
import { useMemo } from 'react'
import * as Wagmi from 'wagmi'
import { CoinbaseWalletConnector } from 'wagmi/connectors/coinbaseWallet'
import { MetaMaskConnector } from 'wagmi/connectors/metaMask'
import { WalletConnectConnector } from 'wagmi/connectors/walletConnect'
import { WagmiConnectorId, ILoginAdapter } from '../../interfaces'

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

export function useWagmiLoginAdapter(): {
  wagmiClient: Wagmi.Client | null
  adapter: ILoginAdapter
} {
  const client = Wagmi.useClient()
  const { connectAsync } = Wagmi.useConnect()

  const loginAdapter = useMemo(() => {
    const adapter: ILoginAdapter = {
      connect: async (selectedConnectorId: WagmiConnectorId) => {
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
      signMessage: async (payload) => {
        const { connectorId: selectedConnectorId, body } = payload
        if (selectedConnectorId === 'Xaman') {
          throw new Error(
            'Invalid connectorId passed to WagmiWeb3ProviderInner.signMessage, expected WagmiConnectorId'
          )
        }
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
        const signature = await signer.signMessage(body.message)
        return { signingMessage: body.message, signature, details: null }
      },
      getEthAccount: async (connectorId) => {
        if (client == null) throw new Error('Wagmi client not found')
        if (connectorId === 'Xaman') {
          throw new Error(
            'Invalid connectorId passed to WagmiWeb3ProviderInner.getEthAccount, expected WagmiConnectorId'
          )
        }
        const connector = findConnector(client, connectorId)
        if (connector == null) {
          throw new Error('No connector found')
        }
        const signer = await connector.getSigner()
        const address = await signer.getAddress()
        return { eoa: address, publicKey: null }
      },
    }
    return adapter
  }, [client, connectAsync])

  return { adapter: loginAdapter, wagmiClient: client }
}
