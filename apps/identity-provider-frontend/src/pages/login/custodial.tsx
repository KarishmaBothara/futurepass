import { InputField, Button } from '@futureverse/component-library'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getOtpErrorMessage, hush } from '../../common'
import { CODE_MAX_LENGTH, ProgressIndicator } from '../../components'
import Verify2faOtp from '../../components/Verify2faOtp'
import { useKeyTrigger } from '../../hooks'
import { styled } from '../../styles'

type Props = {
  enableCustodialSupport: boolean
}

const emptyCodeArray = Array.from({ length: CODE_MAX_LENGTH }, () => '')

const Custodial = ({ enableCustodialSupport }: Props): JSX.Element => {
  const [loginHint, setLoginHint] = React.useState<
    'email' | 'social' | undefined
  >(undefined)
  const [targetSSO, setTargetSSO] = React.useState<
    'google' | 'facebook' | undefined
  >(undefined)

  const navigate = useNavigate()

  const [isOtpSentBtnDisabled, setIsOtpSentBtnDisabled] = React.useState(true)
  const [retryRemainingTime, setRetryRemainingTime] = React.useState(0)
  const [areMaxAttemptsReached, setAreMaxAttemptsReached] =
    React.useState(false)
  const [email, setEmail] = React.useState('')
  const [isOTPSent, setOtpSent] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [code, setCode] = React.useState<string[]>(emptyCodeArray)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [codeValidationError, setCodeValidationError] = React.useState<
    string | null
  >(null)
  const [URLSearchParams] = useSearchParams()

  const [isRedirecting, setIsRedirecting] = React.useState<boolean>(false)
  const hint = URLSearchParams.get('hint')
  const target = URLSearchParams.get('target')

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
    const validEmail = hush(t.Email.decode(email))

    if (retryRemainingTime > 0) {
      const timer = setTimeout(() => {
        setRetryRemainingTime(retryRemainingTime - 1)
      }, 1000)

      return () => {
        clearTimeout(timer)
      }
    } else {
      setIsOtpSentBtnDisabled(validEmail == null)
      return
    }
  }, [email, retryRemainingTime])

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

  const onEmailSubmit = React.useCallback(async () => {
    try {
      if (retryRemainingTime > 0) return
      setCodeValidationError(null)
      setCode(emptyCodeArray)
      setIsOtpSentBtnDisabled(true)
      const validEmail = hush(t.Email.decode(email))

      if (validEmail == null) {
        setErrorMessage('Invalid email address.')
        return
      }

      setLoading(true)
      const res = await fetch('/login/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })
      if (res.status === 200) {
        const emailOtpResponse = t
          .type({ isOtpGenerated: t.boolean, retryRemainingTime: t.number })
          .decode(await res.json())

        if (E.isRight(emailOtpResponse)) {
          if (emailOtpResponse.right.isOtpGenerated) {
            setEmail(email)
            setOtpSent(true)
            setRetryRemainingTime(emailOtpResponse.right.retryRemainingTime)
          } else {
            setErrorMessage(
              `Fail to send the one-time password, please retry in ${emailOtpResponse.right.retryRemainingTime} seconds`
            )
            return
          }
        }
      } else if (res.status === 429) {
        const signInR = t
          .type({ error: t.string, code: t.union([t.number, t.undefined]) })
          .decode(await res.json())

        if (E.isRight(signInR)) {
          setCodeValidationError(signInR.right.error)

          if (signInR.right.code === 60203) {
            setAreMaxAttemptsReached(true)
          }
        }
      }

      setErrorMessage(`Fail to send the one-time password, please try again`)
      return
    } catch (e) {
      // TODO: show error
    } finally {
      setLoading(false)
    }
  }, [
    email,
    retryRemainingTime,
    setOtpSent,
    setEmail,
    setCodeValidationError,
    setLoading,
  ])

  const verifyEmail = React.useCallback(async () => {
    try {
      setLoading(true)
      setCodeValidationError(null)
      const otp = code.join('').toString()

      if (otp.length < CODE_MAX_LENGTH) {
        setLoading(false)
        setCodeValidationError('Please enter 6-digit code')
        return
      }

      const signInRes = await fetch('/login/email/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      })

      if (signInRes.status === 200) {
        const signInR = t
          .type({ redirectTo: t.string })
          .decode(await signInRes.json())

        if (E.isLeft(signInR)) {
          setCodeValidationError(getOtpErrorMessage(signInR))
          return
        }

        setIsRedirecting(true)
        window.location.href = signInR.right.redirectTo
      } else if (signInRes.status === 429) {
        const signInR = t
          .type({ error: t.string, code: t.union([t.number, t.undefined]) })
          .decode(await signInRes.json())

        if (E.isRight(signInR)) {
          setCodeValidationError(signInR.right.error)

          if (signInR.right.code === 60202) {
            setAreMaxAttemptsReached(true)
          }
          return
        }
      } else if (signInRes.status === 401) {
        const signInR = t
          .type({ error: t.string, code: t.union([t.number, t.undefined]) })
          .decode(await signInRes.json())

        if (E.isRight(signInR)) {
          setCodeValidationError(signInR.right.error)
        }
        return
      }
    } catch (e) {
      // TODO: show error
    } finally {
      setLoading(false)
      setIsRedirecting(false)
      setOtpSent(false)
      setErrorMessage(null)
    }
  }, [email, code, setLoading, setCodeValidationError])

  const isInvalidCode = React.useMemo(() => {
    return (
      codeValidationError != null &&
      codeValidationError === 'Password is no longer valid'
    )
  }, [codeValidationError])

  const onVerifyOTP = React.useCallback(() => {
    if (isInvalidCode) {
      void onEmailSubmit()
    } else {
      void verifyEmail()
    }
  }, [verifyEmail, isInvalidCode, onEmailSubmit])

  useKeyTrigger({
    key: 'Enter',
    onKeyDown: isOTPSent ? onVerifyOTP : onEmailSubmit,
  })

  if (loading || isRedirecting) {
    return (
      <div className="page">
        <ProgressIndicator
          title={targetSSO && `Continue with ${targetSSO}`}
          text={targetSSO && 'Sign into your account in the pop-up'}
        />
      </div>
    )
  }

  if (isOTPSent) {
    return (
      <div className="page">
        <Verify2faOtp
          type="email"
          connectInfo={email}
          otp={code}
          setOtp={setCode}
          isLoading={loading}
          sendNewCode={() => {
            void onEmailSubmit()
          }}
          onVerifyCode={onVerifyOTP}
          onCancel={() => {
            navigate(-1)
          }}
          areMaxAttemptsReached={areMaxAttemptsReached}
          retryRemainingTime={retryRemainingTime}
          isOtpSentBtnDisabled={isOtpSentBtnDisabled}
          otpValidationError={codeValidationError}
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
            error={errorMessage != null}
            helperText={errorMessage}
            sx={{
              '& .MuiOutlinedInput-root.Mui-error': {
                background: 'transparent',
              },
            }}
            onChange={(e) => {
              if (errorMessage != null) {
                setErrorMessage(null)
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
