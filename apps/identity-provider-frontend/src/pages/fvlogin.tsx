/* eslint-disable react/jsx-no-useless-fragment -- '' */
import React from 'react'
import {
  BraveBrowserPrompt,
  MetaMaskBrowserPrompt,
  Web3Login,
} from '../components'
import Custodial from './login/custodial'

export default function FVLogin() {
  const [isEmailLogin, setIsEmailLogin] = React.useState<boolean>(false)
  const [isBraveBrowser, setIsBraveBrowser] = React.useState<boolean>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/consistent-type-assertions, @typescript-eslint/no-unsafe-member-access -- ''
    (navigator as any)?.brave?.isBrave?.name === 'isBrave',
  )

  const toggleLoginType = React.useCallback(() => {
    setIsEmailLogin((state) => !state)
  }, [setIsEmailLogin])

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
        <>
          {isEmailLogin ? (
            // The following part is not used, it is just the code moved form old repo
            // If want to enalbe it, remove the following Custodial component and redirect user to the /login/email page
            <Custodial enableCustodialSupport={false} />
          ) : (
            <div className="page">
              <div className="container">
                <Web3Login onClickEmailButton={toggleLoginType} />
              </div>
            </div>
          )}
        </>
      )}
    </>
  )
}
/* eslint-enable react/jsx-no-useless-fragment -- '' */
