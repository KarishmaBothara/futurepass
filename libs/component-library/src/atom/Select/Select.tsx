import {
  Select as MuiSelect,
  SelectProps as MuiSelectProps,
  FormControl,
  FormHelperText,
  InputLabel,
} from '@mui/material'
import IconFont from '../IconFont/IconFont'

export interface SelectProps extends MuiSelectProps {
  helperText?: string
}

export const Select: React.FC<SelectProps> = ({
  label,
  helperText,
  children,
  variant,
  fullWidth,
  ...props
}) => {
  return (
    <FormControl variant={variant} fullWidth={fullWidth}>
      {label && <InputLabel htmlFor="my-input">{label}</InputLabel>}
      <MuiSelect
        fullWidth={fullWidth}
        label={label}
        IconComponent={(iconProps: any) => (
          <IconFont name="expand_more" fontSize={16} {...iconProps} />
        )}
        {...props}
      >
        {children}
      </MuiSelect>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  )
}

export default Select
