import { TextField, TextFieldProps, IconButton } from '@mui/material';
import * as React from 'react';

import { IconFont } from '../IconFont/IconFont';

interface VisibilityIconProps {
  visible: boolean;
  clickHandler: () => void;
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
  );
};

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
    event.preventDefault();
  }
};

interface InputFieldProps {
  isNumeric?: boolean;
  integerOnly?: boolean;
}

export const InputField: React.FC<TextFieldProps & InputFieldProps> = ({
  value,
  type = 'text',
  isNumeric,
  integerOnly,
  InputProps,
  onKeyDown,
  ...props
}) => {
  const textFieldRef = React.useRef<HTMLInputElement>(null);
  const [visible, setVisible] = React.useState(false);

  //Disable scrolling changing number inputs
  React.useEffect(() => {
    const element = textFieldRef.current;
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
    };
    element?.addEventListener('wheel', handleWheel);

    return () => {
      element?.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return (
    <TextField
      ref={textFieldRef}
      value={value}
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
        onKeyDown?.(event);
        if (type === 'number' && isNumeric) {
          preventNonNumericKeyDown(event, integerOnly);
        }
      }}
      {...props}
      onWheel={(event) => event.currentTarget.blur()}
    />
  );
};

export default InputField;
