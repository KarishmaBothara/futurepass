import {
  Address,
  PublicKey,
  decodedOrThrow,
  hush,
} from '@futureverse/experience-sdk'
import * as t from '@sylo/io-ts'
import { HexString } from '@sylo/io-ts'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { decode } from 'xrpl-binary-codec-prerelease'
import { Xumm, UniversalSdkEvent } from 'xumm'
import { XummPkceEvent } from 'xumm-oauth2-pkce'
import {
  PayloadAndSubscription,
  XummJsonTransaction,
  XummPostPayloadBodyBlob,
  XummPostPayloadBodyJson,
} from 'xumm-sdk/dist/src/types'

import {
  ConnectorId,
  ILoginAdapter,
  SignMessageResponse,
  XamanSignInTxResponse,
} from '../../interfaces'
import { deriveAddressFromPublicKey } from '../../util'

const stringToHex = (str: string) =>
  str
    .split('')
    .map((c) => c.charCodeAt(0).toString(16))
    .join('')

const UniversalSdkEventKey = t.union([
  t.literal('logout'),
  t.literal('ready'),
  t.literal('retrieving'),
])
const XummPkceEventKey = t.union([
  t.literal('retrieved'),
  t.literal('error'),
  t.literal('success'),
  t.literal('loggedout'),
])

type XamanEvents = {
  universalSdkEvents?: Partial<UniversalSdkEvent>
  xummPkceEvents?: Partial<XummPkceEvent>
}

type XamanPayload =
  | XummPostPayloadBodyJson
  | XummPostPayloadBodyBlob
  | XummJsonTransaction

export interface IXamanLoginAdapter extends ILoginAdapter {
  logout: () => Promise<void>
  // FIXME: these aren't intended to be permanent, just added for testing and PoC
  getConnectedRAddress: () => Promise<string>
  preparePayload: (
    payload: XamanPayload,
    onRequestOpened?: () => void
  ) => Promise<PayloadAndSubscription>
}

export function useXamanLoginAdapter(
  apiKey: string,
  events?: XamanEvents
): {
  xamanLoginAdapter: IXamanLoginAdapter
} {
  const xamanClient = React.useMemo(() => {
    const xaman = new Xumm(apiKey)

    /**
     * Reference https://docs.xumm.dev/js-ts-sdk/sdk-syntax/xumm.on-event-fn
     *
     * Initializes and configures a Xumm client instance using useMemo hook in React.
     * This setup includes the registration of event listeners based on the provided `events` object.
     * The `events` object may contain two types of event mappings: `universalSdkEvents` and `xummPkceEvents`.
     * Each event mapping is an object where the keys represent event names,
     * and the values are callback functions to be executed when those events occur.
     *
     * If `universalSdkEvents` is provided, it registers its callback functions to the Xumm client.
     * Similarly, `xummPkceEvents` are registered if provided, with an additional check for the 'error' event
     * to ensure error handling is always defined. If no 'error' event handler is defined in `xummPkceEvents`,
     * a default no-op function is registered.
     *
     */
    if (events != null) {
      const { universalSdkEvents, xummPkceEvents } = events

      if (universalSdkEvents) {
        for (const [key, eventFunction] of Object.entries(universalSdkEvents)) {
          const universalSdkEventKey = hush(UniversalSdkEventKey.decode(key))
          if (universalSdkEventKey) {
            xaman.on(universalSdkEventKey, eventFunction)
          }
        }
      }

      let hasErrorHandlingEventDefined = false
      if (xummPkceEvents) {
        for (const [key, eventFunction] of Object.entries(xummPkceEvents)) {
          const xummPkceEventKey = hush(XummPkceEventKey.decode(key))
          if (xummPkceEventKey) {
            if (key === 'error') {
              hasErrorHandlingEventDefined = true
            }

            xaman.on(xummPkceEventKey, eventFunction)
          }
        }
      }

      if (!hasErrorHandlingEventDefined) {
        // we must have error handling event registered
        xaman.on('error', () => null)
      }
    }

    return xaman
  }, [apiKey, events])

  /**
   * TODO: Info we need exposed to experiences so that they can implement siging with Xaman in accordance with the developer docs
   * - Create payload
   * - Allow subscriptions so that we can update UI on payload, opend, signed or rejected.
   * - Expose QR code for scanning if request isn't seen in the wallet.
   *
   * This function was intentionally created separately to signPayload so the current functionality wasn't touched. The goal is to have one signing function.
   */
  const preparePayload = React.useCallback(
    async (
      payload: XamanPayload,
      onRequestOpened?: () => void
    ): Promise<PayloadAndSubscription> => {
      if (xamanClient.payload == null) {
        throw new Error('Xaman client not found')
      }

      const payloadAndSub = await xamanClient.payload.createAndSubscribe(
        payload,
        (eventMessage) => {
          if (Object.keys(eventMessage.data).indexOf('opened') > -1) {
            onRequestOpened?.()
          }

          if (Object.keys(eventMessage.data).indexOf('signed') > -1) {
            // The `signed` property is present, true (signed) / false (rejected)
            const signed = hush(t.boolean.decode(eventMessage.data.signed))

            if (!signed) {
              throw new Error('Transaction was rejected')
            } else {
              const hexEncodedTransaction = eventMessage.payload.response.hex

              // TODO: confirm this approach works for error handling
              if (hexEncodedTransaction == null) {
                throw new Error('Transaction hex data was null after signing.')
              }

              const decodedSignTxResponseR = XamanSignInTxResponse.decode(
                decode(hexEncodedTransaction)
              )

              if (E.isLeft(decodedSignTxResponseR)) {
                throw new Error('Failed to decode transaction')
              }

              return {
                signedMessage: decodedOrThrow(
                  HexString.decode(`0x${hexEncodedTransaction}`)
                ),
                signature: decodedOrThrow(
                  HexString.decode(
                    `0x${decodedSignTxResponseR.right.TxnSignature}`
                  )
                ),
                details: decodedSignTxResponseR.right,
              }
            }
          }
        }
      )

      // TODO: decide if we need to refine the returned data
      return payloadAndSub
    },
    [xamanClient.payload]
  )

  const signPayload = React.useCallback(
    async (payload: XamanPayload) => {
      const txHex = await new Promise<string | null>((resolve, reject) => {
        if (xamanClient.payload == null) {
          throw new Error('Xaman client not found')
        }
        void xamanClient.payload.createAndSubscribe(payload, (eventMessage) => {
          if (Object.keys(eventMessage.data).indexOf('signed') > -1) {
            // The `signed` property is present, true (signed) / false (rejected)
            const signed = hush(t.boolean.decode(eventMessage.data.signed))

            if (!signed) {
              return reject('Transaction was rejected')
            }
            return resolve(eventMessage.payload.response.hex)
          }
        })
      })

      if (txHex == null) {
        throw new Error('txHex is null')
      }
      const decodedTx = decode(txHex)
      const decodedTxE = XamanSignInTxResponse.decode(decodedTx)
      if (E.isLeft(decodedTxE)) {
        throw new Error('Failed to decode transaction')
      }
      return { txHex, decodedTx: decodedTxE.right }
    },
    [xamanClient]
  )

  const xamanLoginAdapter = React.useMemo(() => {
    const xamanAdapter: IXamanLoginAdapter = {
      connect: async (_) => {
        const authorizeResponse = await xamanClient.authorize()

        if (authorizeResponse instanceof Error || authorizeResponse == null) {
          throw new Error(
            authorizeResponse?.message ?? 'Xaman Wallet Failed to authorize'
          )
        }
        const rAddress = await xamanClient.user.account

        if (rAddress == null) throw new Error('cannot resolve rAddress') // TODO: when would this be null?

        return rAddress
      },

      signMessage: async (payload): Promise<SignMessageResponse> => {
        const { connectorId, body } = payload
        if (connectorId !== 'Xaman') {
          throw new Error(
            `Invalid connectorId passed to XamanAdapter.signMessage, expected Xaman`
          )
        }

        const signedTx = await signPayload({
          txjson: {
            TransactionType: 'SignIn',
            Memos: [
              {
                Memo: {
                  MemoType: stringToHex('extrinsic'),
                  MemoData: stringToHex(
                    `${body.genesisHash}:${body.accountNonce}:${body.maxBlockNumber}:0:${body.hashedExtrinsicWithoutPrefix}`
                  ),
                },
              },
            ],
          },
          custom_meta: {
            instruction: body.instructions ?? 'Sign Futurepass extrinsic',
          },
        })

        return {
          signedMessage: decodedOrThrow(
            HexString.decode(`0x${signedTx.txHex}`)
          ),
          signature: decodedOrThrow(
            HexString.decode(`0x${signedTx.decodedTx.TxnSignature}`)
          ),
          details: signedTx.decodedTx,
        }
      },

      getEthAccount: async (connectorId: ConnectorId) => {
        if (connectorId !== 'Xaman') {
          throw new Error(
            `Invalid connectorId passed to XamanAdapter.getEthAccount, expected Xaman`
          )
        }

        const signedTx = await signPayload({
          custom_meta: {
            instruction: 'Sign In',
          },
          txjson: {
            TransactionType: 'SignIn',
          },
        })
        const signingPubKey = signedTx.decodedTx.SigningPubKey

        if (signingPubKey.startsWith('ED')) {
          // this is an Ed25519 public key we strip the ED prefix to get the secp256k1 public key
          // https://xrpl.org/docs/concepts/accounts/cryptographic-keys

          // TODO: this is not ideal, and may need to changed when EdDSA would be supported by trn pallet.
          throw new Error('ED25519 Account is not supported')
        }

        const eoa = deriveAddressFromPublicKey(`0x${signingPubKey}`, 'ethereum')
        return {
          eoa: decodedOrThrow(Address.decode(eoa)),
          publicKey: decodedOrThrow(PublicKey.decode(signingPubKey)),
        }
      },

      logout: async () => {
        if (events != null) {
          const { universalSdkEvents, xummPkceEvents } = events

          if (universalSdkEvents) {
            for (const [key, _] of Object.entries(universalSdkEvents)) {
              const universalSdkEventKey = hush(
                UniversalSdkEventKey.decode(key)
              )
              if (universalSdkEventKey) {
                xamanClient.off(universalSdkEventKey, () => null)
              }
            }
          }

          if (xummPkceEvents) {
            for (const [key, _] of Object.entries(xummPkceEvents)) {
              const xummPkceEventKey = hush(XummPkceEventKey.decode(key))
              if (xummPkceEventKey) {
                // we will unregister the error events later
                if (xummPkceEventKey !== 'error') {
                  xamanClient.off(xummPkceEventKey, () => null)
                }
              }
            }
          }

          // we know there must be an error handling events and we must have it unregistered
          xamanClient.off('error', () => null)
        }

        await xamanClient.logout()
      },
      getConnectedRAddress: async () => {
        const rAddress = await xamanClient.user.account

        if (!rAddress) {
          throw new Error('User account was undefined.')
        }
        return rAddress
      },
      preparePayload,
    }
    return xamanAdapter
  }, [preparePayload, xamanClient, signPayload, events])

  return { xamanLoginAdapter }
}
