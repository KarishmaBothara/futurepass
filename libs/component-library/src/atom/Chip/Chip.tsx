import { Chip as MuiChip, ChipProps } from '@mui/material'
import IconFont from '../IconFont/IconFont'

type Props = {
  label: string
  disabled?: boolean
  hasCheckIcon?: boolean
  hasDeleteIcon?: boolean
  onClick?: () => void
  onDelete?: () => void
}

export const Chip = ({
  label,
  hasCheckIcon,
  disabled,
  hasDeleteIcon,
  onClick,
  onDelete,
  sx,
  ...props
}: Props & ChipProps) => {
  return (
    <MuiChip
      icon={
        hasCheckIcon ? (
          <IconFont
            name="check_circle"
            style={{ paddingRight: 8 }}
            fontSize={16}
          />
        ) : undefined
      }
      variant={disabled ? 'outlined' : 'filled'}
      label={label}
      sx={{
        paddingLeft: hasCheckIcon ? '4px' : '10px',
        paddingRight: hasDeleteIcon ? '4px' : '10px',
        ...sx,
      }}
      onClick={onClick}
      onDelete={hasDeleteIcon ? onDelete : undefined}
      color="primary"
      disabled={disabled}
      deleteIcon={
        hasDeleteIcon ? <IconFont name="cancel" fontSize={16} /> : undefined
      }
      {...props}
    />
  )
}

export default Chip
