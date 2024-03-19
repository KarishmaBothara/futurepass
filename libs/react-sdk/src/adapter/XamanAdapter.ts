import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import { decode } from 'xrpl-binary-codec-prerelease'
import { Xumm } from 'xumm'
import { deriveAddressFromPublicKey } from '../util'
import { ApiPromise } from '@polkadot/api'

const SignInTxResponse = t.type({
  AccountTxnID: t.string,
  SigningPubKey: t.string,
  TxnSignature: t.string,
  Account: t.string,
})

type SignInTxResponse = t.TypeOf<typeof SignInTxResponse>

const stringToHex = (str: string) =>
  str
    .split('')
    .map((c) => c.charCodeAt(0).toString(16))
    .join('')

type SignMessageParams = {
  instructions?: string
  genesisHash: string
  accountNonce: string
  maxBlockNumber: string
  hashedExtrinsicWithoutPrefix: string
}

export class XamanAdapter {
  private xamanClient: Xumm
  constructor(apiKey: string) {
    this.xamanClient = new Xumm(apiKey)
  }

  // TODO: can we avoid any here ? xumm does not seems to export the types
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async _signPayload(payload: any) {
    const txHex = await new Promise<string | null>((resolve, reject) => {
      if (this.xamanClient.payload == null) {
        throw new Error('Xaman client not found')
      }
      void this.xamanClient.payload.createAndSubscribe(
        payload,
        (eventMessage) => {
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
        }
      )
    })

    if (txHex == null) {
      throw new Error('hexTx is null')
    }
    const decodedTx = decode(txHex)
    const decodedTxE = SignInTxResponse.decode(decodedTx)
    if (E.isLeft(decodedTxE)) {
      throw new Error('Failed to decode transaction')
    }
    return { txHex, decodedTx: decodedTxE.right }
  }

  async logout() {
    await this.xamanClient.logout()
  }

  async getUserAccount() {
    const account = await this.xamanClient.user.account
    return account
  }

  async connect() {
    try {
      await this.xamanClient.authorize()

      const rAddress = await this.xamanClient.user.account

      if (rAddress == null) throw new Error('cannot resolve rAddress') // TODO: when would this be null?

      return rAddress
    } catch (e) {
      // TODO: handle this
      console.log('[xaman] failed to connect: ', e)
      throw e
    }
  }

  async signMessage(params: SignMessageParams) {
    const signedTx = await this._signPayload({
      txjson: {
        TransactionType: 'SignIn',
        Memos: [
          {
            Memo: {
              MemoType: stringToHex('extrinsic'),
              MemoData: stringToHex(
                `${params.genesisHash}:${params.accountNonce}:${params.maxBlockNumber}:0:${params.hashedExtrinsicWithoutPrefix}`
              ),
            },
          },
        ],
      },
      custom_meta: {
        instruction: params.instructions ?? 'Sign Futurepass extrinsic',
      },
    })
    return signedTx
  }

  async getEthAccount() {
    const signedTx = await this._signPayload({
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
    return { eoa, publicKey: `0x${publicKey}` }
  }

  // would it make sense to have following functions in XamanAdapter ?
  signExtrinsic(
    trnApi: ApiPromise,
    extrinsic: any
  ): Promise<{ txHex: string; decodedTxHex: SignInTxResponse }> {
    throw new Error('not implemented')
  }

  sendExtrinsic(
    trnApi: ApiPromise,
    txMessage: string,
    txSignature: string,
    extrinsic: any
  ): Promise<string> {
    // this will submit the transaction using xrpl pallet.
    throw new Error('not implemented')
  }
}
