import { Button, InputField } from '@futureverse/component-library'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon, ProgressIndicator } from '..'
import { E164PhoneNumber, createIntervalCountdown } from '../../common'
import { useKeyTrigger } from '../../hooks'
import { keyframes, styled } from '../../styles'
import CountryCodeSelect from './CountryCodeSelect'
import VerifyOtp from './VerifyOtp'

// TODO: This type is adapted from IDP Backend - move to internal shared lib once we have it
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
  const [selectedCountryCode, setSelectedCountryCode] =
    React.useState<string>('64')
  const [countryCodeAndPhoneNumber, setCountryCodeAndPhoneNumber] =
    React.useState<string>(`+${selectedCountryCode}${phoneNumber}`)

  const onPhoneNumberChange = React.useCallback((ip: string) => {
    if (!/^\d{1,13}$/.test(ip)) {
      setSendSmsOtpErrorType('invalidPhoneNumber')
    } else {
      setSendSmsOtpErrorType(undefined)
    }
    setPhoneNumber(ip)
  }, [])

  /**
   * SendOtp Countdown Timer
   */
  React.useEffect(
    () =>
      createIntervalCountdown({
        timestampOfNextRetry: timestampOfNextSendSmsOtpRetry,
        clearState: () => {
          setFormattedTimeUntilNextSendSmsOtpRetry('')
          setSendSmsOtpErrorType(undefined)
        },
        setFormattedDuration: setFormattedTimeUntilNextSendSmsOtpRetry,
      }),
    [timestampOfNextSendSmsOtpRetry]
  )

  React.useEffect(() => {
    setCountryCodeAndPhoneNumber(`+${selectedCountryCode}${phoneNumber}`)
  }, [selectedCountryCode, phoneNumber])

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

  const requestSendSmsOtp = React.useCallback(async () => {
    if (sendSmsOtpErrorType === 'invalidPhoneNumber') {
      return
    }

    if (Date.now() < timestampOfNextSendSmsOtpRetry) return

    const phoneNumberR = E164PhoneNumber.decode(countryCodeAndPhoneNumber)
    if (E.isLeft(phoneNumberR)) {
      setSendSmsOtpErrorType('invalidPhoneNumber')
      return
    }

    try {
      setSendSmsOtpErrorType(undefined)
      setTimestampOfNextSendSmsOtpRetry(0)

      setSmsOtpToVerify(emptyOtpArray)

      setIsLoading(true)

      const requestSendSmsOtpResponse = await fetch(
        `${window.location.pathname}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ phoneNumber: countryCodeAndPhoneNumber }),
        }
      )
      const retryAfterHeader = parseInt(
        requestSendSmsOtpResponse.headers.get('Retry-After') ?? '0'
      )

      switch (requestSendSmsOtpResponse.status) {
        case 200: {
          setTimestampOfNextSendSmsOtpRetry(retryAfterHeader)
          setPhoneNumber(phoneNumber)
          setIsSmsOtpSent(true)
          return
        }

        case 400: {
          const requestSendSmsOtpResponseR = t
            .type({
              error: t.literal('Invalid phone number'),
            })
            .decode(requestSendSmsOtpResponse)

          if (E.isRight(requestSendSmsOtpResponseR)) {
            setSendSmsOtpErrorType('invalidPhoneNumber')
          } else {
            setSendSmsOtpErrorType('generic')
          }
          return
        }

        case 429: {
          setTimestampOfNextSendSmsOtpRetry(retryAfterHeader)
          setSendSmsOtpErrorType('maxAttemptsReached')
          return
        }

        default: {
          setSendSmsOtpErrorType('generic')
          return
        }
      }
    } catch (e) {
      setSendSmsOtpErrorType('generic')
    } finally {
      setIsLoading(false)
    }
  }, [timestampOfNextSendSmsOtpRetry, countryCodeAndPhoneNumber, phoneNumber])

  const requrestVerifySmsOtp = React.useCallback(async () => {
    try {
      setIsLoading(true)
      setSendSmsOtpErrorType(undefined)
      const otp = smsOtpToVerify.join('').toString()

      if (otp.length < CODE_MAX_LENGTH) {
        setIsLoading(false)
        setSendSmsOtpErrorType('wrongCodeLength')
        return
      }

      const requestVerifySmsOtpResponse = await fetch(
        `${window.location.pathname}/verify`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phoneNumber: countryCodeAndPhoneNumber,
            otp,
            eoa,
          }),
        }
      )
      const retryAfterHeader = parseInt(
        requestVerifySmsOtpResponse.headers.get('Retry-After') ?? '0'
      )

      switch (requestVerifySmsOtpResponse.status) {
        case 200: {
          const requestVerifySmsOtpResponseR = t
            .type({ redirectTo: t.string })
            .decode(await requestVerifySmsOtpResponse.json())

          if (E.isLeft(requestVerifySmsOtpResponseR)) {
            setSendSmsOtpErrorType('generic')
            return
          }

          window.location.href = requestVerifySmsOtpResponseR.right.redirectTo
          return
        }

        case 401: {
          setIsLoading(false)
          setSendSmsOtpErrorType('incorrectCode')
          return
        }

        case 429: {
          setIsLoading(false)
          setTimestampOfNextSendSmsOtpRetry(retryAfterHeader)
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
  }, [smsOtpToVerify, countryCodeAndPhoneNumber, eoa])

  useKeyTrigger({
    key: 'Enter',
    onKeyDown: isSmsOtpSent ? requrestVerifySmsOtp : requestSendSmsOtp,
  })

  if (isLoading) {
    return <ProgressIndicator />
  }

  if (isSmsOtpSent && phoneNumber != null) {
    return (
      <VerifyOtp
        type="sms"
        otp={smsOtpToVerify}
        connectInfo={countryCodeAndPhoneNumber}
        errorMessage={sendSmsOtpErrorMessage}
        formattedTimeUntilNextRetry={formattedTimeUntilNextSendSmsOtpRetry}
        areMaxAttemptsReached={sendSmsOtpErrorType === 'maxAttemptsReached'}
        isLoading={isLoading}
        setOtp={setSmsOtpToVerify}
        onSendNewCode={requestSendSmsOtp}
        onVerifyCode={requrestVerifySmsOtp}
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
          <CountryCodeSelect
            selectedCountryCode={selectedCountryCode}
            setSelectedCountryCode={setSelectedCountryCode}
            sx={{ paddingLeft: 0, maxWidth: '120px' }}
          />
          <InputField
            sx={{ flex: 1 }}
            type="text"
            value={phoneNumber ?? ''}
            autoFocus
            color="info"
            label="Phone number"
            error={sendSmsOtpErrorType === 'invalidPhoneNumber'}
            onChange={(e) => {
              onPhoneNumberChange(e.target.value)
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
          disabled={
            !E164PhoneNumber.is(countryCodeAndPhoneNumber) ||
            sendSmsOtpErrorType === 'invalidPhoneNumber'
          }
          onClick={() => {
            void requestSendSmsOtp()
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
