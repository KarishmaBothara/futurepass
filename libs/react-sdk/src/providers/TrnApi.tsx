import { JsonRpcSigner } from '@ethersproject/providers'
import { ApiPromise } from '@polkadot/api'
import { SignerOptions } from '@polkadot/api/submittable/types'
import {
  SubmittableExtrinsic,
  SubmittableResultValue,
} from '@polkadot/api/types'
import { GenericSignerPayload } from '@polkadot/types'
import { EventRecord } from '@polkadot/types/interfaces'
import { BN, hexToU8a } from '@polkadot/util'
import { blake2AsHex } from '@polkadot/util-crypto'
import * as L from '@sylo/logger'
import { getApiOptions, getPublicProvider } from '@therootnetwork/api'
import { blake256 } from 'codechain-primitives'
import { Signer } from 'ethers'
import { arrayify } from 'ethers/lib/utils.js'
import * as React from 'react'
import { useFutureverseSubType } from '../hooks/useFutureverseSubType'
import { ILoginAdapter, XamanSignMessageResponse } from '../interfaces'
import { createContainer } from '../util/container'
import { useFutureverse } from './Futureverse'
import '@therootnetwork/api-types'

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
    // eslint-disable-next-line @typescript-eslint/prefer-string-starts-ends-with -- we're checking if the first character exists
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

export type ExtrinsicPayload = {
  ethPayload: Signature
  trnPayload: GenericSignerPayload
}

const SIGNATURE_REGEX = /^0x[a-fA-F0-9]/
function isValidSignature(signature: string): signature is Signature {
  return SIGNATURE_REGEX.test(signature)
}

function useTrnApiImpl(_logger: L.Logger): {
  trnApi: ApiPromise | null
  generateExtrinsicPayloads: (
    method: SubmittableExtrinsic<'promise'>['method'],
    options?: Partial<SignerOptions>
  ) => Promise<ExtrinsicPayload>
  signPayload: (
    payload: ExtrinsicPayload,
    signer: Signer | JsonRpcSigner
  ) => Promise<Signature>
  sendExtrinsic: (extrinsic: SubmittableExtrinsic<'promise'>) => Promise<{
    extrinsicId: string
    transactionHash: string
  }>
  signAndSendExtrinsic: (
    payload: ExtrinsicPayload,
    extrinsic: SubmittableExtrinsic<'promise'>,
    signer: Signer | JsonRpcSigner,
    onSignatureSuccess?: () => void
  ) => Promise<{
    extrinsicId: string
    transactionHash: string
  }>
} {
  // const trnApi = React.useRef<ApiPromise | null>(null)

  const isCreatingTrnApi = React.useRef(false)
  const [trnApi, setTrnApiState] = React.useState<ApiPromise | null>(null)

  const { userSession, CONSTANTS, xamanAdapter } = useFutureverse()
  const fvSubType = useFutureverseSubType()

  // const createApiForNetwork = React.useCallback(async () => {
  //   isCreatingTrnApi.current = true
  //   const api = await ApiPromise.create({
  //     provider: new WsProvider(
  //       CONSTANTS.CHAINS.TRN.rpcUrls.default.webSocket?.[0],
  //     ),
  //     // TODO: add full type definition for rpc calls as well if possible
  //     types: {
  //       AccountId: 'EthereumAccountId',
  //       AccountId20: 'EthereumAccountId',
  //       AccountId32: 'EthereumAccountId',
  //       Address: 'AccountId',
  //       CollectionUuid: 'u32',
  //       SerialNumber: 'u32',
  //       TokenId: '(CollectionUuid, SerialNumber)',
  //       LookupSource: 'AccountId',
  //       Lookup0: 'AccountId',
  //       EthereumSignature: {
  //         r: 'H256',
  //         s: 'H256',
  //         v: 'U8',
  //       },
  //       ExtrinsicSignature: 'EthereumSignature',
  //       EthyId: '[u8; 32]',
  //       EthyEventId: 'u64',
  //       EthWalletCall: {
  //         nonce: 'u32',
  //       },
  //     },
  //     noInitWarn: true,
  //   })
  //   setTrnApiState(api)
  //   isCreatingTrnApi.current = false
  // }, [CONSTANTS.CHAINS.TRN.rpcUrls.default.webSocket])

  const createApiForNetwork = React.useCallback(async () => {
    isCreatingTrnApi.current = true
    const api = await ApiPromise.create({
      ...getPublicProvider(CONSTANTS.CHAINS.TRN.testnet ? 'porcini' : 'root'),
      ...getApiOptions(),
    })
    setTrnApiState(api)
    isCreatingTrnApi.current = false
  }, [CONSTANTS.CHAINS.TRN.testnet])

  React.useEffect(() => {
    if (trnApi != null || isCreatingTrnApi.current) return

    void createApiForNetwork()
  }, [createApiForNetwork, trnApi])

  /**
   * Generates two payloads, one for submitting to Root and one for acquiring a signature by signing it with
   * a connected wallet with the given eoa. We handle the eoa internally as there will only be one connected account
   * for now.
   */
  const generateExtrinsicPayloads = React.useCallback(
    async (
      method: SubmittableExtrinsic<'promise'>['method'],
      options?: Partial<SignerOptions>
    ) => {
      if (trnApi == null) {
        throw new Error('TRN ApiPromise was null.')
      }

      if (userSession?.eoa == null) {
        throw new Error('EoA was undefined.')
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
   * Signs an extrinsic payload as a message with the connected account.
   */
  const signPayload = React.useCallback(
    async (payload: ExtrinsicPayload, signer: Signer | JsonRpcSigner) => {
      const signature = await signer.signMessage(arrayify(payload.ethPayload))

      if (!isValidSignature(signature)) {
        throw new Error('Expected signature to start with "0x"')
      }

      return signature
    },
    []
  )

  /**
   * Submits a signed extrinsic.
   */
  const sendExtrinsic = React.useCallback(
    async (signedExtrinsic: SubmittableExtrinsic<'promise'>) => {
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
   * Signs the extrinsic as per XRPL pallet requirements.
   */
  const signXamanPayload = React.useCallback(
    async (
      extrinsic: SubmittableExtrinsic<'promise'>,
      xamanLoginAdapter: ILoginAdapter
    ) => {
      if (trnApi == null) {
        throw new Error('TRN ApiPromise was null.')
      }

      const eoa = userSession?.eoa
      if (eoa == null) {
        throw new Error('EOA was undefined.')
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
        },
      })

      return signature
    },
    [trnApi, userSession?.eoa]
  )

  /**
   * Submit the extrinsic using XRPL pallet.
   */
  const sendXamanExtrinsic = React.useCallback(
    async (
      extrinsic: SubmittableExtrinsic<'promise'>,
      signatureAndMessage: XamanSignMessageResponse
    ) => {
      if (trnApi == null) {
        throw new Error('TRN ApiPromise was null.')
      }
      const details = signatureAndMessage.details
      if (details == null) {
        throw new Error('Xaman signature details were null.')
      }

      return sendExtrinsic(
        trnApi.tx.xrpl.transact(
          signatureAndMessage.signingMessage,
          signatureAndMessage.signature,
          extrinsic
        )
      )
    },
    [sendExtrinsic, trnApi]
  )

  /**
   * Unsure if we can apply this approach to all transactions. Left the signing and sending as separate
   * functions so we can use them if another approach is needed.
   */
  const signAndSendExtrinsic = React.useCallback(
    async (
      payload: ExtrinsicPayload,
      extrinsic: SubmittableExtrinsic<'promise'>,
      signer: Signer | JsonRpcSigner,
      onSignatureSuccess?: () => void
    ) => {
      if (userSession?.eoa == null) {
        throw new Error('EoA was undefined.')
      }
      if (trnApi == null) {
        throw new Error('TRN ApiPromise was null.')
      }

      if (fvSubType === 'xrpl') {
        const signatureAndMessage = await signXamanPayload(
          extrinsic,
          xamanAdapter
        )
        return await sendXamanExtrinsic(extrinsic, signatureAndMessage)
      }

      const signature = await signPayload(payload, signer)
      onSignatureSuccess?.()

      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- cast needed in order to convince TS data the correct data is available to submit
      const signedExtrinsic = extrinsic.addSignature(
        userSession.eoa,
        signature,
        payload.trnPayload.toPayload()
      ) as SubmittableExtrinsic<'promise'>

      return await sendExtrinsic(signedExtrinsic)
    },
    [
      userSession?.eoa,
      trnApi,
      fvSubType,
      signPayload,
      sendExtrinsic,
      signXamanPayload,
      xamanAdapter,
      sendXamanExtrinsic,
    ]
  )

  return {
    trnApi,
    generateExtrinsicPayloads,
    signPayload,
    sendExtrinsic,
    signAndSendExtrinsic,
  }
}

export const { Provider: TrnApiProvider, useContainer: useTrnApi } =
  createContainer(useTrnApiImpl, {
    componentName: 'TrnApiProvider',
  })
