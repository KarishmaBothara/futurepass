import React from 'react'
import IconButton from '../../atom/Button/IconButton'
import IconFont from '../../atom/IconFont/IconFont'

interface SwitchIconButtonProps {
  selected?: boolean
  className?: string
  onSwitch: (isOn: boolean) => void
}

export const SwitchIconButton: React.FC<SwitchIconButtonProps> = ({
  selected = false,
  onSwitch,
  ...props
}) => {
  return (
    <IconButton
      style={{ minWidth: 24, height: 24 }}
      onClick={(e) => {
        e.stopPropagation()
        onSwitch(!selected)
      }}
      {...props}
    >
      <IconFont name={selected ? 'remove' : 'add'} fontSize={20} />
    </IconButton>
  )
}

export default SwitchIconButton
