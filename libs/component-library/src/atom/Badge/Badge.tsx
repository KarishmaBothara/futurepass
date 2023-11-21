import { Badge as MuiBadge, BadgeProps } from '@mui/material'

export interface FVBadgeProps extends BadgeProps {
  badgeSize?: number
  withIcon?: boolean
  iconStyle?: React.CSSProperties
}

export const Badge = ({
  badgeSize = 14,
  withIcon = false,
  iconStyle,
  ...props
}: FVBadgeProps) => {
  return (
    <MuiBadge
      {...props}
      slotProps={
        withIcon
          ? {
              badge: {
                style: {
                  padding: 0,
                  minWidth: badgeSize,
                  height: badgeSize,
                  top: badgeSize / 2,
                  right: badgeSize - 12,
                  ...iconStyle,
                },
              },
            }
          : undefined
      }
    />
  )
}

export default Badge
