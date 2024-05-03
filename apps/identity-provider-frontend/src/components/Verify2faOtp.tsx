import * as React from 'react'
import { keyframes, styled } from '../styles'
import { Button, Icon } from '.'

export const CODE_MAX_LENGTH = 6

type Props = {
  type: 'phone' | 'email'
  otp: string[]
  isLoading: boolean
  connectInfo: string
  verifyEmailOtpErrorMessage: string | undefined
  retryRemainingTime: string
  areMaxAttemptsReached?: boolean
  onVerifyCode: () => void
  sendNewCode: () => void
  setOtp: React.Dispatch<React.SetStateAction<string[]>>
  onCancel: () => void
}

const Verify2faOtp = ({
  type,
  connectInfo,
  otp,
  isLoading,
  verifyEmailOtpErrorMessage,
  retryRemainingTime,
  areMaxAttemptsReached,
  onVerifyCode,
  sendNewCode,
  setOtp,
  onCancel,
}: Props): JSX.Element => {
  const [wasOtpReentered, setWasOtpReentered] = React.useState(false)

  const isOtpReadyToBeVerified = React.useMemo(() => {
    return (
      otp.filter((x) => x.trim() !== '').length < CODE_MAX_LENGTH ||
      areMaxAttemptsReached
    )
  }, [otp, areMaxAttemptsReached])

  const onChange = React.useCallback(
    (idx: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value.trim()
      if (!/^\d+$/.test(value) && value !== '') {
        return
      }

      const newCode = [...otp]
      newCode[idx] = value.slice(-1)
      setOtp(newCode)
      setWasOtpReentered(true)

      if (value.length === CODE_MAX_LENGTH) {
        setOtp(value.split(''))
      }

      if (value !== '') {
        // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- it is safe since we know that nextElementSibling exists and it is a html input element
        ;(event.target.nextElementSibling as HTMLInputElement | null)?.focus()
      }
    },
    [otp, setOtp]
  )

  const onKeyDown = React.useCallback(
    (idx: number) => (event: React.KeyboardEvent<HTMLInputElement>) => {
      const { key, currentTarget, metaKey, ctrlKey } = event

      // Check for a numeric value or if the ctrlKey/metaKey is held for paste
      const isNumericInput = /^\d$/.test(key)
      const isPaste = key === 'v' && (ctrlKey || metaKey)

      const isControlKey = [
        'Backspace',
        'ArrowLeft',
        'ArrowRight',
        'Tab',
        'Delete',
      ].includes(key)

      if (!isNumericInput && !isControlKey && !isPaste) {
        event.preventDefault()
        return
      }

      // Special handling for backspace
      if (key === 'Backspace' && currentTarget.value === '' && idx > 0) {
        const newCode = [...otp]
        newCode[idx - 1] = ''
        setOtp(newCode)
        // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- it is safe since we know that previousElementSibling exists and it is a html input element
        const previousInput = event.currentTarget
          .previousElementSibling as HTMLInputElement | null
        previousInput?.focus()
      }
    },
    [otp, setOtp]
  )

  React.useEffect(() => {
    if (!isOtpReadyToBeVerified && !isLoading && wasOtpReentered) {
      onVerifyCode()
      setWasOtpReentered(false)
    }
  }, [isOtpReadyToBeVerified, wasOtpReentered, isLoading, onVerifyCode])

  return (
    <StyledContainer>
      <StyledContents>
        <h1>
          {type === 'phone' ? 'SMS verification required' : 'Verify your email'}
        </h1>
        <p>Enter the 6 digit code sent to {connectInfo}</p>

        <div>
          <StyledDigitInputContainer>
            {Array.from({ length: CODE_MAX_LENGTH }).map((_, index) => (
              <OneDigitInput
                key={index}
                value={otp[index]?.toString()}
                type="number"
                onChange={onChange(index)}
                inputMode="numeric"
                autoComplete="one-time-code"
                isInvalidCode={verifyEmailOtpErrorMessage != null}
                onKeyDown={onKeyDown(index)}
              />
            ))}
          </StyledDigitInputContainer>

          <StyledErrorMessageContainer
            isInvalidCode={verifyEmailOtpErrorMessage != null}
          >
            <Icon icon="Info" size={12} />
            <p style={{ maxWidth: '300px' }}>{verifyEmailOtpErrorMessage}</p>
          </StyledErrorMessageContainer>
        </div>

        {!areMaxAttemptsReached && (
          <StyledResendButtonContainer>
            <p>
              Did not receive a code ?
              {type === 'email' && ' Please check junk email'}
            </p>
            <button onClick={sendNewCode} disabled={retryRemainingTime !== ''}>
              {retryRemainingTime !== ''
                ? `Resend code in ${retryRemainingTime}`
                : `Resend`}
            </button>{' '}
          </StyledResendButtonContainer>
        )}
      </StyledContents>
      <StyledInputButtonContainer>
        <Button
          buttonType="roundPrimary"
          text="Back"
          onClick={
            areMaxAttemptsReached ? () => window.history.back() : onCancel
          }
        />
      </StyledInputButtonContainer>
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  flexDirection: 'column',
  display: 'flex',
  fontFamily: '$ObjektivMk1Thin',
  gap: '$extraLarge',
  border: '1px solid $colorQuaternary',
  padding: '$extraLarge',
  borderRadius: '8px',

  '@sm': {
    border: 'none',
    height: '100%',
    justifyContent: 'space-between',
  },
})

const StyledContents = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  gap: '$extraLarge',

  '& > h1': {
    fontFamily: '$ObjektivMk1XBold',
    fontSize: '$fontHead',
  },

  '& > p': {
    color: '$colorTertiary',
    lineHeight: 1.48,
  },
})

const OneDigitInput = styled('input', {
  width: '48px',
  height: '48px',
  padding: '12px',
  border: '1px solid $colorPrimary',
  fontSize: '$fontMedium',
  textAlign: 'center',
  borderRadius: '2px',

  variants: {
    isInvalidCode: {
      true: {
        background: '$grey800',
      },
    },
  },

  '@sm': {
    width: '42px',
  },

  '&::-webkit-outer-spin-button': {
    '-webkit-appearance': 'none',
    margin: '0',
  },
  '&::-webkit-inner-spin-button': {
    '-webkit-appearance': 'none',
    margin: '0',
  },
  '&[type="number"]': {
    '-moz-appearance': 'textfield',
  },
})

const StyledErrorMessageContainer = styled('div', {
  flexContainerJustifyAlign: 'center',
  flexDirection: 'row',
  marginTop: '$normal',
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

const StyledDigitInputContainer = styled('div', {
  display: 'flex',
  gap: '10px',
  '@sm': {
    gap: '8px',
  },
})

const StyledResendButtonContainer = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-start',
  alignItems: 'flex-start',
  gap: '10px',
  '@sm': {
    gap: '8px',
  },
  color: '$colorTertiary',
  width: '100%',

  '& > button ': {
    fontFamily: '$ObjektivMk1Medium',
  },
})

const StyledInputButtonContainer = styled('div', {
  display: 'flex',

  '@sm': {
    width: '100%',
  },
})

export default Verify2faOtp
