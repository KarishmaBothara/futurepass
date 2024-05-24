/* eslint-disable react/jsx-no-useless-fragment -- '' */
import * as E from 'fp-ts/Either'
import * as t from 'io-ts'
import React from 'react'
import {
  BraveBrowserPrompt,
  MetaMaskBrowserPrompt,
  Web3Login,
} from '../components'
import { useXamanEnabled } from '../hooks'

function getJWT(token: string) {
  const base64Payload = token.split('.')[1]
  const payload = Buffer.from(base64Payload, 'base64')
  const data: unknown = JSON.parse(payload.toString())
  const dataR = t.type({ clientId: t.string }).decode(data)
  if (E.isLeft(dataR)) {
    return null
  }
  return dataR.right
}

export default function FVLogin() {
  const [isBraveBrowser, setIsBraveBrowser] = React.useState<boolean>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/consistent-type-assertions, @typescript-eslint/no-unsafe-member-access -- ''
    (navigator as any)?.brave?.isBrave?.name === 'isBrave'
  )
  const [_, setToken] = React.useState<string | null>(null)
  const [clientId, setClientId] = React.useState<string | null>(null)

  const isXamanEnabled = useXamanEnabled(clientId)

  // Backend is passing a JWT as a query parameter that contains clientId,
  // in following react effect we are decoding the JWT and setting the clientId state.
  React.useEffect(() => {
    const url = new URL(window.location.href)
    const _token = url.searchParams.get('token')
    if (!_token) {
      return
    }
    setToken(_token)

    const jwt = getJWT(_token)
    if (jwt) {
      setClientId(jwt.clientId)
    }
  }, [])

  const skipBraveBrowserPrompt = () => {
    setIsBraveBrowser(false)
  }

  const isBrowser = typeof window !== 'undefined'
  const userAgent = isBrowser ? navigator.userAgent : ''
  const hasEthereum = isBrowser && !!window.ethereum
  const isAndroid = /(Android)/i.test(userAgent)
  const isIphone = /(iPhone|iPod)/i.test(userAgent)
  const isIpad = /(iPad)/i.test(userAgent)
  const isMobile = isIphone || isAndroid || isIpad
  // A mobile browser with ethereum we assume it's Metamask Browser
  const isMetamaskBroswer = isMobile && hasEthereum

  return (
    <>
      {isMetamaskBroswer ? (
        <div className="page">
          <MetaMaskBrowserPrompt />
        </div>
      ) : isBraveBrowser ? (
        <div className="page">
          <BraveBrowserPrompt onContinue={skipBraveBrowserPrompt} />
        </div>
      ) : (
        // Only RAICERS app is using fvlogin and it doesn't need the custodial feature
        // <CustodialAuthPage enableCustodialSupport={false} />
        <div className="page">
          <Web3Login isXamanEnabled={isXamanEnabled} />
        </div>
      )}
    </>
  )
}
/* eslint-enable react/jsx-no-useless-fragment -- '' */
