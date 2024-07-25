import { Button, InputField } from '@futureverse/component-library'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { createIntervalCountdown, hush } from '../../common'
import { ProgressIndicator } from '../../components'
import VerifyOtp from '../../components/OtpVerification/VerifyOtp'
import { useKeyTrigger } from '../../hooks'
import { styled } from '../../styles'

// TODO: Should be moved somewhere in the SDK because it's adapted from the backend code
export const VerifyOtpResponse = t.type(
  {
    errorType: t.union([
      t.undefined,
      t.literal('codeNoLongerValid'),
      t.literal('codeIncorrect'),
      t.literal('revalidateTimeout'),
    ]),
  },
  'VerifyOtpResponse'
)
type VerifyOtpResponse = t.TypeOf<typeof VerifyOtpResponse>

type Props = {
  enableCustodialSupport: boolean
}

export const OTP_CODE_MAX_LENGTH = 6
const emptyCodeArray = Array.from({ length: OTP_CODE_MAX_LENGTH }, () => '')

const CustodialAuthPage = ({ enableCustodialSupport }: Props): JSX.Element => {
  const navigate = useNavigate()
  const [URLSearchParams] = useSearchParams()
  const hint = URLSearchParams.get('hint')
  const target = URLSearchParams.get('target')
  const [loginHint, setLoginHint] = React.useState<
    'email' | 'social' | undefined
  >(undefined)
  const [targetSSO, setTargetSSO] = React.useState<
    'google' | 'facebook' | 'twitter' | 'tiktok' | undefined
  >(undefined)

  const [email, setEmail] = React.useState('')
  const [isEmailOtpSent, setIsEmailOtpSent] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [emailOtpToVerify, setEmailOtpToVerify] =
    React.useState<string[]>(emptyCodeArray)
  const [
    timestampOfNextSendEmailOtpRetry,
    setTimestampOfNextSendEmailOtpRetry,
  ] = React.useState(0)
  const [
    timestampOfNextVerifyEmailOtpRetry,
    setTimestampOfNextVerifyEmailOtpRetry,
  ] = React.useState(0)
  const [
    formattedTimeUntilNextSendEmailOtpRetry,
    setFormattedTimeUntilNextSendEmailOtpRetry,
  ] = React.useState('')
  const [
    formattedTimeUntilNextVerifyEmailOtpRetry,
    setFormattedTimeUntilNextVerifyEmailOtpRetry,
  ] = React.useState('')

  const [sendEmailOtpErrorType, setSendEmailOtpErrorType] = React.useState<
    undefined | 'invalidEmail' | 'resendTimeout' | 'generic'
  >(undefined)
  const [verifyEmailOtpErrorType, setVerifyEmailOtpErrorType] = React.useState<
    | undefined
    | 'codeNoLongerValid'
    | 'revalidateTimeout'
    | 'codeIncorrect'
    | 'generic'
  >(undefined)
  const [isRedirecting, setIsRedirecting] = React.useState<boolean>(false)

  React.useEffect(() => {
    if (hint === 'social') {
      setLoginHint('social')

      if (target === 'google') {
        setTargetSSO('google')
      }
      if (target === 'facebook') {
        setTargetSSO('facebook')
      }
      if (target === 'twitter') {
        setTargetSSO('twitter')
      }
      if (target === 'tiktok') {
        setTargetSSO('tiktok')
      }
    }

    if (hint === 'email') {
      setLoginHint('email')
    }
  }, [hint, target])

  React.useEffect(() => {
    if (!enableCustodialSupport) {
      return
    }
    if (loginHint === 'social') {
      switch (targetSSO) {
        case 'facebook': {
          setIsRedirecting(true)
          window.location.href = '/login/social/facebook'
          break
        }
        case 'google': {
          setIsRedirecting(true)
          window.location.href = '/login/social/google'

          break
        }
        case 'twitter': {
          setIsRedirecting(true)
          window.location.href = '/login/social/twitter'

          break
        }
        case 'tiktok': {
          setIsRedirecting(true)
          window.location.href = '/login/social/tiktok'

          break
        }

        default:
          break
      }
    }
  }, [enableCustodialSupport, loginHint, targetSSO])

  /**
   * SendOtp Countdown Timer
   */
  React.useEffect(
    () =>
      createIntervalCountdown({
        timestampOfNextRetry: timestampOfNextSendEmailOtpRetry,
        clearState: () => {
          setFormattedTimeUntilNextSendEmailOtpRetry('')
          setSendEmailOtpErrorType(undefined)
        },
        setFormattedDuration: setFormattedTimeUntilNextSendEmailOtpRetry,
      }),
    [timestampOfNextSendEmailOtpRetry]
  )

  /**
   * VerifyOtp Countdown Timer
   */
  React.useEffect(
    () =>
      createIntervalCountdown({
        timestampOfNextRetry: timestampOfNextVerifyEmailOtpRetry,
        clearState: () => {
          setFormattedTimeUntilNextVerifyEmailOtpRetry('')

          if (
            verifyEmailOtpErrorType === 'codeIncorrect' ||
            verifyEmailOtpErrorType === 'revalidateTimeout'
          ) {
            // For other error types we want the error message to remain visible even after timer runs out
            setVerifyEmailOtpErrorType(undefined)
          }
        },
        setFormattedDuration: setFormattedTimeUntilNextVerifyEmailOtpRetry,
      }),
    [timestampOfNextVerifyEmailOtpRetry, verifyEmailOtpErrorType]
  )

  const sendEmailOtpErrorMessage = React.useMemo(() => {
    switch (sendEmailOtpErrorType) {
      case 'generic':
        return 'Something went wrong, please try again.'
      case 'invalidEmail':
        return 'Invalid email address.'
      case 'resendTimeout':
        return `Please wait ${formattedTimeUntilNextSendEmailOtpRetry} before requesting again.`
    }
  }, [sendEmailOtpErrorType, formattedTimeUntilNextSendEmailOtpRetry])

  const verifyEmailOtpErrorMessage = React.useMemo(() => {
    switch (verifyEmailOtpErrorType) {
      case 'codeIncorrect':
        return timestampOfNextVerifyEmailOtpRetry !== 0
          ? `Incorrect code entered. Please wait ${formattedTimeUntilNextVerifyEmailOtpRetry} before entering again.`
          : undefined
      case 'codeNoLongerValid':
        return 'Code is no longer valid, please request a new one.'
      case 'revalidateTimeout':
        return `Please wait ${formattedTimeUntilNextSendEmailOtpRetry} before entering code again.`
      case 'generic':
        return 'Something went wrong, please try again.'
    }
  }, [
    verifyEmailOtpErrorType,
    timestampOfNextVerifyEmailOtpRetry,
    formattedTimeUntilNextVerifyEmailOtpRetry,
    formattedTimeUntilNextSendEmailOtpRetry,
  ])

  const requestSendEmailOtp = React.useCallback(async () => {
    if (Date.now() < timestampOfNextSendEmailOtpRetry) return

    try {
      // A new otp warrants new retries, so we clear the old timeout
      setVerifyEmailOtpErrorType(undefined)
      setTimestampOfNextVerifyEmailOtpRetry(0)

      setSendEmailOtpErrorType(undefined)
      setTimestampOfNextSendEmailOtpRetry(0)

      setEmailOtpToVerify(emptyCodeArray)
      const validEmail = hush(t.Email.decode(email))

      if (validEmail == null) {
        setSendEmailOtpErrorType('invalidEmail')
        return
      }

      setIsLoading(true)

      const requestSendEmailOtpResponse = await fetch('/login/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const retryAfterHeader = parseInt(
        requestSendEmailOtpResponse.headers.get('Retry-After') ?? '0'
      )

      switch (requestSendEmailOtpResponse.status) {
        case 200: {
          setTimestampOfNextSendEmailOtpRetry(retryAfterHeader)
          setEmail(email)
          setIsEmailOtpSent(true)
          return
        }

        case 429: {
          setTimestampOfNextSendEmailOtpRetry(retryAfterHeader)
          setSendEmailOtpErrorType('resendTimeout')
          return
        }

        case 500:
        default: {
          setSendEmailOtpErrorType('generic')
          return
        }
      }
    } catch (e) {
      setSendEmailOtpErrorType('generic')
    } finally {
      setIsLoading(false)
    }
  }, [email, timestampOfNextSendEmailOtpRetry])

  const requestVerifyEmailOtp = React.useCallback(async () => {
    if (Date.now() < timestampOfNextVerifyEmailOtpRetry) return

    try {
      setIsLoading(true)
      setVerifyEmailOtpErrorType(undefined)
      setTimestampOfNextVerifyEmailOtpRetry(0)

      const otp = emailOtpToVerify.join('').toString()

      if (otp.length < OTP_CODE_MAX_LENGTH) {
        setIsLoading(false)
        setVerifyEmailOtpErrorType('codeIncorrect')
        return
      }

      const requestVerifyEmailOtpResponse = await fetch('/login/email/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      })
      const retryAfterHeader = parseInt(
        requestVerifyEmailOtpResponse.headers.get('Retry-After') ?? '0'
      )

      switch (requestVerifyEmailOtpResponse.status) {
        case 200: {
          const emailOtpVerifyResponseBodyR = t
            .type({ redirectTo: t.string })
            .decode(await requestVerifyEmailOtpResponse.json())

          if (E.isLeft(emailOtpVerifyResponseBodyR)) {
            setVerifyEmailOtpErrorType('generic')
            return
          }

          setIsRedirecting(true)
          window.location.href = emailOtpVerifyResponseBodyR.right.redirectTo
          return
        }

        case 401: {
          const emailOtpVerifyResponseBodyR = VerifyOtpResponse.decode(
            await requestVerifyEmailOtpResponse.json()
          )

          if (E.isRight(emailOtpVerifyResponseBodyR)) {
            setVerifyEmailOtpErrorType(
              emailOtpVerifyResponseBodyR.right.errorType
            )
            setTimestampOfNextVerifyEmailOtpRetry(retryAfterHeader)
          }
          return
        }

        case 500:
        default: {
          setVerifyEmailOtpErrorType('generic')
          return
        }
      }
    } catch (e) {
      setVerifyEmailOtpErrorType('generic')
    } finally {
      setIsLoading(false)
    }
  }, [email, emailOtpToVerify, timestampOfNextVerifyEmailOtpRetry])

  useKeyTrigger({
    key: 'Enter',
    onKeyDown: isEmailOtpSent ? requestVerifyEmailOtp : requestSendEmailOtp,
  })

  if (isLoading || isRedirecting) {
    return (
      <div className="page">
        <ProgressIndicator
          title={targetSSO && `Continue with ${targetSSO}`}
          text={targetSSO && 'Sign into your account in the pop-up'}
        />
      </div>
    )
  }

  if (isEmailOtpSent) {
    return (
      <div className="page">
        <VerifyOtp
          type="email"
          connectInfo={email}
          otp={emailOtpToVerify}
          setOtp={setEmailOtpToVerify}
          isLoading={isLoading}
          onSendNewCode={requestSendEmailOtp}
          onVerifyCode={requestVerifyEmailOtp}
          onCancel={() => {
            navigate(-1)
          }}
          // TODO: rename this
          formattedTimeUntilNextRetry={formattedTimeUntilNextSendEmailOtpRetry}
          errorMessage={verifyEmailOtpErrorMessage}
        />
      </div>
    )
  }

  return (
    <div className="page">
      <StyledContainer>
        <StyledContents>
          <h1>Continue with email</h1>
          <InputField
            fullWidth
            type="email"
            name="email"
            label="Enter your email address"
            value={email}
            error={sendEmailOtpErrorType != null}
            helperText={sendEmailOtpErrorMessage}
            sx={{
              '& .MuiOutlinedInput-root.Mui-error': {
                background: 'transparent',
              },
              '& .MuiOutlinedInput-root input:-webkit-autofill': {
                WebkitBoxShadow: '0 0 0 100px black inset !important',
              },
            }}
            onChange={(e) => {
              if (sendEmailOtpErrorMessage != null) {
                setSendEmailOtpErrorType(undefined)
              }
              setEmail(e.target.value)
            }}
          />
        </StyledContents>
        <StyledInputButtonContainer>
          <Button
            variant="outlined"
            onClick={() => {
              navigate(-1)
            }}
          >
            Back
          </Button>
          <Button
            variant="contained"
            onClick={requestSendEmailOtp}
            disabled={
              timestampOfNextSendEmailOtpRetry > Date.now() &&
              sendEmailOtpErrorType != null
            }
          >
            Continue
          </Button>
        </StyledInputButtonContainer>
      </StyledContainer>
    </div>
  )
}

const StyledContainer = styled('div', {
  display: 'flex',
  justifyContent: 'space-between',
  flexDirection: 'column',
  gap: '$extraLarge',
  width: '375px',
  height: '100%',
  border: '1px solid $colorQuaternary',
  borderRadius: '4px',
  padding: '$extraLarge',

  '@sm': {
    border: 'none',
  },
})

const StyledContents = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  gap: '48px',

  '& > h1': {
    fontFamily: '$ObjektivMk1XBold',
    fontSize: '$fontHead',
    fontWeight: 250,
    lineHeight: 1.2,
  },
})

const StyledInputButtonContainer = styled('div', {
  display: 'flex',
  alignItems: 'center',
  flexDirection: 'row',
  justifyContent: 'flex-end',
  paddingTop: '$extraLarge',
  gap: '$small',

  '& > button': {
    fontFamily: '$ObjektivMk1Medium',

    '@sm': {
      width: '100%',
    },
  },

  '@sm': {
    justifyContent: 'center',
    width: '100%',
  },
})
export default CustodialAuthPage
