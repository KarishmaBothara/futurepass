import { Button, InputField } from '@futureverse/component-library'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Icon, ProgressIndicator } from '..'
import { E164PhoneNumber, createIntervalCountdown } from '../../common'
import { useKeyTrigger } from '../../hooks'
import { keyframes, styled } from '../../styles'
import VerifyOtp from './VerifyOtp'

// TODO: This type is duplicated from IDP Backend - move to internal shared lib once we have it
/**
 * Used by the SmsOtpService which sends the OTPs.
 */
export const SendOtpResponse = t.type(
  {
    isOtpGenerated: t.boolean,
    timestampOfNextRetry: t.number,
  },
  'SendOtpResponse'
)
export type SendOtpResponse = t.TypeOf<typeof SendOtpResponse>

type Props = {
  eoa: string
}

export const CODE_MAX_LENGTH = 6
const emptyOtpArray = Array.from({ length: CODE_MAX_LENGTH }, () => '')

const SmsOtpPage = ({ eoa }: Props): JSX.Element => {
  const navigate = useNavigate()
  const [URLSearchParams] = useSearchParams()
  const nonce = URLSearchParams.get('nonce')

  const [phoneNumber, setPhoneNumber] = React.useState<string | null>(null)
  const [isSmsOtpSent, setIsSmsOtpSent] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [smsOtpToVerify, setSmsOtpToVerify] =
    React.useState<string[]>(emptyOtpArray)
  const [timestampOfNextSendSmsOtpRetry, setTimestampOfNextSendSmsOtpRetry] =
    React.useState(0)
  const [
    formattedTimeUntilNextSendSmsOtpRetry,
    setFormattedTimeUntilNextSendSmsOtpRetry,
  ] = React.useState('')
  const [sendSmsOtpErrorType, setSendSmsOtpErrorType] = React.useState<
    | undefined
    | 'invalidPhoneNumber'
    | 'maxAttemptsReached'
    | 'wrongCodeLength'
    | 'generic'
    | 'incorrectCode'
  >(undefined)

  /**
   * SendOtp Countdown Timer
   */
  React.useEffect(
    () =>
      createIntervalCountdown(
        timestampOfNextSendSmsOtpRetry,
        () => {
          setFormattedTimeUntilNextSendSmsOtpRetry('')
          setSendSmsOtpErrorType(undefined)
        },
        setFormattedTimeUntilNextSendSmsOtpRetry
      ),
    [timestampOfNextSendSmsOtpRetry]
  )

  const sendSmsOtpErrorMessage = React.useMemo(() => {
    switch (sendSmsOtpErrorType) {
      case 'generic':
        return 'Something went wrong, please try again.'
      case 'invalidPhoneNumber':
        return 'Invalid phone number, please use the +112345678 format.'
      case 'maxAttemptsReached':
        return 'Verification attempts maximum exceeded, please wait 10 minutes before trying again.'
      case 'wrongCodeLength':
        return 'Please enter 6-digit code.'
      case 'incorrectCode':
        return `Incorrect code entered, please try again.`
      default:
        return undefined
    }
  }, [sendSmsOtpErrorType])

  const submitPhoneNumber = React.useCallback(async () => {
    if (Date.now() < timestampOfNextSendSmsOtpRetry) return

    const phoneNumberR = E164PhoneNumber.decode(phoneNumber)
    if (E.isLeft(phoneNumberR)) {
      setSendSmsOtpErrorType('invalidPhoneNumber')
      return
    }

    try {
      setSendSmsOtpErrorType(undefined)
      setTimestampOfNextSendSmsOtpRetry(0)

      setSmsOtpToVerify(emptyOtpArray)

      setIsLoading(true)

      const res = await fetch(`${window.location.pathname}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber }),
      })

      switch (res.status) {
        case 200: {
          const smsOtpResponse = SendOtpResponse.decode(await res.json())
          if (E.isRight(smsOtpResponse)) {
            setIsSmsOtpSent(smsOtpResponse.right.isOtpGenerated)
            setPhoneNumber(phoneNumber)
            setTimestampOfNextSendSmsOtpRetry(
              smsOtpResponse.right.timestampOfNextRetry
            )
          } else {
            setSendSmsOtpErrorType('generic')
          }
          break
        }
        case 400: {
          setSendSmsOtpErrorType('invalidPhoneNumber')
          return
        }
        case 429: {
          setSendSmsOtpErrorType('maxAttemptsReached')
          break
        }
      }
    } catch (e) {
      setSendSmsOtpErrorType('generic')
    } finally {
      setIsLoading(false)
    }
  }, [timestampOfNextSendSmsOtpRetry, phoneNumber])

  const verifySmsOtp = React.useCallback(async () => {
    try {
      setIsLoading(true)
      setSendSmsOtpErrorType(undefined)
      const onetimePassword = smsOtpToVerify.join('').toString()

      if (onetimePassword.length < CODE_MAX_LENGTH) {
        setIsLoading(false)
        setSendSmsOtpErrorType('wrongCodeLength')
        return
      }

      const res = await fetch(`${window.location.pathname}/verify`, {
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
      })

      switch (res.status) {
        case 200: {
          const signInR = t
            .type({ redirectTo: t.string })
            .decode(await res.json())

          if (E.isLeft(signInR)) {
            setSendSmsOtpErrorType('generic')
            return
          }

          window.location.href = signInR.right.redirectTo
          return
        }
        case 401: {
          setIsLoading(false)
          setSendSmsOtpErrorType('incorrectCode')
          return
        }
        case 429: {
          setIsLoading(false)
          setSendSmsOtpErrorType('maxAttemptsReached')
          return
        }
        case 500: {
          setIsLoading(false)
          setSendSmsOtpErrorType('generic')
          return
        }
      }

      setIsLoading(false)
      setSendSmsOtpErrorType('generic')
      return
    } catch (e) {
      setSendSmsOtpErrorType('generic')
    }
  }, [phoneNumber, eoa, smsOtpToVerify, nonce, setIsLoading])

  useKeyTrigger({
    key: 'Enter',
    onKeyDown: isSmsOtpSent ? verifySmsOtp : submitPhoneNumber,
  })

  if (isLoading) {
    return <ProgressIndicator />
  }

  if (isSmsOtpSent && phoneNumber != null) {
    return (
      <VerifyOtp
        type="sms"
        otp={smsOtpToVerify}
        connectInfo={phoneNumber}
        errorMessage={sendSmsOtpErrorMessage}
        formattedTimeUntilNextRetry={formattedTimeUntilNextSendSmsOtpRetry}
        areMaxAttemptsReached={sendSmsOtpErrorType === 'maxAttemptsReached'}
        isLoading={isLoading}
        setOtp={setSmsOtpToVerify}
        onSendNewCode={submitPhoneNumber}
        onVerifyCode={verifySmsOtp}
        onCancel={() => {
          setIsSmsOtpSent(false)
        }}
      />
    )
  }

  return (
    <StyledContainer>
      <StyledContents>
        <h1>SMS verification required</h1>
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
          {formattedTimeUntilNextSendSmsOtpRetry !== '' &&
            `Resend code in ${formattedTimeUntilNextSendSmsOtpRetry}`}
        </p>
      </StyledContents>
      <StyledErrorMessageContainer
        isInvalidCode={sendSmsOtpErrorMessage != null}
      >
        <Icon icon="Info" size={12} />
        <p>{sendSmsOtpErrorMessage}</p>
      </StyledErrorMessageContainer>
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
          disabled={timestampOfNextSendSmsOtpRetry > Date.now()}
          onClick={() => {
            void submitPhoneNumber()
          }}
        >
          Next
        </Button>
      </StyledInputButtonContainer>
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  display: 'flex',
  justifyContent: 'space-between',
  flexDirection: 'column',
  gap: '$extraLarge',
  padding: '$extraLarge',
  width: '600px',
  fontFamily: '$ObjektivMk1Thin',
  border: '1px solid $colorQuaternary',
  borderRadius: '8px',

  '@sm': {
    height: '100%',
    border: 'none',
  },
})

const StyledContents = styled('section', {
  flexDirection: 'column',
  display: 'flex',
  fontFamily: '$ObjektivMk1Thin',
  gap: '$extraLarge',
  marginBlockEnd: '$normal',
  width: '100%',

  '& > h1': {
    fontFamily: '$ObjektivMk1XBold',
    fontSize: '$fontHead',
  },

  '& > p': {
    color: '$colorTertiary',
    fontSize: '$fontMedium',
    lineHeight: 1.48,

    '@sm': {
      maxWidth: '296px',
    },
  },
})

const StyledErrorMessageContainer = styled('div', {
  flexContainerJustifyAlign: 'center',
  alignSelf: 'baseline',
  flexDirection: 'row',
  marginTop: '-60px', // TODO: do this better
  fontSize: '$fontExtraSmall',
  gap: '$extraSmall',
  lineHeight: 1.48,
  variants: {
    isInvalidCode: {
      true: {
        // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- css only
        animation: `${keyframes({
          '0%': { transform: 'translateY(18px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        })} 0.5s ease`,
      },
      false: {
        display: 'none',
      },
    },
  },
})

const StyledInputButtonContainer = styled('div', {
  display: 'flex',
  alignItems: 'center',
  flexDirection: 'row',
  justifyContent: 'flex-end',
  gap: '$small',

  '& > button': {
    fontFamily: '$ObjektivMk1Medium',

    '@sm': {
      width: '100%',
    },
  },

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

export default SmsOtpPage
