import * as sdk from '@futureverse/experience-sdk'
import { useXamanClient, Xaman } from '@futureverse/react-sdk'
import { Box } from '@mui/material'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { SiweMessage } from 'siwe'
import { useAccount, useConnect, useDisconnect, useSignMessage } from 'wagmi'
import { CreatedPayload } from 'xumm-sdk/dist/src/types'
import { a2hex } from '../common'
import { environment } from '../environments/environment'
import { styled } from '../styles'
import XamanQrCode from './XamanQrCode'
import {
  Button,
  CustomNetworkWarning,
  FuturePassInfo,
  FutureverseLogo,
  Icon,
  MetamaskInstallPrompt,
  ProgressIndicator,
} from '.'

export type ConnectorType =
  | 'metamask'
  | 'walletconnect'
  | 'coinbasewallet'
  | 'xaman'

function getConnectorName(connectorType: ConnectorType): string {
  switch (connectorType) {
    case 'metamask':
      return 'MetaMask/EVM'
    case 'walletconnect':
      return 'WalletConnect'
    case 'coinbasewallet':
      return 'Coinbase Wallet'
    case 'xaman':
      return 'Xaman'
  }
}

const detectInstalledWeb3Wallets = () => {
  return {
    isMetamaskDetected: !!window.ethereum?.isMetaMask,
    isCoinbaseWalletDetected:
      window.ethereum?.isCoinbaseWallet ??
      !!window.ethereum?.providers?.some(
        (provider) => provider.isCoinbaseWallet
      ),
  }
}

const XAMAN_API_KEY = environment.NX_PUBLIC_XAMAN_API_KEY

const Web3Login = ({
  isXamanEnabled,
}: {
  isXamanEnabled: boolean
}): JSX.Element => {
  const { connectAsync, connectors } = useConnect()
  const { isMetamaskDetected, isCoinbaseWalletDetected } =
    detectInstalledWeb3Wallets()
  const [isWeb3Login, setIsWeb3Login] = React.useState<boolean>(true)

  const [isConnectingTo, setConnectingTo] =
    React.useState<ConnectorType | null>(null)

  const { disconnect } = useDisconnect()
  const { signMessageAsync } = useSignMessage()
  const [error, setError] = React.useState(false)

  const [xamanPayload, setXamanPayload] = React.useState<CreatedPayload | null>(
    null
  )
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

  const xamanErrorHandler = React.useCallback(
    (_: Error) => {
      setError(true)
    },
    [setError]
  )

  const { xamanClient } = useXamanClient(XAMAN_API_KEY, {
    xummPkceEvents: {
      error: xamanErrorHandler,
    },
  })
  const { xamanLoginAdapter } = Xaman.useXamanLoginAdapter(xamanClient, {
    xummPkceEventKeys: ['error'],
  })

  const getCsrfToken = React.useCallback(async (type: 'xrpl' | 'siwe') => {
    const res = await fetch(`/login/${type}/nonce`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    const dataR = t.type({ nonce: t.string }).decode(await res.json())
    return dataR
  }, [])

  const xamanLogin = React.useCallback(async () => {
    if (!isXamanEnabled) {
      return
    }
    await xamanLoginAdapter.connect('Xaman')
    const { eoa, publicKey, transaction } =
      await xamanLoginAdapter.getEthAccount('Xaman', {
        onCreated: (payload) => setXamanPayload(payload),
      })

    if (transaction == null) throw new Error('transaction is null')

    if (publicKey == null) throw new Error('publicKey is null')

    const csrfToken = await getCsrfToken('xrpl')
    if (E.isLeft(csrfToken)) {
      setError(true)
      return
    }

    const signInRes = await fetch('/login/xrpl/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrfToken.right.nonce,
      },
      body: JSON.stringify({
        eoa,
        transaction,
        publicKey,
      }),
    })
    const signInRedirect = t
      .type({ redirectTo: t.string })
      .decode(await signInRes.json())

    if (E.isLeft(signInRedirect)) {
      setError(true)
      return
    }

    window.location.href = signInRedirect.right.redirectTo
  }, [getCsrfToken, isXamanEnabled, xamanLoginAdapter])

  const connectWallet = React.useCallback(
    async (connectorType: ConnectorType, customNetworksConfirmed?: boolean) => {
      try {
        setConnectingTo(connectorType)
        if (connectorType === 'xaman') {
          await xamanLogin()
          return
        }
        const connector = connectors.find(
          (wallet) => wallet.id.toLowerCase() === connectorType
        )

        if (connector == null) return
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
      } finally {
        setConnectingTo(null)
      }
    },
    [connectors, xamanLogin, connectAsync]
  )

  const signIn = React.useCallback(
    async (address: `0x${string}` | undefined) => {
      try {
        const csrfToken = await getCsrfToken('siwe')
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
          body: JSON.stringify({
            message: JSON.stringify(message),
            signature,
          }),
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
    [getCsrfToken, signMessageAsync]
  )

  const onNetworkWarningClick = React.useCallback(
    (supportsCustomNetworks: boolean) => {
      setShowNetworkWarning(false)
      if (supportsCustomNetworks) {
        void connectWallet('walletconnect', false)
      }
    },
    [connectWallet]
  )

  const { address } = useAccount({
    // eslint-disable-next-line @typescript-eslint/no-shadow, @typescript-eslint/no-misused-promises -- ''
    onConnect: async ({ address }) => signIn(address),
  })

  if (showInstallConnector != null) {
    return (
      <div className="container">
        <MetamaskInstallPrompt
          connectorType={showInstallConnector}
          onClickGoback={() => setShowInstallConnector(null)}
        />
      </div>
    )
  }

  if (showInfo) {
    return (
      <div className="container">
        <FuturePassInfo onClick={() => setShowInfo((state) => !state)} />
      </div>
    )
  }

  if (showNetworkWarning) {
    return (
      <div className="container">
        <CustomNetworkWarning onClick={onNetworkWarningClick} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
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
                setConnectingTo(null)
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
      </div>
    )
  }

  if (isConnectingTo != null) {
    if (isConnectingTo === 'xaman' && xamanPayload != null) {
      return <XamanQrCode payload={xamanPayload} />
    }
    return (
      <ProgressIndicator
        title={`Continue with ${getConnectorName(isConnectingTo)}`}
        text="Please accept the connection request in your wallet."
      />
    )
  }

  // custodial options
  if (!isWeb3Login) {
    return (
      <StyledConnectContainer>
        <StyledTextContainer>
          <h1>Begin your journey.</h1>
        </StyledTextContainer>
        {/* TODO: this UI will be updated in https://futureverse.atlassian.net/browse/PFS-586 */}
        <StyledWalletButtonGroup>
          <Button
            text="Google"
            icon="Google"
            gap={8}
            iconSize={30}
            width={300}
            hideBorder
            iconBackgroundSize={24}
            buttonType="walletButton"
            onClick={() => {
              window.location.href = `/login/social/google`
            }}
          />

          <Button
            text="Facebook"
            icon="Facebook"
            gap={8}
            iconSize={30}
            width={300}
            hideBorder
            iconBackgroundSize={24}
            buttonType="walletButton"
            onClick={() => {
              window.location.href = `/login/social/facebook`
            }}
          />

          <Button
            text="Email"
            icon="Email"
            gap={8}
            iconSize={30}
            width={300}
            hideBorder
            iconBackgroundSize={24}
            buttonType="walletButton"
            onClick={() => {
              window.location.href = `/login/email/redirect`
            }}
          />
        </StyledWalletButtonGroup>

        <Box display="flex" alignItems="center" flexDirection="column" gap={1}>
          <StyledTextContainer>
            <p>Alternatively</p>
          </StyledTextContainer>

          <Button
            text={
              isWeb3Login ? 'Connect Email or Socials' : 'Connect Web3 wallet'
            }
            icon="Wallet"
            comingSoon={false}
            gap={8}
            iconSize={30}
            width={300}
            hideBorder
            iconBackgroundSize={24}
            buttonType="roundPrimaryWallet"
            onClick={() => void setIsWeb3Login((s) => !s)}
          />
        </Box>

        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          width="100%"
          mt={4}
        >
          <FVLogo>Powered by </FVLogo>
          <Icon
            icon={'FutureverseLogo'}
            size={25}
            css={{
              position: 'relative',
            }}
            onClick={() => setShowInfo(true)}
          />
        </Box>
      </StyledConnectContainer>
    )
  }

  // non-custodial options
  return (
    <StyledConnectContainer>
      <StyledTextContainer>
        <h1>Begin your journey.</h1>
      </StyledTextContainer>
      <StyledWalletButtonGroup>
        {!isMobile && (
          <Button
            text="MetaMask"
            subText={isMetamaskDetected ? 'Installed' : undefined}
            icon="MetamaskColor"
            gap={8}
            width={300}
            iconSize={30}
            iconBackgroundSize={26}
            buttonType="walletButton"
            hideBorder
            onClick={() => void connectWallet('metamask')}
          />
        )}

        <Button
          text="WalletConnect"
          icon="WalletconnectBlue"
          gap={8}
          iconSize={30}
          width={300}
          iconBackgroundSize={24}
          hideBorder
          buttonType="walletButton"
          onClick={() => void connectWallet('walletconnect', true)}
        />

        {isXamanEnabled && (
          <Button
            text="Xaman"
            icon="Xaman"
            gap={8}
            iconSize={30}
            width={300}
            hideBorder
            iconBackgroundSize={24}
            buttonType="walletButton"
            onClick={() => void connectWallet('xaman')}
          />
        )}

        <Button
          text="Coinbase Wallet"
          subText={isCoinbaseWalletDetected ? 'Installed' : undefined}
          icon="CoinBase"
          gap={8}
          iconSize={30}
          width={300}
          hideBorder
          iconBackgroundSize={24}
          buttonType="walletButton"
          onClick={() => void connectWallet('coinbasewallet')}
        />
      </StyledWalletButtonGroup>

      <Box display="flex" alignItems="center" flexDirection="column" gap={1}>
        <StyledTextContainer>
          <p>Alternatively</p>
        </StyledTextContainer>

        <Button
          text={
            isWeb3Login ? 'Connect Email or Socials' : 'Connect Web3 wallet'
          }
          icon="Wallet"
          comingSoon={false}
          gap={8}
          iconSize={30}
          width={300}
          hideBorder
          iconBackgroundSize={24}
          buttonType="roundPrimaryWallet"
          onClick={() => void setIsWeb3Login((s) => !s)}
        />
      </Box>

      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        width="100%"
        mt={4}
      >
        <FVLogo>Powered by </FVLogo>
        <Icon
          icon={'FutureverseLogo'}
          size={25}
          css={{
            position: 'relative',
          }}
          onClick={() => setShowInfo(true)}
        />
      </Box>
    </StyledConnectContainer>
  )
}

const StyledConnectContainer = styled('div', {
  maxWidth: '600px',
  border: '2px solid #4b4b4b',
  borderRadius: 8,
  padding: 20,
  boxSizing: 'border-box',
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
  fontFamily: '$ObjektivMk1Medium',
  gap: '$normal',
  marginBlockEnd: '4px',

  '& > h1': {
    fontSize: '1.125rem',
    color: '$colorPrimary',
    fontWeight: 700,
    lineHeight: 1.665,
    marginBottom: '$large',
    '@sm': {
      fontSize: '$fontLarge',
    },
  },

  '& > p': {
    maxWidth: '500px',
    color: '$colorTertiary',
    fontFamily: '$ObjektivMk1Medium',
    fontWeight: 400,
    fontSize: '0.75rem',
    lineHeight: '1.11rem',
    letterSpacing: '0.03333rem',
    marginTop: 20,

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
  alignItems: 'center',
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

const FVLogo = styled('div', {
  fontFamily: '$ObjektivMk1Medium',
  fontWeight: 400,
  fontSize: '0.75rem',
  lineHeight: '1.11rem',
  letterSpacing: '0.03333em',
  color: '#7E7E7E',
})

export default Web3Login
