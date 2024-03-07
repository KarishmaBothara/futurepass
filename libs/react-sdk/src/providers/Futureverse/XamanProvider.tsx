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

export function XamanWeb3Provider(props: {
  children: React.ReactNode
}): React.JSX.Element {
  const { logout: parentLogout, login: parentLogin } = useFutureverse()

  const [account, setAccount] = React.useState<string | undefined>()

  const xamanClient = React.useMemo(
    () => new Xumm('09aa7919-2210-4559-b6e1-de8672c88d65'),
    []
  ) // TODO: Hide the API Key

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

  const loginAdapter = React.useMemo(() => {
    const adapter: LoginAdapter = {
      // TODO: Do we even need the connectorId here?
      async connect(_: XamanConnectorId) {
        if (xamanClient == null) throw new Error('Xaman client not found')
        try {
          // const authData = await xamanClient.ping()
          // console.log('🚀 ~ connect ~ authData:', authData)

          await xamanClient.authorize()

          // TODO: return here or set state?
          const account = await xamanClient.user.account

          if (account == null) throw new Error('???') // TODO: when would this be null?
          return account
        } catch (e) {
          // TODO: handle this
          console.log('???')
          throw e
        }
      },

      async signMessage(_: XamanConnectorId, __: string) {
        if (xamanClient.payload == null)
          throw new Error('Xaman client not found')
        // TODO: This needs to handle the case when the user visits the website on their phone too!!! See: https://docs.xumm.dev/js-ts-sdk/examples-user-stories/sign-requests-payloads/browser#mobile
        const { created: createdPayload, resolved: payloadSubscription } =
          await xamanClient.payload.createAndSubscribe(
            {
              TransactionType: 'SignIn',
            },
            (eventMessage) => {
              if (Object.keys(eventMessage.data).indexOf('opened') > -1) {
                // Update the UI? The payload was opened.
              }
              if (Object.keys(eventMessage.data).indexOf('signed') > -1) {
                // The `signed` property is present, true (signed) / false (rejected)
                return eventMessage
              }
            }
          )

        console.log('createdPayload', createdPayload)
        console.log('payloadSubscription', payloadSubscription)

        const payload = await payloadSubscription
        console.log('payload?', payload)
        return Promise.resolve(payload as string) // TODO: fix this
      },
    }
    return adapter
  }, [xamanClient])

  const logout: LogoutFn = React.useCallback(() => {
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
      parentLogin({ ...opts, adapter: loginAdapter })
    },
    [loginAdapter, parentLogin]
  )

  return (
    <CustomizeContext login={login} logout={logout}>
      {props.children}
    </CustomizeContext>
  )
}
