import { SxProps, Theme, styled, Fade, Grow } from '@mui/material'
import {
  CSSProperties,
  FC,
  PropsWithChildren,
  useCallback,
  useState,
} from 'react'

import { IconFont } from '../../atom/IconFont/IconFont'
import { Tooltip } from '../../atom/Tooltip/Tooltip'
import { Typography } from '../../atom/Typography/Typography'

export type CopyButtonProps = {
  value: string
  color?: string
  didCopy?: boolean
  onlyIconChange?: boolean
  sx?: SxProps<Theme>
  showTooltip?: boolean
  height?: CSSProperties['height']
  onBypass?: () => void
}

const StyledContainer = styled('div')`
  display: flex;
  align-items: center;
  cursor: pointer;
`

const StyledContext = styled('div')`
  display: flex;
  flex-direction: row;
  gap: 0.5rem;
  overflow: hidden;
`

export const CopyButton: FC<PropsWithChildren<CopyButtonProps>> = ({
  value,
  children,
  color,
  sx,
  onBypass,
  didCopy = false,
  showTooltip = false,
  onlyIconChange = false,
  height = 24,
}) => {
  const [copying, setCopying] = useState(false)

  const isCopying = copying || didCopy

  const copyAddress = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation()

      if (onBypass != null) {
        onBypass()
      } else {
        void navigator.clipboard.writeText(value)
        if (!copying) {
          setCopying(true)
          setTimeout(() => {
            setCopying(false)
          }, 3000)
        }
      }
    },
    [onBypass, value, copying],
  )

  return (
    <StyledContainer style={{ height }} onClick={copyAddress}>
      {isCopying && !onlyIconChange ? (
        <Grow in>
          <StyledContext sx={sx}>
            <Typography variant="caption" color="text.secondary">
              Copied!
            </Typography>
            <IconFont name="check_circle" fontSize={20} color={color} />
          </StyledContext>
        </Grow>
      ) : (
        <Fade in>
          <StyledContext sx={{ minWidth: 0, marginRight: '0.5rem', ...sx }}>
            {children}
            {showTooltip ? (
              <Tooltip title={isCopying ? ' Copied' : 'Copy'} placement="top">
                <IconFont
                  name={isCopying ? 'check_circle' : 'content_copy'}
                  fontSize={20}
                  color={color}
                />
              </Tooltip>
            ) : (
              <IconFont
                name={isCopying ? 'check_circle' : 'content_copy'}
                fontSize={20}
                color={color}
              />
            )}
          </StyledContext>
        </Fade>
      )}
    </StyledContainer>
  )
}

export default CopyButton
