import { Button, InputField } from '@futureverse/component-library'
import * as t from '@sylo/io-ts'
import { formatDuration, intervalToDuration } from 'date-fns'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { hush } from '../../common'
import { ProgressIndicator } from '../../components'
import Verify2faOtp from '../../components/Verify2faOtp'
import { useKeyTrigger } from '../../hooks'
import { styled } from '../../styles'

// TODO: Should be moved somewhere in the SDK because it's copied from the backend code
export const VerifyOtpResponse = t.type(
  {
    isVerified: t.boolean,
    errorType: t.union([
      t.undefined,
      t.literal('codeNoLongerValid'),
      t.literal('codeIncorrect'),
      t.literal('revalidateTimeout'),
    ]),
    action: t.union([t.literal('sendOtp'), t.literal('verifyOtp')]),
    timestampOfNextRetry: t.union([t.number, t.undefined]),
  },
  'VerifyOtpResponse'
)
type VerifyOtpResponse = t.TypeOf<typeof VerifyOtpResponse>

type Props = {
  enableCustodialSupport: boolean
}

// TODO: export it up
export const CODE_MAX_LENGTH = 6
const emptyCodeArray = Array.from({ length: CODE_MAX_LENGTH }, () => '')

const Custodial = ({ enableCustodialSupport }: Props): JSX.Element => {
  const navigate = useNavigate()
  const [URLSearchParams] = useSearchParams()
  const hint = URLSearchParams.get('hint')
  const target = URLSearchParams.get('target')

  const [loginHint, setLoginHint] = React.useState<
    'email' | 'social' | undefined
  >(undefined)
  const [targetSSO, setTargetSSO] = React.useState<
    'google' | 'facebook' | undefined
  >(undefined)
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
  const [email, setEmail] = React.useState('')
  const [isEmailOtpSent, setIsEmailOtpSent] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [emailOtpToVerify, setEmailOtpToVerify] =
    React.useState<string[]>(emptyCodeArray)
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
        default:
          break
      }
    }
  }, [enableCustodialSupport, loginHint, targetSSO])

  /**
   * SendOtp Countdown Timer
   */
  React.useEffect(() => {
    function updateRetryCountdown() {
      if (Date.now() >= timestampOfNextSendEmailOtpRetry) {
        setFormattedTimeUntilNextSendEmailOtpRetry('')
        setSendEmailOtpErrorType(undefined)
        clearInterval(retryCountdownInterval)
        return
      }

      const durationBetweenNowAndTimestamp = intervalToDuration({
        start: Date.now(),
        end: timestampOfNextSendEmailOtpRetry,
      })

      setFormattedTimeUntilNextSendEmailOtpRetry(
        formatDuration({
          days: durationBetweenNowAndTimestamp.days,
          hours: durationBetweenNowAndTimestamp.hours,
          minutes: durationBetweenNowAndTimestamp.minutes,
          seconds: durationBetweenNowAndTimestamp.seconds,
        })
      )
    }

    const retryCountdownInterval = setInterval(updateRetryCountdown, 1000)

    return () => clearInterval(retryCountdownInterval)
  }, [
    email,
    formattedTimeUntilNextSendEmailOtpRetry,
    timestampOfNextSendEmailOtpRetry,
  ])

  /**
   * VerifyOtp Countdown Timer
   */
  React.useEffect(() => {
    function updateRetryCountdown() {
      if (Date.now() >= timestampOfNextVerifyEmailOtpRetry) {
        setFormattedTimeUntilNextVerifyEmailOtpRetry('')
        setVerifyEmailOtpErrorType(undefined)
        clearInterval(retryCountdownInterval)
        return
      }

      const durationBetweenNowAndTimestamp = intervalToDuration({
        start: Date.now(),
        end: timestampOfNextVerifyEmailOtpRetry,
      })

      setFormattedTimeUntilNextVerifyEmailOtpRetry(
        formatDuration({
          days: durationBetweenNowAndTimestamp.days,
          hours: durationBetweenNowAndTimestamp.hours,
          minutes: durationBetweenNowAndTimestamp.minutes,
          seconds: durationBetweenNowAndTimestamp.seconds,
        })
      )
    }

    const retryCountdownInterval = setInterval(updateRetryCountdown, 1000)

    return () => clearInterval(retryCountdownInterval)
  }, [
    email,
    formattedTimeUntilNextVerifyEmailOtpRetry,
    timestampOfNextVerifyEmailOtpRetry,
  ])

  const onEmailSubmit = React.useCallback(async () => {
    if (Date.now() < timestampOfNextSendEmailOtpRetry) return

    try {
      // A new code warrants new retries, so we clear the old timeout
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

      const res = await fetch('/login/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      if (res.status === 200) {
        const emailOtpResponse = t
          .type({
            isOtpGenerated: t.boolean,
            action: t.union([t.literal('sendOtp'), t.literal('verifyOtp')]),
            timestampOfNextRetry: t.number,
          })
          .decode(await res.json())

        if (E.isRight(emailOtpResponse)) {
          setTimestampOfNextSendEmailOtpRetry(
            emailOtpResponse.right.timestampOfNextRetry
          )
          if (emailOtpResponse.right.isOtpGenerated) {
            setEmail(email)
            setIsEmailOtpSent(true)
          } else {
            setSendEmailOtpErrorType('resendTimeout')
            return
          }
        }
      }

      setSendEmailOtpErrorType('generic')
      return
    } catch (e) {
      // TODO: show error
      setSendEmailOtpErrorType('generic')
    } finally {
      setIsLoading(false)
    }
  }, [email, timestampOfNextSendEmailOtpRetry])

  const verifyEmail = React.useCallback(async () => {
    if (Date.now() < timestampOfNextVerifyEmailOtpRetry) return

    try {
      setIsLoading(true)
      setVerifyEmailOtpErrorType(undefined)
      const otp = emailOtpToVerify.join('').toString()

      if (otp.length < CODE_MAX_LENGTH) {
        setIsLoading(false)
        setVerifyEmailOtpErrorType('codeIncorrect')
        return
      }

      const emailOtpVerifyResponse = await fetch('/login/email/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      })

      // TODO: This is a mess, the response type is completely different if it's 200 or 401 or 429
      // Fix it!
      if (emailOtpVerifyResponse.status === 200) {
        const emailOtpVerifyResponseBodyR = t
          .type({ redirectTo: t.string })
          .decode(await emailOtpVerifyResponse.json())

        if (E.isLeft(emailOtpVerifyResponseBodyR)) {
          setVerifyEmailOtpErrorType('generic')
          return
        }

        setIsRedirecting(true)
        window.location.href = emailOtpVerifyResponseBodyR.right.redirectTo
      } else if (emailOtpVerifyResponse.status === 401) {
        const emailOtpVerifyResponseBodyR = VerifyOtpResponse.decode(
          await emailOtpVerifyResponse.json()
        )

        if (E.isRight(emailOtpVerifyResponseBodyR)) {
          setVerifyEmailOtpErrorType(
            emailOtpVerifyResponseBodyR.right.errorType
          )
          setTimestampOfNextVerifyEmailOtpRetry(
            emailOtpVerifyResponseBodyR.right.timestampOfNextRetry ?? 0
          )
        }
        return
      }
    } catch (e) {
      // TODO: show error
    } finally {
      setIsLoading(false)
    }
  }, [email, emailOtpToVerify, timestampOfNextVerifyEmailOtpRetry])

  const onVerifyOTP = React.useCallback(() => {
    if (verifyEmailOtpErrorType === 'codeNoLongerValid') {
      void onEmailSubmit()
    } else {
      void verifyEmail()
    }
  }, [verifyEmailOtpErrorType, onEmailSubmit, verifyEmail])

  useKeyTrigger({
    key: 'Enter',
    onKeyDown: isEmailOtpSent ? onVerifyOTP : onEmailSubmit,
  })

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
          ? `Incorrect one-time password entered. Please wait ${formattedTimeUntilNextVerifyEmailOtpRetry} before verifying again.`
          : undefined
      case 'codeNoLongerValid':
        return 'One-time password is no longer valid.'
      case 'revalidateTimeout':
        return `Please wait ${formattedTimeUntilNextSendEmailOtpRetry} before verifying again.`
      case 'generic':
        return 'Something went wrong, please try again.'
    }
  }, [
    verifyEmailOtpErrorType,
    timestampOfNextVerifyEmailOtpRetry,
    formattedTimeUntilNextVerifyEmailOtpRetry,
    formattedTimeUntilNextSendEmailOtpRetry,
  ])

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
        <Verify2faOtp
          type="email"
          connectInfo={email}
          otp={emailOtpToVerify}
          setOtp={setEmailOtpToVerify}
          isLoading={isLoading}
          sendNewCode={() => {
            void onEmailSubmit()
          }}
          onVerifyCode={onVerifyOTP}
          onCancel={() => {
            navigate(-1)
          }}
          // TODO: rename this
          retryRemainingTime={formattedTimeUntilNextSendEmailOtpRetry}
          verifyEmailOtpErrorMessage={verifyEmailOtpErrorMessage}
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
          <Button variant="contained" onClick={onEmailSubmit}>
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
export default Custodial
