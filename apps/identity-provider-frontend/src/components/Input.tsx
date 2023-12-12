import React from 'react'
import { styled } from '../styles'

type Props = {
  type: 'text' | 'email'
  value: string
  placeHolder?: string
  isError?: boolean
  allowSiblingEmails?: boolean
  setValue: (value: string) => void
  setErrorMessage: (error: string | null) => void
}

const Input = ({
  type,
  value,
  placeHolder,
  isError,
  setValue,
  allowSiblingEmails,
  setErrorMessage,
}: Props): JSX.Element => {
  const onChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (
        type === 'email' &&
        !allowSiblingEmails &&
        event.target.value.includes('+')
      ) {
        setErrorMessage('Email cannot contain +')
        return
      }
      setErrorMessage(null)
      setValue(event.target.value)
    },
    [type, allowSiblingEmails, setErrorMessage, setValue],
  )

  return (
    <StyledInput
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeHolder}
      isError={isError}
    />
  )
}

const StyledInput = styled('input', {
  fontFamily: '$ObjektivMk1Medium',
  width: '100%',
  border: '1px solid $colorTertiary',
  borderRadius: '2px',
  cursor: 'text',
  padding: '12px 55px 12px 12px',
  // lineHeight: 1.2,

  variants: {
    isError: {
      true: {
        background: '$grey800',
      },
    },
  },

  '&:hover': {
    borderColor: '$colorPrimary',
  },
  '&:focus': {
    borderColor: '$colorPrimary',
  },
})

export default Input
