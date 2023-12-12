import { Tooltip as MuiTooltip, TooltipProps } from '@mui/material'
import * as React from 'react'

type Props = {
  children: React.ReactElement | React.ReactElement[]
  color?: string
}

const WrapperComponent = React.forwardRef<HTMLDivElement, Props>(
  function MyComponent(tooltipProps, ref) {
    const { children, color, ...props } = tooltipProps
    //  Spread the props to the underlying DOM element.
    return (
      <div {...props} className={`truncate ${color || ''}`} ref={ref}>
        {children}
      </div>
    )
  },
)

export const Tooltip = ({ children, ...props }: Props & TooltipProps) => {
  return (
    <MuiTooltip {...props}>
      <WrapperComponent color={props.color}>{children}</WrapperComponent>
    </MuiTooltip>
  )
}

export default Tooltip
