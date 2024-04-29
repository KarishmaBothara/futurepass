import { JsonRpcSigner } from '@ethersproject/providers'
import { ApiPromise } from '@polkadot/api'
import { SignerOptions } from '@polkadot/api/submittable/types'
import {
  ApiOptions,
  SubmittableExtrinsic,
  SubmittableResultValue,
} from '@polkadot/api/types'
import { GenericSignerPayload } from '@polkadot/types'
import { EventRecord } from '@polkadot/types/interfaces'
import { BN, hexToU8a } from '@polkadot/util'
import { blake2AsHex } from '@polkadot/util-crypto'
import * as L from '@sylo/logger'
import { getApiOptions, getPublicProvider } from '@therootnetwork/api'
import '@therootnetwork/api-types'
import { blake256 } from 'codechain-primitives'
import { Signer } from 'ethers'
import { arrayify } from 'ethers/lib/utils.js'
import * as React from 'react'
import { useXamanLoginAdapter } from '../hooks/loginAdapters/useXamanLoginAdapter'
import { useAuthenticationMethod } from '../hooks/useAuthenticationMethod'
import {
  ILoginAdapter,
  SignMessageResponse,
  SignMessageCallbacks,
} from '../interfaces'
import { createContainer } from '../util/container'
import { useFutureverse } from './Futureverse'

type SignAndSendExtrinsic = {
  extrinsic: SubmittableExtrinsic<'promise'>
  onSignatureSuccess?: () => void
  wagmiOptions?: {
    signerOptions?: Partial<SignerOptions>
    signer?: Signer | JsonRpcSigner
  }
  xamanOptions?: {
    signMessageCallbacks?: SignMessageCallbacks
    message?: string
  }
}

// TODO: Should this be in the SDK?
function filterExtrinsicEvents(
  events: SubmittableResultValue['events'],
  names: `${string}.${string}`[]
): EventRecord[] {
  if (events == null) {
    // This should never happen, just for TS sanity
    throw new Error('Invariant violation: events are null')
  }

  return events.filter(({ event }) => {
    // eslint-disable-next-line @typescript-eslint/prefer-string-starts-ends-with, @typescript-eslint/no-unnecessary-condition -- we're checking if the first character exists
    if (event.section[0] == null) {
      throw new Error('Invariant violation: ')
    }
    const name: `${string}.${string}` = `${
      event.section[0].toUpperCase() + event.section.slice(1)
    }.${event.method}`

    return names.includes(name)
  })
}

export type Signature = `0x${string}`

export type ExtrinsicPayloads = {
  ethPayload: Signature
  trnPayload: GenericSignerPayload
}

export type SubmittedExtrinsicData = {
  extrinsicId: string
  transactionHash: string
}

const SIGNATURE_REGEX = /^0x[a-fA-F0-9]/
function isValidSignature(signature: string): signature is Signature {
  return SIGNATURE_REGEX.test(signature)
}

export type UseTrnApiImplProps = {
  provider?: ApiOptions['provider']
}

function useTrnApiImpl(
  _logger: L.Logger,
  { provider }: UseTrnApiImplProps
): {
  trnApi: ApiPromise | null

  /**
   * Generates two payloads, one for submitting to Root and one for acquiring a signature by signing it with
   * a connected wallet with the given eoa. We handle the eoa internally as there will only be one connected account
   * for now.
   */
  generateExtrinsicPayloads: ({
    method,
    options,
  }: {
    method: SubmittableExtrinsic<'promise'>['method']
    options?: Partial<SignerOptions>
  }) => Promise<ExtrinsicPayloads>

  /**
   * Signs an extrinsic payload as a message with the passed Wagmi signer.
   */
  signWagmiExtrinsicPayloads: ({
    extrinsicPayloads,
    signer,
  }: {
    extrinsicPayloads: ExtrinsicPayloads
    signer: Signer | JsonRpcSigner
  }) => Promise<Signature>

  signXamanExtrinsic: ({
    extrinsic,
    xamanLoginAdapter,
  }: {
    extrinsic: SubmittableExtrinsic<'promise'>
    xamanLoginAdapter: ILoginAdapter
    callbacks?: SignMessageCallbacks
  }) => Promise<SignMessageResponse>

  /**
   * Submits a signed extrinsic.
   */
  sendExtrinsic: ({
    signedExtrinsic,
  }: {
    signedExtrinsic: SubmittableExtrinsic<'promise'>
  }) => Promise<SubmittedExtrinsicData>

  /**
   * Signs and sends given extrinsic to TRN. The construction and handling of payloads to sign is handled internally based on the
   * fvSubType of the session. For ease of use the specific args for each signing option are optional but for Wagmi signing the
   * signer should be defined and for Xaman the onCreated callback should be defined to expose the prepared data.
   */
  signAndSendExtrinsic: ({
    extrinsic,
    wagmiOptions,
    xamanOptions,
    onSignatureSuccess,
  }: SignAndSendExtrinsic) => Promise<SubmittedExtrinsicData>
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

  /**
   * Generates two payloads, one for submitting to Root and one for acquiring a signature by signing it with
   * a connected wallet with the given eoa. We handle the eoa internally as there will only be one connected account
   * for now.
   *
   * Currently, this is only used for Wagmi.
   */
  const generateExtrinsicPayloads = React.useCallback(
    async ({
      method,
      options,
    }: {
      method: SubmittableExtrinsic<'promise'>['method']
      options?: Partial<SignerOptions>
    }): Promise<ExtrinsicPayloads> => {
      if (trnApi == null) {
        throw new Error('TrnApi is undefined')
      }

      if (userSession?.eoa == null) {
        throw new Error('EOA is undefined.')
      }

      const { header, mortalLength, nonce } =
        await trnApi.derive.tx.signingInfo(userSession.eoa)

      const eraOptions = {
        address: userSession.eoa,
        blockHash: header?.hash,
        blockNumber: header?.number,
        era: trnApi.registry.createTypeUnsafe('ExtrinsicEra', [
          {
            current: header?.number,
            period: mortalLength,
          },
        ]),
        genesisHash: trnApi.genesisHash,
        method,
        nonce,
        runtimeVersion: trnApi.runtimeVersion,
        signedExtensions: trnApi.registry.signedExtensions,
        version: trnApi.extrinsicVersion,
        ...options,
      }

      // TODO: can we remove these as casts?
      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- code from Trn team examples, we're assuming it is correct.
      const payload = trnApi.registry.createTypeUnsafe('SignerPayload', [
        eraOptions,
      ]) as unknown as GenericSignerPayload
      const { data } = payload.toRaw()
      const hashed = data.length > (256 + 1) * 2 ? blake2AsHex(data) : data
      const ethPayload = blake2AsHex(hashed)

      return {
        ethPayload,
        trnPayload: payload,
      }
    },
    [trnApi, userSession?.eoa]
  )

  /**
   * Generates the extrinsic using the XRPL pallet.
   */
  const generateXrplExtrinsic = React.useCallback(
    ({
      extrinsic,
      signatureAndMessage,
    }: {
      extrinsic: SubmittableExtrinsic<'promise'>
      signatureAndMessage: SignMessageResponse
    }) => {
      if (trnApi == null) {
        throw new Error('TrnApi is undefined')
      }
      const details = signatureAndMessage.details
      if (details == null) {
        throw new Error('Xaman signature details are undefined')
      }

      return trnApi.tx.xrpl.transact(
        signatureAndMessage.signedMessage,
        signatureAndMessage.signature,
        extrinsic
      )
    },
    [trnApi]
  )

  /**
   * Signs an extrinsic payload as a message with the passed Wagmi signer.
   */
  const signWagmiExtrinsicPayloads = React.useCallback(
    async ({
      extrinsicPayloads,
      signer,
    }: {
      extrinsicPayloads: ExtrinsicPayloads
      signer: Signer | JsonRpcSigner
    }) => {
      const signature = await signer.signMessage(
        arrayify(extrinsicPayloads.ethPayload)
      )

      if (!isValidSignature(signature)) {
        throw new Error('Expected signature to start with "0x"')
      }

      return signature
    },
    []
  )

  /**
   * Signs the extrinsic as per XRPL pallet requirements.
   */
  const signXamanExtrinsic = React.useCallback(
    async ({
      extrinsic,
      xamanLoginAdapter,
      message,
      signMessageCallbacks,
    }: {
      extrinsic: SubmittableExtrinsic<'promise'>
      xamanLoginAdapter: ILoginAdapter
      message?: string
      signMessageCallbacks?: SignMessageCallbacks
    }) => {
      if (trnApi == null) {
        throw new Error('TrnApi is undefined')
      }

      const eoa = userSession?.eoa
      if (eoa == null) {
        throw new Error('EOA is undefined')
      }

      const genesisHash = trnApi.genesisHash.toHex().slice(2)
      const maxBlockNumber = String(+(await trnApi.query.system.number()) + 20)
      const hashedExtrinsicWithoutPrefix = blake256(
        extrinsic.toHex().slice(6)
      ).toString()
      const accountNonce = (
        await trnApi.query.system.account(eoa)
      ).nonce.toString()

      const signature = await xamanLoginAdapter.signMessage({
        connectorId: 'Xaman',
        body: {
          accountNonce,
          genesisHash,
          hashedExtrinsicWithoutPrefix,
          maxBlockNumber,
          instructions: message,
        },
        signMessageCallbacks,
      })

      return signature
    },
    [trnApi, userSession?.eoa]
  )

  /**
   * Submits a signed extrinsic.
   */
  const sendExtrinsic = React.useCallback(
    async ({
      signedExtrinsic,
    }: {
      signedExtrinsic: SubmittableExtrinsic<'promise'>
    }) => {
      return new Promise<{
        extrinsicId: string
        transactionHash: string
      }>((resolve, reject) => {
        let unsubscribe: () => void
        signedExtrinsic
          .send((result) => {
            // TODO: how do we remove this cast?
            const { status, dispatchError, txHash, txIndex, blockNumber } =
              // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- cast needed to access blockNumber
              result as SubmittableResultValue

            if (!status.isFinalized) return

            /*
             * Dispatch error correctly signifies an error with the transaction only for non-FuturePass-proxied calls
             * because they expose errors at the top-level extrinsic
             */
            if (dispatchError != null) {
              if (!dispatchError.isModule) {
                unsubscribe()
                return reject(
                  new Error(
                    `Extrinsic failed, ${JSON.stringify(
                      dispatchError.toJSON()
                    )}`
                  )
                )
              }

              const { section, name, docs } =
                dispatchError.registry.findMetaError(dispatchError.asModule)
              unsubscribe()
              return reject(
                new Error(
                  `Extrinsic sending failed, [${section}.${name}]: ${docs.join(
                    ', '
                  )}`
                )
              )
            }

            /*
             * In FuturePass proxied calls, we need to check each of the events for an error.
             */
            const [proxyExecuted] = filterExtrinsicEvents(result.events, [
              'Proxy.ProxyExecuted',
            ])

            const isFuturePassProxiedCall = proxyExecuted != null
            if (isFuturePassProxiedCall) {
              if (trnApi == null) {
                // This should never happen, here for TS sanity
                throw new Error('Invariant violation: trnApi.current is null')
              }

              // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- this is some obscure polkadot types magic, we have to destructure it as an array
              // @ts-expect-error
              const [module] = proxyExecuted.event.data.toJSON()

              // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- until TRN team provides us with better types there's not much we can do here
              const proxyExecutedModule = module as
                | { err: { module: { error: string; index: number } } }
                | { ok: null }

              if ('err' in proxyExecutedModule) {
                const { section, name, docs } = trnApi.registry.findMetaError({
                  index: new BN(proxyExecutedModule.err.module.index),
                  error: hexToU8a(proxyExecutedModule.err.module.error),
                })

                unsubscribe()
                return reject(
                  new Error(
                    `FuturePass proxied extrinsic sending failed, [${section}.${name}]: ${docs.join(
                      ', '
                    )}`
                  )
                )
              }
            }

            // TODO: Unsure if we should keep listening in this case or if we should reject
            if (blockNumber == null || txIndex == null) {
              return
            }
            unsubscribe()
            /**
             * Construction of extrinsicId. Implementation comes
             * from the Root Network team.
             */
            const blockHash = status.asFinalized.toString()
            const height = blockNumber.toString().padStart(10, '0')
            const index = txIndex.toString().padStart(6, '0')
            const hash = blockHash.slice(2, 7)
            const extrinsicId = `${height}-${index}-${hash}`

            return resolve({
              extrinsicId,
              transactionHash: txHash.toString(),
            })
          })
          .then((unsub) => (unsubscribe = unsub))
          .catch((error) => reject(error))
      })
    },
    [trnApi]
  )

  /**
   * Signs and sends given extrinsic to TRN.
   */
  const signAndSendExtrinsic = React.useCallback(
    async ({
      extrinsic,
      wagmiOptions,
      xamanOptions,
      onSignatureSuccess,
    }: SignAndSendExtrinsic): Promise<SubmittedExtrinsicData> => {
      if (userSession?.eoa == null) {
        throw new Error('EOA is undefined.')
      }
      if (trnApi == null) {
        throw new Error('TrnApi is undefined')
      }

      /**
       * If the user used Xaman to log in, their `authenticationMethod` will be `xaman` and `xamanAdapter` will be initialised properly.
       */
      if (authenticationMethod === 'xaman') {
        const { signMessageCallbacks: callbacks, message } = xamanOptions ?? {}

        const signatureAndMessage = await signXamanExtrinsic({
          extrinsic,
          xamanLoginAdapter: contextXamanLoginAdapter,
          signMessageCallbacks: callbacks,
          message,
        })
        onSignatureSuccess?.()
        const signedXrplExtrinsic = generateXrplExtrinsic({
          extrinsic,
          signatureAndMessage,
        })
        return await sendExtrinsic({ signedExtrinsic: signedXrplExtrinsic })
      }

      const { signer, signerOptions } = wagmiOptions ?? {}

      if (signer == null) {
        throw new Error('signer is required when using Wagmi')
      }

      const extrinsicPayloads = await generateExtrinsicPayloads({
        method: extrinsic.method,
        options: signerOptions,
      })

      const signature = await signWagmiExtrinsicPayloads({
        extrinsicPayloads,
        signer,
      })

      onSignatureSuccess?.()

      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- cast needed in order to convince TS data the correct data is available to submit
      const signedExtrinsic = extrinsic.addSignature(
        userSession.eoa,
        signature,
        extrinsicPayloads.trnPayload.toPayload()
      ) as SubmittableExtrinsic<'promise'>

      return await sendExtrinsic({ signedExtrinsic })
    },
    [
      userSession?.eoa,
      trnApi,
      authenticationMethod,
      signXamanExtrinsic,
      contextXamanLoginAdapter,
      generateXrplExtrinsic,
      sendExtrinsic,
      generateExtrinsicPayloads,
      signWagmiExtrinsicPayloads,
    ]
  )

  return {
    trnApi,
    generateExtrinsicPayloads,
    signWagmiExtrinsicPayloads,
    signXamanExtrinsic,
    sendExtrinsic,
    signAndSendExtrinsic,
  }
}

export const { Provider: TrnApiProvider, useContainer: useTrnApi } =
  createContainer(useTrnApiImpl, {
    componentName: 'TrnApiProvider',
  })
