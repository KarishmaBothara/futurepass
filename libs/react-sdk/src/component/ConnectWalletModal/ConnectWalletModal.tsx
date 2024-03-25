import {
  Button,
  IconFactory,
  IconFont,
  IconType,
  InputField,
  Loader,
  Typography,
} from '@futureverse/component-library'
import { Box, Card, Link, styled } from '@mui/material'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { ConnectorId, ILoginAdapter } from '../../interfaces'
import { LoginFn, LoginMethod } from '../../providers'
import UnsupportedNetwork from './UnsupportedNetwork'

type Wallet = {
  name: string
  icon: IconType
  connectId: ConnectorId
}

const WALLET_LIST: Wallet[] = [
  { name: 'MetaMask', icon: 'Metamask', connectId: 'MetaMask' },
  { name: 'Coinbase Wallet', icon: 'Coinbase', connectId: 'Coinbase' },
  { name: 'WalletConnect', icon: 'WalletConnect', connectId: 'WalletConnect' },
  { name: 'Xamman', icon: 'XRP', connectId: 'Xaman' },
]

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
  const [email, setEmail] = React.useState('')
  const [showAlternativeWeb3Option, setShowAlternativeWeb3Option] =
    React.useState(false)
  const [selectedWallet, setSelectedWallet] = React.useState<Wallet | null>(
    null
  )
  const [emailError, setEmailError] = React.useState<string | null>(null)

  const [unsupportedChainsError, setUnsupportedChainsError] =
    React.useState(false)

  const isEmailValid = React.useCallback(() => {
    const emailValidationResult = t.Email.decode(email)
    if (E.isLeft(emailValidationResult)) {
      setEmailError('Invalid email address')
      return false
    }
    return true
  }, [email])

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

  if (unsupportedChainsError) {
    return (
      <UnsupportedNetwork onOkClick={() => setUnsupportedChainsError(false)} />
    )
  }

  if (isConnecting) {
    return (
      <StyledCard variant="outlined">
        {selectedWallet != null && (
          <Typography variant="subtitle1">
            {`Continue with ${selectedWallet.name}${
              selectedWallet.connectId === 'MetaMask' ? '/EVM' : ''
            }`}
          </Typography>
        )}
        <Box
          display="flex"
          flexDirection="column"
          justifyContent="center"
          paddingBlock={4}
          width={311}
          gap={6}
        >
          <Typography variant="body2" color="text.secondary">
            Please accept the connection request in your wallet
          </Typography>
          <Box display="flex" justifyContent="center">
            <Loader />
          </Box>
        </Box>
      </StyledCard>
    )
  }

  if (showInfo) {
    return (
      <StyledCard variant="outlined">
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
          you. It protects all aspects of your identity and data, it stores your
          assets, manages permissions, helps you build status and safeguards
          your funds as you explore the Open Metaverse. This is the beginning of
          your journey, simpler and safer than ever before.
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
      </StyledCard>
    )
  }

  if (showAlternativeWeb3Option) {
    return (
      <StyledCard variant="outlined">
        <Typography textAlign="start" variant="subtitle1">
          Connect Web3 wallet
        </Typography>
        <Box
          display="flex"
          flexDirection="column"
          width={311}
          paddingBlock={6}
          gap={2}
        >
          {WALLET_LIST.map(({ name, icon, connectId }) => {
            const isWalletInstalled =
              connectId === 'MetaMask'
                ? isMetamask || !!window.ethereum?.isMetaMask
                : connectId === 'Coinbase'
                ? !!window.ethereum?.isCoinbaseWallet
                : false

            return (
              <CustomButton
                key={name}
                fullWidth
                variant="text"
                startIcon={<IconFactory width={32} name={icon} />}
                onClick={() => {
                  if (connectId === 'MetaMask' && !isWalletInstalled) {
                    handleNoMetamaskInstalled()
                  } else {
                    setSelectedWallet({ name, icon, connectId })
                    void handleConnectWallet(connectId)
                  }
                }}
              >
                <Box
                  display="flex"
                  flexDirection="row"
                  justifyContent="space-between"
                  paddingLeft={1}
                  width="100%"
                >
                  <Box
                    display="flex"
                    flexDirection="column"
                    justifyContent="center"
                  >
                    <Typography variant="button">{name}</Typography>
                    {isWalletInstalled && (
                      <Typography
                        textAlign="start"
                        variant="caption"
                        color="text.secondary"
                      >
                        Installed
                      </Typography>
                    )}
                  </Box>
                  <IconFont name="chevron_right" />
                </Box>
              </CustomButton>
            )
          })}
        </Box>
        <Button
          variant="outlined"
          style={{
            width: 'fit-content',
          }}
          onClick={() => setShowAlternativeWeb3Option(false)}
        >
          Back
        </Button>
      </StyledCard>
    )
  }

  return (
    <StyledCard variant="outlined">
      <Typography variant="subtitle1" paddingBottom={4} textAlign="center">
        Begin your journey.
      </Typography>

      <Box display="flex" flexDirection="column" gap={4}>
        <Box display="flex" justifyContent="center" gap={2} width="100%">
          <Button
            variant="contained"
            size="medium"
            style={{ width: 150 }}
            startIcon={<IconFactory name="GoogleLogo" />}
            onClick={() => handleCustodialLogin('social', 'google')}
            disabled={!isCustodialLoginEnabled}
          >
            Google
          </Button>

          <Button
            variant="contained"
            size="medium"
            style={{ width: 150 }}
            startIcon={<IconFactory name="Facebook" />}
            onClick={() => handleCustodialLogin('social', 'facebook')}
            disabled={!isCustodialLoginEnabled}
          >
            Facebook
          </Button>
        </Box>
        <Box display="flex" flexDirection="column" gap={2}>
          <InputField
            fullWidth
            type="email"
            label="Enter your email address"
            value={email}
            error={emailError != null}
            helperText={emailError}
            sx={{
              '& .MuiOutlinedInput-root.Mui-error': {
                background: 'transparent',
              },
            }}
            onChange={(e) => {
              if (emailError != null) {
                setEmailError(null)
              }

              setEmail(e.target.value)
            }}
          />
          <Button
            variant="contained"
            size="medium"
            onClick={() => {
              if (isEmailValid()) {
                //TODO: We need to provide a valid email address to handle OTP verification in ODIC.
                handleCustodialLogin('email')
              }
            }}
            disabled={!email}
          >
            Continue
          </Button>
        </Box>
        <Box display="flex" alignItems="center" flexDirection="column" gap={1}>
          <Typography variant="caption" color="secondary.light">
            Alternatively
          </Typography>
          <Button
            variant="outlined"
            size="medium"
            style={{
              width: 'fit-content',
            }}
            startIcon={<IconFont name="account_balance_wallet" />}
            onClick={() => setShowAlternativeWeb3Option(true)}
          >
            Connect Web3 wallet
          </Button>
        </Box>
      </Box>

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
    </StyledCard>
  )
}

export default ConnectWalletModal

const StyledCard = styled(Card)(({ theme }) => ({
  padding: 32,
  display: 'flex',
  flexDirection: 'column',
  borderRadius: 8,

  [theme.breakpoints.down('md')]: {
    width: '100%',
    height: '100%',
    border: 'none',
  },
}))

const CustomButton = styled(Button)({
  justifyContent: 'start',

  borderRadius: '0px !important',
  '&:hover': {
    backgroundColor: 'transparent',
    borderRadius: '0px !important',
  },
})

const FVLogo = styled('div')({
  cursor: 'pointer',
})

const Section = styled(Typography)({
  marginBottom: 20,
})
