import * as sdk from '@futureverse/experience-sdk'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { SiweMessage } from 'siwe'
import { useAccount, useConnect, useDisconnect, useSignMessage } from 'wagmi'
import { a2hex } from '../common'
import { styled } from '../styles'

import {
  Button,
  CustomNetworkWarning,
  FuturePassInfo,
  FutureverseLogo,
  Icon,
  MetamaskInstallPrompt,
  ProgressIndicator,
  SocialLoginButtons,
} from '.'

export type ConnectorType = 'metamask' | 'walletconnect' | 'coinbasewallet'

type Props = {
  onClickEmailButton: () => void
}

const Web3Login = ({ onClickEmailButton }: Props): JSX.Element => {
  const { connectAsync, connectors } = useConnect()

  // const { chain } = useNetwork()
  const { disconnect } = useDisconnect()
  const { signMessageAsync } = useSignMessage()
  const [loading, setLoading] = React.useState(false)
  const [showAlternativeWalletOption, setShowAlternativeWalletOption] =
    React.useState(false)
  const [error, setError] = React.useState(false)
  const [showInstallConnector, setShowInstallConnector] =
    React.useState<ConnectorType | null>(null)
  const [showInfo, setShowInfo] = React.useState<boolean>(false)
  const [showNetworkWarning, setShowNetworkWarning] =
    React.useState<boolean>(false)

  const isBrowser = typeof window !== 'undefined'
  const userAgent = isBrowser ? navigator.userAgent : ''
  const isAndroid = /(Android)/i.test(userAgent)
  const isIphone = /(iPhone|iPod)/i.test(userAgent)
  const isIpad = /(iPad)/i.test(userAgent)
  const isMobile = isIphone || isAndroid || isIpad

  const connectWallet = React.useCallback(
    async (connectorType: ConnectorType, customNetworksConfirmed?: boolean) => {
      const connector = connectors.find(
        (wallet) => wallet.id.toLowerCase() === connectorType,
      )

      if (connector == null) return
      try {
        if (connector.id === 'walletConnect' && customNetworksConfirmed)
          return setShowNetworkWarning(true)

        await connectAsync({ connector })
      } catch (e: unknown) {
        if (
          e instanceof Error &&
          connectorType === 'metamask' &&
          e.message === 'Connector not found'
        ) {
          setShowInstallConnector(connectorType)
        }
      }
    },
    [connectAsync, setShowInstallConnector, connectors],
  )

  const getCsrfToken = React.useCallback(async () => {
    const res = await fetch('/login/siwe/nonce', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    const dataR = t.type({ nonce: t.string }).decode(await res.json())
    return dataR
  }, [])

  const signIn = React.useCallback(
    async (address: `0x${string}` | undefined) => {
      try {
        setLoading(true)

        const csrfToken = await getCsrfToken()
        if (E.isLeft(csrfToken)) {
          // TODO: show error when UI will be ready.
          return
        }

        const message = new SiweMessage({
          domain: window.location.host,
          address,
          statement: 'Sign in with Ethereum to the app.',
          uri: window.location.origin,
          version: '1',
          chainId: sdk.ENVIRONMENTS.production.chain.id,
          nonce: a2hex(csrfToken.right.nonce),
        })

        const signature = await signMessageAsync({
          message: message.prepareMessage(),
        })

        const signInRes = await fetch('/login/siwe/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken.right.nonce,
          },
          body: JSON.stringify({ message: JSON.stringify(message), signature }),
        })

        const signInRedirect = t
          .type({ redirectTo: t.string })
          .decode(await signInRes.json())

        if (E.isLeft(signInRedirect)) {
          // TODO: show error;
          return
        }

        window.location.href = signInRedirect.right.redirectTo
      } catch (e) {
        setError(true)
      }
    },
    [getCsrfToken, signMessageAsync],
  )

  const onNetworkWarningClick = React.useCallback(
    (supportsCustomNetworks: boolean) => {
      setShowNetworkWarning(false)
      if (supportsCustomNetworks) {
        void connectWallet('walletconnect', false)
      }
    },
    [connectWallet],
  )

  const { address } = useAccount({
    // eslint-disable-next-line @typescript-eslint/no-shadow, @typescript-eslint/no-misused-promises -- ''
    onConnect: async ({ address }) => signIn(address),
  })

  if (showInstallConnector != null) {
    return (
      <MetamaskInstallPrompt
        connectorType={showInstallConnector}
        onClickGoback={() => setShowInstallConnector(null)}
      />
    )
  }

  if (showInfo) {
    return <FuturePassInfo onClick={() => setShowInfo((state) => !state)} />
  }

  if (showNetworkWarning) {
    return <CustomNetworkWarning onClick={onNetworkWarningClick} />
  }

  if (error) {
    return (
      <StyledErrorContainer>
        <StyledErrorTitleContainer>
          <Icon
            className="icon-right"
            icon="Warning"
            size={32}
            color="colorPrimary"
          />
          <h1>We ran into a problem</h1>
        </StyledErrorTitleContainer>
        <StyledTextContainer>
          <p>
            There was a problem logging into your Futureverse account. Please
            try again or go back.
          </p>
        </StyledTextContainer>
        <StyledButtonGroup>
          <Button
            hideBorder={true}
            text="Go back"
            gap={8}
            fontSize={14}
            iconBackgroundSize={24}
            buttonType="roundPrimary"
            onClick={() => {
              disconnect()
              setError(false)
              setLoading(false)
            }}
          />
          <Button
            text="Try again"
            gap={8}
            fontSize={14}
            iconBackgroundSize={24}
            buttonType="roundPrimary"
            onClick={() => void signIn(address)}
          />
        </StyledButtonGroup>
        <FutureverseLogo onClick={() => setShowInfo((state) => !state)} />
      </StyledErrorContainer>
    )
  }

  if (loading) {
    return (
      <ProgressIndicator
        state="loading"
        title="Waiting for wallet..."
        text="Sign message in your wallet to continue."
      />
    )
  }

  if (showAlternativeWalletOption) {
    return (
      <StyledAlternateWalletContainer>
        <StyledTextContainer>
          <h1>Begin your journey.</h1>
        </StyledTextContainer>
        <StyledAlternateWalletButtonGroup>
          <StyledLabel>Select alternative wallet</StyledLabel>
          <Button
            text="Coinbase Wallet"
            icon="CoinBase"
            gap={8}
            fontSize={14}
            iconSize={24}
            iconBackgroundSize={24}
            buttonType="walletButton"
            onClick={() => void connectWallet('coinbasewallet')}
          />

          <Button
            text="Back"
            gap={8}
            hideBorder={true}
            fontSize={14}
            iconSize={24}
            iconBackgroundSize={24}
            buttonType="walletButton"
            onClick={() => setShowAlternativeWalletOption(false)}
          />
        </StyledAlternateWalletButtonGroup>
        <FutureverseLogo onClick={() => setShowInfo((state) => !state)} />
      </StyledAlternateWalletContainer>
    )
  }

  return (
    <StyledContainer>
      <StyledTextContainer>
        <h1>Begin your journey.</h1>
      </StyledTextContainer>
      <StyledLabel>Connect your wallet.</StyledLabel>
      <StyledWalletButtonGroup>
        {!isMobile && (
          <Button
            text="Metamask"
            icon="MetamaskColor"
            gap={8}
            fontSize={14}
            iconSize={24}
            iconBackgroundSize={26}
            buttonType="walletButton"
            onClick={() => void connectWallet('metamask')}
          />
        )}

        <Button
          text="Wallet Connect"
          icon="WalletconnectBlue"
          gap={8}
          fontSize={14}
          iconSize={24}
          iconBackgroundSize={24}
          buttonType="walletButton"
          onClick={() => void connectWallet('walletconnect', true)}
        />

        {!isMobile && (
          <Button
            text="Select other"
            gap={8}
            fontSize={14}
            iconSize={24}
            iconBackgroundSize={24}
            buttonType="walletButton"
            useHoverColor="colorSecondary"
            onClick={() => setShowAlternativeWalletOption(true)}
          />
        )}
      </StyledWalletButtonGroup>
      <SocialLoginButtons
        enableCustodialSupport={false}
        loginType="email"
        onClick={onClickEmailButton}
      />
      <FutureverseLogo onClick={() => setShowInfo((state) => !state)} />
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  flexContainerJustifyAlign: 'space-between',
  alignItems: 'center',
  flexDirection: 'column',
  gap: '$extraLarge',
  width: '100%',
  height: '100%',
  paddingInline: '48px',
  flexGrow: 1,

  '@sm': {
    paddingInline: 'unset',
  },
})

const StyledAlternateWalletContainer = styled('div', {
  flexContainerJustifyAlign: 'flex-start',
  alignItems: 'center',
  flexDirection: 'column',
  gap: '$large',
  width: '100%',
  height: '100%',
  paddingInline: '48px',
  flexGrow: 1,

  '@sm': {
    paddingInline: 'unset',
  },
})

const StyledErrorContainer = styled('div', {
  flexContainerJustifyAlign: 'center',
  alignItems: 'center',
  flexGrow: 1,
  flexDirection: 'column',
  gap: '$extraLarge',
  width: '100%',
  height: '100%',

  '@sm': {
    gap: '$normal',
  },
})

const StyledTextContainer = styled('section', {
  display: 'flex',
  flexDirection: 'column',
  textAlign: 'center',
  fontFamily: '$ObjektivMk1Thin',
  gap: '$normal',
  marginBlockEnd: '4px',

  '& > h1': {
    fontSize: '$fontExtraLarge',
    color: '$colorPrimary',
    fontWeight: 250,
    lineHeight: 1.2,
    '@sm': {
      fontSize: '$fontLarge',
    },
  },

  '& > p': {
    maxWidth: '500px',
    fontFamily: '$ObjektivMk1Thin',
    color: '$colorTertiary',
    fontSize: '$fontMedium',
    lineHeight: 1.48,

    '@sm': {
      maxWidth: '296px',
    },
  },
})

const StyledWalletButtonGroup = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  gap: '$extraSmall',
})

const StyledAlternateWalletButtonGroup = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  gap: '32px',
})

const StyledLabel = styled('p', {
  textAlign: 'center',
  fontFamily: '$ObjektivMk1Thin',
  color: '$colorTertiary',
  fontSize: '$fontMedium',
  lineHeight: 1.48,
})

const StyledButtonGroup = styled('div', {
  display: 'flex',
  gap: '$medium',
  justifyContent: 'center',

  '@sm': {
    width: '100%',
    gap: '$extraSmall',
    flexDirection: 'column',
  },

  form: {
    display: 'flex',
  },
})

const StyledErrorTitleContainer = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '$small',

  '@sm': {
    gap: '$normal',
  },

  '& > h1': {
    fontSize: '$fontExtraLarge',
    color: '$colorPrimary',
    fontWeight: 250,
    lineHeight: 1.2,
    textAlign: 'center',
    '@sm': {
      fontSize: '$fontLarge',
    },
  },
})

export default Web3Login
