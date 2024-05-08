/* eslint-disable react/jsx-no-useless-fragment -- '' */
import React from 'react'
import {
  BraveBrowserPrompt,
  MetaMaskBrowserPrompt,
  Web3Login,
} from '../components'
// import CustodialAuthPage from './login/CustodialAuthPage'

export default function FVLogin() {
  const [isBraveBrowser, setIsBraveBrowser] = React.useState<boolean>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/consistent-type-assertions, @typescript-eslint/no-unsafe-member-access -- ''
    (navigator as any)?.brave?.isBrave?.name === 'isBrave'
  )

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
          <div className="container">
            <Web3Login onClickEmailButton={() => null} />
          </div>
        </div>
      )}
    </>
  )
}
/* eslint-enable react/jsx-no-useless-fragment -- '' */
