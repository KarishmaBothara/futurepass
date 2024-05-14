import { JsonRpcSigner } from '@ethersproject/providers'
import { hush } from '@futureverse/experience-sdk'
import { ApiPromise } from '@polkadot/api'
import {
  ApiOptions,
  SignerOptions,
  SubmittableExtrinsic,
} from '@polkadot/api/types'
import { BN, hexToU8a } from '@polkadot/util'
import * as t from '@sylo/io-ts'
import * as L from '@sylo/logger'
import { getApiOptions, getPublicProvider } from '@therootnetwork/api'
import '@therootnetwork/api-types'
import {
  EstimateAction,
  ExtrinsicEvent,
  SignDispatcher,
  XRP_ASSET_ID,
  createDispatcher,
  ethereumWalletSigner,
  feeProxyWrapper,
  filterExtrinsicEvents,
  futurepassWrapper,
  xrplWalletSigner,
} from '@therootnetwork/extrinsic'
import { Signer } from 'ethers'
import * as React from 'react'
import { useXamanLoginAdapter } from '../hooks/loginAdapters/useXamanLoginAdapter'
import { useAuthenticationMethod } from '../hooks/useAuthenticationMethod'
import { HexString, SignMessageCallbacks } from '../interfaces'
import { createContainer } from '../util/container'
import { useFutureverse } from './Futureverse'

export type CreateDispatcher = {
  feeAssetId?: number
  wrapWithFuturepass?: boolean
  onSignatureSuccess?: () => void
  wagmiOptions?: {
    signerOptions?: Partial<SignerOptions>
    signer?: Signer | JsonRpcSigner
  }
  xamanOptions?: {
    instruction?: string
    signMessageCallbacks?: SignMessageCallbacks
  }
}

export type SubmittedExtrinsicData = {
  extrinsicId: string
  transactionHash: string
}

export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; value: E }

export type TrnDispatcher = {
  signAndSend: (
    extrinsic: SubmittableExtrinsic<'promise'>
  ) => Promise<Result<SubmittedExtrinsicData, Error>>
  estimate: EstimateAction
}

export const ProxyOkResult = t.type({
  ok: t.nullType,
})
export const ProxyErrResult = t.type({
  err: t.type({
    module: t.type({
      error: t.string,
      index: t.number,
    }),
  }),
})
export const ProxyResult = t.union([ProxyOkResult, ProxyErrResult])
export type ProxyResult = t.TypeOf<typeof ProxyResult>

export type UseTrnApiImplProps = {
  provider?: ApiOptions['provider']
}

function useTrnApiImpl(
  _logger: L.Logger,
  { provider }: UseTrnApiImplProps
): {
  trnApi: ApiPromise | null

  createTrnDispatcher: (options: CreateDispatcher) => TrnDispatcher
} {
  const isCreatingTrnApi = React.useRef(false)
  const [trnApi, setTrnApiState] = React.useState<ApiPromise | null>(null)

  const {
    userSession,
    CONSTANTS,
    /**
     * TODO: consider creating a wrapping context to expose the xamanClient or expose it from useFutureverse so that developers can
     * utilise it if needed.
     */
    xamanClient,
  } = useFutureverse()
  const authenticationMethod = useAuthenticationMethod()
  const { xamanLoginAdapter: contextXamanLoginAdapter } =
    useXamanLoginAdapter(xamanClient)

  const createApiForNetwork = React.useCallback(async () => {
    isCreatingTrnApi.current = true
    const api = await ApiPromise.create({
      ...getApiOptions(),
      provider:
        provider ??
        getPublicProvider(
          CONSTANTS.CHAINS.TRN.testnet ? 'porcini' : 'root',
          true,
          false
        ).provider,
    })
    setTrnApiState(api)
    isCreatingTrnApi.current = false
  }, [provider, CONSTANTS.CHAINS.TRN.testnet])

  React.useEffect(() => {
    if (trnApi != null || isCreatingTrnApi.current) return

    void createApiForNetwork()
  }, [createApiForNetwork, trnApi])

  const createTrnDispatcher = React.useCallback(
    ({
      wagmiOptions,
      xamanOptions,
      onSignatureSuccess,
      feeAssetId = XRP_ASSET_ID,
      wrapWithFuturepass = false,
    }: CreateDispatcher) => {
      if (trnApi == null || userSession?.eoa == null) {
        throw new Error(`${trnApi == null ? 'API' : 'User session'} not ready`)
      }

      const create = createDispatcher.bind(null, trnApi, userSession.eoa, [
        ...(wrapWithFuturepass ? [futurepassWrapper()] : []),
        ...(feeAssetId !== XRP_ASSET_ID ? [feeProxyWrapper(feeAssetId)] : []),
      ])

      let dispatcher: SignDispatcher | undefined

      if (authenticationMethod === 'xaman') {
        dispatcher = create(
          xrplWalletSigner(async (Memos) => {
            const { transactionHex, signResponseData } =
              await contextXamanLoginAdapter.signPayload(
                {
                  txjson: {
                    Memos,
                    TransactionType: 'SignIn',
                  },
                  custom_meta: {
                    instruction: xamanOptions?.instruction ?? 'Sign extrinsic',
                  },
                },
                xamanOptions?.signMessageCallbacks
              )

            onSignatureSuccess?.()

            return {
              signature: signResponseData.TxnSignature,
              message: transactionHex,
            }
          })
        )
      }

      if (authenticationMethod === 'wagmi') {
        if (wagmiOptions?.signer == null) {
          throw new Error('Wagmi signer not provided')
        }

        const signer = wagmiOptions.signer

        dispatcher = create(
          ethereumWalletSigner(async (message) => {
            const signature = await signer.signMessage(message)
            if (!HexString.is(signature)) {
              throw new Error('Expected signature to start with 0x')
            }
            onSignatureSuccess?.()

            return signature
          }, wagmiOptions.signerOptions)
        )
      }

      if (dispatcher == null) {
        throw new Error('Unsupported authentication method')
      }

      const signAndSend = dispatcher.signAndSend

      return {
        estimate: dispatcher.estimate,
        signAndSend: async (extrinsic: SubmittableExtrinsic<'promise'>) => {
          const result = await signAndSend(extrinsic)
          if (!result.ok) return result

          /*
           * In FuturePass or XRPL proxied calls, we need to check each of the events for an error.
           */
          const proxyEvents = filterExtrinsicEvents(result.value.events, [
            'proxy.ProxyExecuted',
            'xrpl.XRPLExtrinsicExecuted',
          ]).filter((event): event is ExtrinsicEvent => !!event)

          proxyEvents.forEach((event) => {
            const proxyType = event.name.startsWith('xrpl')
              ? 'XRPL'
              : 'FuturePass'

            const proxyResult = hush(ProxyResult.decode(event.data.result))

            if (ProxyErrResult.is(proxyResult)) {
              const { section, name, docs } = trnApi.registry.findMetaError({
                index: new BN(proxyResult.err.module.index),
                error: hexToU8a(proxyResult.err.module.error),
              })

              return {
                ok: false,
                value: new Error(
                  `${proxyType} proxied extrinsic sending failed, [${section}.${name}]: ${docs.join(
                    ', '
                  )}`
                ),
              }
            }
          })

          return {
            ok: true as const,
            value: {
              extrinsicId: result.value.id,
              transactionHash: result.value.result.txHash.toString(),
            },
          }
        },
      }
    },
    [trnApi, userSession, authenticationMethod, contextXamanLoginAdapter]
  )

  return {
    trnApi,
    createTrnDispatcher,
  }
}

export const { Provider: TrnApiProvider, useContainer: useTrnApi } =
  createContainer(useTrnApiImpl, {
    componentName: 'TrnApiProvider',
  })
