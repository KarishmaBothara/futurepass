import * as React from 'react'
import { Xumm } from 'xumm'
import {
  CustomizeContext,
  LoginAdapter,
  LoginFn,
  LogoutFn,
  XamanConnectorId,
  useFutureverse,
} from './context'
import { decode } from 'xrpl-binary-codec-prerelease'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import { deriveAddressFromPublicKey } from '../../util'

const SignInTxResponse = t.type({
  AccountTxnID: t.string,
  SigningPubKey: t.string,
  TxnSignature: t.string,
  Account: t.string,
})

export function XamanWeb3Provider(props: {
  children: React.ReactNode
}): React.JSX.Element {
  const { logout: parentLogout, login: parentLogin } = useFutureverse()

  const [account, setAccount] = React.useState<string | undefined>()

  const xamanClient = React.useMemo(
    () => new Xumm('5376fa18-f6d8-45d6-98df-cfdbc6b3b62b'),
    []
  ) // TODO: Hide the API Key

  React.useEffect(() => {
    xamanClient.on('ready', () =>
      console.log('Ready (e.g. hide loading state of page)')
    )

    xamanClient.on('success', async () => {
      xamanClient.user.account.then((account) => {
        setAccount(account)
      })
    })

    xamanClient.on('logout', async () => {
      setAccount(undefined)
    })

    console.log('acc?', account)
  }, [xamanClient])

  const loginAdapter = React.useMemo(() => {
    const _signMessage = async (message: string) => {
      const txHex = await new Promise<string | null>(
        async (resolve, reject) => {
          if (xamanClient.payload == null) {
            throw new Error('Xaman client not found')
          }
          await xamanClient.payload.createAndSubscribe(
            {
              custom_meta: {
                instruction: message,
              },
              txjson: {
                TransactionType: 'SignIn',
              },
            },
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
                const txHex = eventMessage.payload.response.hex
                return resolve(txHex)
              }
            }
          )
        }
      )

      if (txHex == null) {
        throw new Error('hexTx is null')
      }
      const decodedTx = decode(txHex)
      const decodedTxE = SignInTxResponse.decode(decodedTx)
      if (E.isLeft(decodedTxE)) {
        throw new Error('Failed to decode transaction')
      }
      return decodedTxE.right
    }
    const adapter: LoginAdapter = {
      // TODO: Do we even need the connectorId here?
      async connect(_: XamanConnectorId) {
        if (xamanClient == null) throw new Error('Xaman client not found')
        try {
          await xamanClient.authorize()

          // TODO: return here or set state?
          const rAddress = await xamanClient.user.account

          if (rAddress == null) throw new Error('???') // TODO: when would this be null?

          return rAddress
        } catch (e) {
          // TODO: handle this
          console.log('???')
          throw e
        }
      },
      async signMessage(_: XamanConnectorId, message: string) {
        const signedTx = await _signMessage(message)
        return `0x${signedTx.TxnSignature}`
      },
      async getEOA() {
        const signedTx = await _signMessage('Sign in')
        let publicKey = signedTx.SigningPubKey
        if (publicKey.startsWith('ED')) {
          // this is an Ed25519 public key we strip the ED prefix to get the secp256k1 public key
          // https://xrpl.org/docs/concepts/accounts/cryptographic-keys
          publicKey = publicKey.slice(2)
        }

        const eoa = deriveAddressFromPublicKey(`0x${publicKey}`, 'ethereum')
        return eoa
      },
    }
    return adapter
  }, [xamanClient])

  const logout: LogoutFn = React.useCallback(async () => {
    if (xamanClient == null) throw new Error('Xaman client not found')
    parentLogout({
      async onBeforeRedirect() {
        console.info('[xaman] disconnecting due to logout')
        try {
          await xamanClient.logout()
        } catch (e) {
          console.warn('[xaman] failed to disconnect', e)
        }
      },
    })
  }, [parentLogout, xamanClient])

  const login: LoginFn = React.useCallback(
    (opts) => {
      parentLogin({
        ...opts,
        adapter: loginAdapter,
      })
    },
    [loginAdapter, parentLogin]
  )

  return (
    <CustomizeContext login={login} logout={logout}>
      {props.children}
    </CustomizeContext>
  )
}
