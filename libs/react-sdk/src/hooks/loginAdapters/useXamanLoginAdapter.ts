import { Address, decodedOrThrow } from '@futureverse/experience-sdk'
import { HexString } from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { decode } from 'xrpl-binary-codec-prerelease'
import { Xumm } from 'xumm'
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

export function useXamanLoginAdapter(apiKey: string): {
  xamanClient: Xumm
  adapter: ILoginAdapter
} {
  const xamanClient = React.useMemo(() => new Xumm(apiKey), [apiKey])

  const signPayload = React.useCallback(
    // TODO: can we avoid any here ? xumm does not seems to export the types
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    async (payload: any) => {
      const txHex = await new Promise<string | null>((resolve, reject) => {
        if (xamanClient.payload == null) {
          throw new Error('Xaman client not found')
        }
        void xamanClient.payload.createAndSubscribe(payload, (eventMessage) => {
          if (Object.keys(eventMessage.data).indexOf('opened') > -1) {
            // Update the UI? The payload was opened.
          }
          if (Object.keys(eventMessage.data).indexOf('signed') > -1) {
            // The `signed` property is present, true (signed) / false (rejected)
            const signed = eventMessage.data.signed
            if (!signed) {
              return reject('Transaction was rejected')
            }
            return resolve(eventMessage.payload.response.hex)
          }
        })
      })

      if (txHex == null) {
        throw new Error('hexTx is null')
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

  const adapter = React.useMemo(() => {
    const xamanAdapter: ILoginAdapter = {
      connect: async (_) => {
        try {
          await xamanClient.authorize()

          const rAddress = await xamanClient.user.account

          if (rAddress == null) throw new Error('cannot resolve rAddress') // TODO: when would this be null?

          // At this point, only `rAddress` is available so we return that
          return rAddress
        } catch (e) {
          // TODO: handle this
          console.log('[xaman] failed to connect: ', e)
          throw e
        }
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
        let publicKey = signedTx.decodedTx.SigningPubKey

        if (publicKey.startsWith('ED')) {
          // this is an Ed25519 public key we strip the ED prefix to get the secp256k1 public key
          // https://xrpl.org/docs/concepts/accounts/cryptographic-keys

          // TODO: this is not ideal, and may need to changed when EdDSA would be supported by trn pallet.
          publicKey = publicKey.slice(2)
        }

        const eoa = deriveAddressFromPublicKey(`0x${publicKey}`, 'ethereum')
        return {
          eoa: decodedOrThrow(Address.decode(eoa)),
          publicKey: decodedOrThrow(HexString.decode(`0x${publicKey}`)),
        }
      },
    }
    return xamanAdapter
  }, [signPayload, xamanClient])

  return { xamanClient, adapter }
}
