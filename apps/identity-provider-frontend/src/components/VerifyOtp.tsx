import * as React from 'react'
import { keyframes, styled } from '../styles'
import Button from './Button'
import FutureverseLogo from './FutureverseLogo'
import Icon from './Icon'

export const CODE_MAX_LENGTH = 6

type Props = {
  code: string[]
  email: string
  isInvalidCode: boolean
  codeValidationError: string | null
  onClick: () => void
  sendNewCode: () => void
  setCode: React.Dispatch<React.SetStateAction<string[]>>
}

const VerifyOTP = ({
  email,
  code,
  codeValidationError = null,
  isInvalidCode,
  setCode,
  onClick,
}: Props): JSX.Element => {
  const isButtonDisabled = React.useMemo(() => {
    return code.filter((x) => x.trim() !== '').length < CODE_MAX_LENGTH
  }, [code])

  const onChange = React.useCallback(
    (idx: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value.trim()
      if (!/^\d+$/.test(value) && value !== '') {
        return
      }

      const newCode = [...code]
      newCode[idx] = value.slice(-1)
      setCode(newCode)

      if (value.length === CODE_MAX_LENGTH) {
        setCode(value.split(''))
      }

      if (value !== '') {
        // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- it is safe since we know that nextElementSibling exists and it is a html input element
        ;(event.target.nextElementSibling as HTMLInputElement | null)?.focus()
      }
    },
    [code, setCode],
  )

  const onKeyDown = React.useCallback(
    (idx: number) => (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Backspace' && !event.currentTarget.value) {
        const newCode = [...code]
        newCode[idx - 1] = ''
        setCode(newCode)

        // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- it is safe since we know that previousElementSibling exists and it is a html input element
        const previousInput = event.currentTarget
          .previousElementSibling as HTMLInputElement | null
        previousInput?.focus()
      }
    },
    [code, setCode],
  )

  return (
    <StyledContainer>
      <StyledTextContainer>
        <h1>Enter your one time password.</h1>
        <p>
          Enter the 6 digit code sent to {email} to activate your FuturePass.
        </p>
      </StyledTextContainer>

      <div>
        <StyledDigitInputContainer>
          {Array.from({ length: CODE_MAX_LENGTH }).map((_, index) => (
            <OneDigitInput
              key={index}
              value={code[index]?.toString()}
              type="number"
              onChange={onChange(index)}
              inputMode="numeric"
              autoComplete="one-time-code"
              isInvalidCode={codeValidationError != null}
              onKeyDown={onKeyDown(index)}
            />
          ))}
        </StyledDigitInputContainer>

        <StyledErrorMessageContainer
          isInvalidCode={codeValidationError != null}
        >
          <Icon icon="Info" size={12} />
          <p>{codeValidationError}</p>
        </StyledErrorMessageContainer>
      </div>

      <Button
        text={isInvalidCode ? 'Send new password' : 'Continue'}
        onClick={onClick}
        disabled={isButtonDisabled}
      />
      <FutureverseLogo />
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  flexDirection: 'column',
  flexContainerJustifyAlign: 'center',
  fontFamily: '$ObjektivMk1Thin',
  gap: '$extraLarge',

  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- css only
  animation: `${keyframes({
    '0%': { opacity: 0 },
    '100%': { opacity: 1 },
  })} 0.5s ease`,
})

const StyledTextContainer = styled('div', {
  flexDirection: 'column',
  flexContainerJustifyAlign: 'center',
  gap: '$small',
  textAlign: 'center',

  '& > h1': {
    fontSize: '$fontExtraLarge',
    lineHeight: 1.2,

    '@sm': {
      fontSize: '$fontLarge',
    },
  },

  '& > p': {
    color: '$colorTertiary',
    lineHeight: 1.48,
    maxWidth: '450px',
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

export default VerifyOTP
