import {
  Address,
  PublicKey,
  decodedOrThrow,
  hush,
} from '@futureverse/experience-sdk'
import * as t from '@sylo/io-ts'
import { HexString } from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { decode } from 'xrpl-binary-codec-prerelease'
import { Xumm } from 'xumm'
import {
  XummJsonTransaction,
  XummPostPayloadBodyBlob,
  XummPostPayloadBodyJson,
} from 'xumm-sdk/dist/src/types'

import {
  ConnectorId,
  ILoginAdapter,
  SignMessageResponse,
  SignMessageCallbacks,
  XamanSignInTxResponse,
} from '../../interfaces'
import { deriveAddressFromPublicKey } from '../../util'
import { XummPkceEventKey, UniversalSdkEventKey } from '../useXamanClient'

const stringToHex = (str: string) =>
  str
    .split('')
    .map((c) => c.charCodeAt(0).toString(16))
    .join('')

type XamanSignRequestResponse = {
  transactionHex: string
  signResponseData: XamanSignInTxResponse
}

type XamanPayload =
  | XummPostPayloadBodyJson
  | XummPostPayloadBodyBlob
  | XummJsonTransaction

export interface IXamanLoginAdapter extends ILoginAdapter {
  logout: () => Promise<void>
}

export function useXamanLoginAdapter(
  xamanClient: Xumm,
  eventKeysToUnsub?: {
    universalSdkEventKeys?: UniversalSdkEventKey[]
    xummPkceEventKeys?: XummPkceEventKey[]
  }
): {
  xamanLoginAdapter: IXamanLoginAdapter
} {
  const signPayload = React.useCallback(
    async (
      payload: XamanPayload,
      signMessageCallbacks?: SignMessageCallbacks
    ): Promise<XamanSignRequestResponse> => {
      if (xamanClient.payload == null) {
        throw new Error('Xaman client not found')
      }

      const { onCreated, onOpened } = signMessageCallbacks ?? {}

      const { created, resolved } =
        await xamanClient.payload.createAndSubscribe(
          payload,
          (eventMessage) => {
            if (Object.keys(eventMessage.data).indexOf('opened') > -1) {
              onOpened?.()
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
                  throw new Error(
                    'Transaction hex data was null after signing.'
                  )
                }

                const signRequestResponseValidation =
                  XamanSignInTxResponse.decode(decode(hexEncodedTransaction))

                if (E.isLeft(signRequestResponseValidation)) {
                  throw new Error('Failed to decode transaction')
                }

                const returnData: XamanSignRequestResponse = {
                  transactionHex: hexEncodedTransaction,
                  signResponseData: signRequestResponseValidation.right,
                }

                return returnData
              }
            }
          }
        )

      onCreated?.(created)

      const signatureResponse = await resolved

      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- we validate the return date within createAndSubscribe above
      return signatureResponse as XamanSignRequestResponse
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

        const signedTx = await signPayload(
          {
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
          },
          payload.signMessageCallbacks
        )

        return {
          signedMessage: decodedOrThrow(
            HexString.decode(`0x${signedTx.transactionHex}`)
          ),
          signature: decodedOrThrow(
            HexString.decode(`0x${signedTx.signResponseData.TxnSignature}`)
          ),
          details: signedTx.signResponseData,
        }
      },

      getEthAccount: async (
        connectorId: ConnectorId,
        signMessageCallbacks?: SignMessageCallbacks
      ) => {
        if (connectorId !== 'Xaman') {
          throw new Error(
            `Invalid connectorId passed to XamanAdapter.getEthAccount, expected Xaman`
          )
        }

        const signedTx = await signPayload(
          {
            custom_meta: {
              instruction: 'Sign In',
            },
            txjson: {
              TransactionType: 'SignIn',
            },
          },
          signMessageCallbacks
        )
        const signingPubKey = signedTx.signResponseData.SigningPubKey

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
        if (eventKeysToUnsub != null) {
          /**
           * `xamanClient.off` has a type warning if we have all event keys in one array
           * and try to unsubscribe for each.
           *
           * QUERY: Any reason we can't use `xamanClient.removeAllListeners` instead of removing key by key?
           */
          const { universalSdkEventKeys, xummPkceEventKeys } = eventKeysToUnsub

          if (universalSdkEventKeys?.length) {
            universalSdkEventKeys.forEach((universalSdkEventKey) => {
              xamanClient.off(universalSdkEventKey, () => null)
            })
          }

          if (xummPkceEventKeys?.length) {
            xummPkceEventKeys.forEach((xummPkceEventKey) => {
              xamanClient.off(xummPkceEventKey, () => null)
            })
          }

          // we know there must be an error handling events and we must have it unregistered
          xamanClient.off('error', () => null)
        }

        await xamanClient.logout()
      },
    }
    return xamanAdapter
  }, [xamanClient, signPayload, eventKeysToUnsub])

  return { xamanLoginAdapter }
}
