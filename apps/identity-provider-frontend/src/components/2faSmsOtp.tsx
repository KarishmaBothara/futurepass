import { InputField } from '@futureverse/component-library'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { useSearchParams } from 'react-router-dom'
import { getOtpErrorMessage, E164PhoneNumber, hush } from '../common'
import { useKeyTrigger } from '../hooks'
import { styled } from '../styles'
import TwoFactorAuthSMSVerifyOTP from './Verify2faOtp'
import { Button, ProgressIndicator, FuturePassInfo, CODE_MAX_LENGTH } from '.'

type Props = {
  eoa: string
}

const emptyOtpArray = Array.from({ length: CODE_MAX_LENGTH }, () => '')

const TwoFactorAuthSMSLogin = ({ eoa }: Props): JSX.Element => {
  const [URLSearchParams] = useSearchParams()
  const [phoneNumber, setPhoneNumber] = React.useState<string | null>(null)
  const [isOtpSent, setIsOtpSent] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [otp, setOtp] = React.useState<string[]>(emptyOtpArray)
  const [otpValidationError, setOtpValidationError] = React.useState<
    string | null
  >(null)
  const [isInfoVisible, setIsInfoVisible] = React.useState<boolean>(false)

  const [isOtpSentBtnDisabled, setIsOtpSentBtnDisabled] = React.useState(true)
  const [retryRemainingTime, setRetryRemainingTime] = React.useState(0)
  const [areMaxAttemptsReached, setAreMaxAttemptsReached] =
    React.useState(false)

  const nonce = React.useMemo(() => {
    return URLSearchParams.get('nonce')
  }, [URLSearchParams])

  const onPhoneNumberSubmit = React.useCallback(async () => {
    try {
      setOtpValidationError(null)
      setOtp(emptyOtpArray)

      setIsOtpSentBtnDisabled(true)
      setIsLoading(true)

      const res = await fetch(`${window.location.pathname}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber }),
      })

      if (res.status === 200) {
        const smsOtpResponse = t
          .type({ isOtpGenerated: t.boolean, retryRemainingTime: t.number })
          .decode(await res.json())
        if (E.isRight(smsOtpResponse)) {
          setIsOtpSent(smsOtpResponse.right.isOtpGenerated)
          setPhoneNumber(phoneNumber)
          setRetryRemainingTime(smsOtpResponse.right.retryRemainingTime)
        }
      } else if (res.status === 429) {
        const signInR = t
          .type({ error: t.string, code: t.union([t.number, t.undefined]) })
          .decode(await res.json())

        if (E.isRight(signInR)) {
          setOtpValidationError(signInR.right.error)

          if (signInR.right.code === 60203) {
            setAreMaxAttemptsReached(true)
          }
        }
      }
    } catch (e) {
      if (e instanceof Error) {
        setOtpValidationError(e.message)
      } else {
        setOtpValidationError('unexpected error')
      }
    } finally {
      setIsLoading(false)
    }
  }, [
    phoneNumber,
    setIsOtpSent,
    setPhoneNumber,
    setOtpValidationError,
    setIsLoading,
    setRetryRemainingTime,
  ])

  const verifySmsOtp = React.useCallback(async () => {
    try {
      setIsLoading(true)
      setOtpValidationError(null)
      const onetimePassword = otp.join('').toString()

      if (onetimePassword.length < CODE_MAX_LENGTH) {
        setIsLoading(false)
        setOtpValidationError('Please enter 6-digit code')
        return
      }

      const res = await fetch(
        // `${identityProviderBackendUrl}/login/2fa/otp/sms/verify`,
        `${window.location.pathname}/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phoneNumber,
            otp: onetimePassword,
            eoa,
            nonce,
          }),
        }
      )

      if (res.status === 200) {
        const signInR = t
          .type({ redirectTo: t.string })
          .decode(await res.json())

        if (E.isLeft(signInR)) {
          setOtpValidationError(getOtpErrorMessage(signInR))
          return
        }

        window.location.href = signInR.right.redirectTo
        return
      } else if (res.status === 429) {
        setIsLoading(false)
        const signInR = t
          .type({ error: t.string, code: t.union([t.number, t.undefined]) })
          .decode(await res.json())

        if (E.isRight(signInR)) {
          setOtpValidationError(signInR.right.error)

          if (signInR.right.code === 60202) {
            setAreMaxAttemptsReached(true)
          }
          return
        }
      }

      setIsLoading(false)
      setOtpValidationError('Internal Server Error, please try again')
      return
    } catch (e) {
      if (e instanceof Error) {
        setOtpValidationError(e.message)
      } else {
        setOtpValidationError('unexpected error')
      }
    }
  }, [phoneNumber, eoa, otp, nonce, setIsLoading, setOtpValidationError])

  const onVerifyOtp = React.useCallback(() => {
    if (otpValidationError != null) {
      void onPhoneNumberSubmit()
    } else {
      void verifySmsOtp()
    }
  }, [verifySmsOtp, otpValidationError, onPhoneNumberSubmit])

  React.useEffect(() => {
    setOtpValidationError(null)
  }, [otp])

  useKeyTrigger({
    key: 'Enter',
    onKeyDown: isOtpSent ? onVerifyOtp : onPhoneNumberSubmit,
  })

  React.useEffect(() => {
    const validPhoneNumber = hush(E164PhoneNumber.decode(phoneNumber))
    if (retryRemainingTime > 0) {
      const timer = setTimeout(() => {
        setRetryRemainingTime(retryRemainingTime - 1)
      }, 1000)

      return () => {
        clearTimeout(timer)
      }
    } else {
      setIsOtpSentBtnDisabled(validPhoneNumber == null)
      return
    }
  }, [phoneNumber, retryRemainingTime])

  if (isInfoVisible) {
    return (
      <FuturePassInfo onClick={() => setIsInfoVisible((state) => !state)} />
    )
  }

  if (isLoading) {
    return <ProgressIndicator />
  }

  if (isOtpSent && phoneNumber != null) {
    return (
      <TwoFactorAuthSMSVerifyOTP
        type="phone"
        otp={otp}
        connectInfo={phoneNumber}
        otpValidationError={otpValidationError}
        retryRemainingTime={retryRemainingTime}
        isOtpSentBtnDisabled={isOtpSentBtnDisabled}
        areMaxAttemptsReached={areMaxAttemptsReached}
        isLoading={isLoading}
        setOtp={setOtp}
        sendNewCode={() => {
          void onPhoneNumberSubmit()
        }}
        onVerifyCode={onVerifyOtp}
        onCancel={() => {
          setIsOtpSent(false)
        }}
      />
    )
  }

  return (
    <StyledContainer>
      <h3>SMS verification required</h3>
      <StyledContents>
        <>
          <p>
            We require an extra verification step when an empty web3 address is
            used to create a FuturePass
          </p>

          <StyledPhoneInputContainer>
            <InputField
              sx={{ flex: 1 }}
              type="text"
              value={phoneNumber ?? ''}
              autoFocus
              color="info"
              label="Phone number"
              helperText="Please include your country code eg. +112345678"
              onChange={(e) => {
                setPhoneNumber(e.target.value)
              }}
            />
          </StyledPhoneInputContainer>
          <p>
            {retryRemainingTime > 0 &&
              `Resend code in ${retryRemainingTime} seconds`}
          </p>
        </>
      </StyledContents>
      <StyledInputButtonContainer>
        <Button
          buttonType="roundPrimary"
          text="Back"
          onClick={() => {
            window.history.back()
          }}
        />
        <Button
          buttonType="roundPrimary"
          text="Next"
          color={isOtpSentBtnDisabled ? 'colorSecondary' : 'colorBrand'}
          backgroundColor={
            isOtpSentBtnDisabled ? 'transparent' : 'colorPrimary'
          }
          disabled={isOtpSentBtnDisabled}
          onClick={() => {
            void onPhoneNumberSubmit()
          }}
        />
      </StyledInputButtonContainer>
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  display: 'flex',
  justifyContent: 'space-between',
  flexDirection: 'column',
  gap: '$extraLarge',
  paddingInline: '48px',
  fontFamily: '$ObjektivMk1Thin',
  border: '1px solid $colorQuaternary',
  borderRadius: '8px',
  paddingBlock: '$extraLarge',

  '& > h3': {
    fontFamily: '$ObjektivMk1XBold',
  },

  '@sm': {
    paddingInline: 'unset',
    border: 'none',
  },
})

const StyledContents = styled('section', {
  flexDirection: 'column',
  flexContainerJustifyAlign: 'center',
  fontFamily: '$ObjektivMk1Thin',
  gap: '$extraLarge',
  marginBlockEnd: '$normal',
  width: '100%',

  '& > p': {
    color: '$colorTertiary',
    fontSize: '$fontMedium',
    lineHeight: 1.48,

    '@sm': {
      maxWidth: '296px',
    },
  },
})

const StyledInputButtonContainer = styled('div', {
  display: 'flex',
  alignItems: 'center',
  flexDirection: 'row',
  justifyContent: 'flex-end',
  gap: '$small',

  '@sm': {
    width: '100%',
  },
})

const StyledPhoneInputContainer = styled('div', {
  display: 'flex',
  justifyContent: 'stretch',
  gap: '$normal',
  width: '100%',

  '@sm': {
    flexDirection: 'column',
  },
})

export default TwoFactorAuthSMSLogin
