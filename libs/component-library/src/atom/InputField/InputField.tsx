import { TextField, TextFieldProps, IconButton } from '@mui/material'
import * as React from 'react'
import { IconFont } from '../IconFont/IconFont'

interface VisibilityIconProps {
  visible: boolean
  clickHandler: () => void
}

const VisibilityIcon: React.FC<VisibilityIconProps> = ({
  visible,
  clickHandler,
}) => {
  return (
    <IconButton onClick={clickHandler}>
      <IconFont
        name={visible ? 'visibility' : 'visibility_off'}
        color="primary.main"
      />
    </IconButton>
  )
}

const preventNonNumericKeyDown = (
  event: React.KeyboardEvent<HTMLInputElement>,
  isIntegerOnly = false
) => {
  if (
    event.key === 'e' ||
    event.key === '-' ||
    event.key === '+' ||
    (isIntegerOnly && event.key === '.')
  ) {
    event.preventDefault()
  }
}

const THOUSANDS_SEPARATOR = /\B(?=(\d{3})+(?!\d))/g
// Format the number with commas in the integer part only, if applicable
export function formatNumberWithCommas(
  value: unknown,
  isNumeric?: boolean
): unknown {
  if (isNumeric && (typeof value === 'number' || typeof value === 'string')) {
    const str = value.toString()
    if (str.includes('.')) {
      const parts = str.split('.')
      if (parts[0]) {
        parts[0] = parts[0].replace(THOUSANDS_SEPARATOR, ',')
      }
      return parts.join('.')
    } else {
      return str.replace(THOUSANDS_SEPARATOR, ',')
    }
  }
  return value
}

interface InputFieldProps {
  isNumeric?: boolean
  integerOnly?: boolean
}

/**  Ensure not to pass the type 'number' to the InputField. If you intend to use it for numerical input, such as entering an amount,
 make sure to set isNumeric to true. Using the number type directly may cause issues with the thousandSeparator functionality. */
export const InputField: React.FC<TextFieldProps & InputFieldProps> = ({
  value,
  type = 'text',
  isNumeric,
  integerOnly,
  InputProps,
  onKeyDown,
  ...props
}) => {
  const textFieldRef = React.useRef<HTMLInputElement>(null)
  const [visible, setVisible] = React.useState(false)

  //Disable scrolling changing number inputs
  React.useEffect(() => {
    const element = textFieldRef.current
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
    }
    element?.addEventListener('wheel', handleWheel)

    return () => {
      element?.removeEventListener('wheel', handleWheel)
    }
  }, [])

  return (
    <TextField
      ref={textFieldRef}
      value={formatNumberWithCommas(value, isNumeric)}
      InputProps={{
        ...InputProps,
        type: type === 'password' && visible ? 'text' : type,
        endAdornment: type === 'password' && (
          <VisibilityIcon
            visible={visible}
            clickHandler={() => setVisible(!visible)}
          />
        ),
      }}
      onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(event)
        if (isNumeric) {
          preventNonNumericKeyDown(event, integerOnly)
        }
      }}
      {...props}
      onWheel={event => event.currentTarget.blur()}
    />
  )
}

export default InputField
