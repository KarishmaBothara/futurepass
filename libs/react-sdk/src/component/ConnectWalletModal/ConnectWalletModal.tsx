import {
  Button,
  IconFactory,
  IconFont,
  Loader,
  Typography,
} from '@futureverse/component-library'
import { Box, Card, Link, styled } from '@mui/material'
import * as React from 'react'
import { ConnectorId, ILoginAdapter } from '../../interfaces'
import { LoginFn, LoginMethod } from '../../providers'
import UnsupportedNetwork from './UnsupportedNetwork'

export type Props = {
  isCustodialLoginEnabled: boolean
  handleConnect: (connectId: ConnectorId) => Promise<void>
  handleNoMetamaskInstalled: () => void
  handleLogin: LoginFn
}

const ConnectWalletModal = ({
  isCustodialLoginEnabled,
  handleConnect,
  handleNoMetamaskInstalled,
  handleLogin,
}: Props): JSX.Element => {
  const [isConnecting, setConnecting] = React.useState(false)
  const [showInfo, setShowInfo] = React.useState(false)
  const [showAlternativeWalletOption, setShowAlternativeWalletOption] =
    React.useState(false)

  const [unsupportedChainsError, setUnsupportedChainsError] =
    React.useState(false)

  const isBrowser = typeof window !== 'undefined'
  const userAgent = isBrowser ? navigator.userAgent : ''
  const isAndroid = /(Android)/i.test(userAgent)
  const isIphone = /(iPhone|iPod)/i.test(userAgent)
  const isIpad = /(iPad)/i.test(userAgent)
  const isMobile = isIphone || isAndroid || isIpad
  const isMetamask = isMobile && userAgent.includes('MetaMaskMobile')

  const handleConnectWallet = React.useCallback(
    async (connectId: ConnectorId) => {
      setConnecting(true)
      try {
        await handleConnect(connectId)
      } catch (error) {
        if (
          error instanceof Error &&
          // Checking the message is the only way to detect the error type
          error.message.includes('Requested chains are not supported')
        ) {
          setUnsupportedChainsError(true)
        }
      } finally {
        setConnecting(false)
      }
    },
    [handleConnect]
  )

  const handleCustodialLogin = React.useCallback(
    (type: 'email' | 'social', targetSSO?: 'google' | 'facebook') => {
      // this adapter is never used, but for type checking only
      const adapter: ILoginAdapter = {
        async connect() {
          throw new Error('Not implemented: connect')
        },
        async signMessage() {
          throw new Error('Not implemented: signMessage')
        },
        async getEthAccount() {
          throw new Error('Not implemented: getEOA')
        },
      }

      const loginMethod: LoginMethod | undefined =
        type === 'email'
          ? { type: 'email' }
          : type === 'social' && targetSSO != null
          ? { type: 'social', targetSSO }
          : undefined

      handleLogin({ adapter, loginMethod })
    },
    [handleLogin]
  )

  const renderAlternativeWalletOption = () => (
    <>
      <Typography
        variant="body2"
        color="secondary.light"
        sx={{
          marginBlock: '8px',
        }}
      >
        Select alternative wallet
      </Typography>

      <WalletButton
        variant="outlined"
        size="large"
        startIcon={<IconFactory name="Coinbase" />}
        onClick={() => handleConnectWallet('Coinbase')}
      >
        Coinbase
      </WalletButton>
      <WalletButton
        variant="outlined"
        size="large"
        onClick={() => setShowAlternativeWalletOption(false)}
      >
        Back
      </WalletButton>
    </>
  )

  const renderConnectWallet = () => (
    <>
      <Typography
        variant="body2"
        color="secondary.light"
        sx={{
          marginBlock: '2rem',
        }}
      >
        Connect your wallet
      </Typography>

      {isMetamask ||
        (!isMobile && (
          <WalletButton
            variant="outlined"
            size="large"
            startIcon={<IconFactory name="Metamask" />}
            onClick={() => {
              if (window.ethereum == null) {
                handleNoMetamaskInstalled()
              } else {
                handleConnectWallet('MetaMask')
              }
            }}
          >
            MetaMask
          </WalletButton>
        ))}
      {/* <WalletButton
        variant="outlined"
        size="large"
        startIcon={<IconFactory name="Seekers" />}
        onClick={() => {
          return handleConnectWallet('Xaman')
        }}
      >
        Xaman
      </WalletButton> */}
      <WalletButton
        variant="outlined"
        size="large"
        startIcon={<IconFactory name="WalletConnect" />}
        onClick={() => handleConnectWallet('WalletConnect')}
      >
        WalletConnect
      </WalletButton>
      <WalletButton
        variant="outlined"
        size="large"
        onClick={() => setShowAlternativeWalletOption(true)}
      >
        Select other
      </WalletButton>

      <Typography
        variant="body2"
        color="secondary.light"
        sx={{
          marginBlockStart: '2rem',
          marginBlockEnd: '1.25rem',
        }}
      >
        Or continue with an alternative
      </Typography>
      <Box display="flex" justifyContent="center" gap={2} width="100%">
        <Button
          variant="outlined"
          startIcon={<IconFactory name="Google" />}
          onClick={() => handleCustodialLogin('social', 'google')}
          disabled={!isCustodialLoginEnabled}
        >
          Google
        </Button>

        <Button
          variant="outlined"
          startIcon={<IconFactory name="Facebook" />}
          onClick={() => handleCustodialLogin('social', 'facebook')}
          disabled={!isCustodialLoginEnabled}
        >
          Facebook
        </Button>
        <Button
          variant="outlined"
          startIcon={<IconFont name="mail" />}
          onClick={() => handleCustodialLogin('email')}
          disabled={!isCustodialLoginEnabled}
        >
          Email
        </Button>
      </Box>
    </>
  )

  if (unsupportedChainsError) {
    return (
      <UnsupportedNetwork onOkClick={() => setUnsupportedChainsError(false)} />
    )
  }

  return (
    <StyledCard variant="outlined">
      {showInfo ? (
        <>
          <Typography
            variant="h3"
            sx={{
              marginBlockEnd: '2rem',
            }}
          >
            What is a FuturePass?
          </Typography>

          <Section variant="body2" color="secondary.light">
            The FuturePass is your pass to journey through the Open Metaverse.
          </Section>
          <Section variant="body2" color="secondary.light">
            It connects you to any experience or application, and is unique to
            you. It protects all aspects of your identity and data, it stores
            your assets, manages permissions, helps you build status and
            safeguards your funds as you explore the Open Metaverse. This is the
            beginning of your journey, simpler and safer than ever before.
          </Section>

          <Section variant="body2" color="secondary.light">
            For more information,{' '}
            <Link
              href="https://www.futureverse.com/technology/futurepass"
              target="self"
              sx={{
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              visit website
            </Link>
          </Section>

          <Button
            variant="outlined"
            onClick={() => setShowInfo(false)}
            sx={{
              width: '92%',
              marginBlockStart: '0.625rem',
            }}
          >
            Close
          </Button>
        </>
      ) : (
        <>
          {isConnecting ? (
            <>
              <div
                style={{
                  marginBlockEnd: '1.25rem',
                  verticalAlign: 'middle',
                  justifyContent: 'center',
                }}
              >
                <Loader />
              </div>

              <div
                style={{
                  maxWidth: '400px',
                  textAlign: 'center',
                }}
              >
                <Typography
                  variant="h3"
                  sx={{
                    marginBlockEnd: '2rem',
                  }}
                >
                  Waiting to connect...
                </Typography>
                <Section variant="body2" color="secondary.light">
                  FuturePass makes the metaverse simpler and safer.
                </Section>
                <Typography
                  variant="body2"
                  color="secondary.light"
                  sx={{
                    textAlign: 'center',
                  }}
                >
                  If you’re using a hardware wallet please ensure it’s connected
                  and unlocked.
                </Typography>
              </div>
            </>
          ) : (
            <>
              <Typography variant="h3" textAlign="center">
                Begin your journey.
              </Typography>
              {showAlternativeWalletOption
                ? renderAlternativeWalletOption()
                : renderConnectWallet()}
            </>
          )}
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            width="100%"
            mt={4}
          >
            <Typography variant="caption" color="secondary.light">
              Powered by
            </Typography>
            <FVLogo onClick={() => setShowInfo(true)}>
              <IconFactory name="FV" />
            </FVLogo>
          </Box>
        </>
      )}
    </StyledCard>
  )
}

export default ConnectWalletModal

const StyledCard = styled(Card)(({ theme }) => ({
  padding: 24,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  borderRadius: 8,

  [theme.breakpoints.up('md')]: {
    width: 648,
    padding: 48,
  },
}))

const WalletButton = styled(Button)({
  width: '100%',
  borderRadius: 2,
  marginBottom: 8,

  '.MuiButton-startIcon': {
    position: 'absolute',
    left: 30,
  },
})

const FVLogo = styled('div')({
  cursor: 'pointer',
})

const Section = styled(Typography)({
  marginBottom: 20,
})
