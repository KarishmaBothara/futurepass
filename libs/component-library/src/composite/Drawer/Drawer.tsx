import { DrawerProps, Drawer as MuiDrawer, Divider, Box } from '@mui/material'
import React from 'react'
import { IconButton } from '../../atom/Button/IconButton'
import { IconFont } from '../../atom/IconFont/IconFont'
import { Typography } from '../../atom/Typography/Typography'

type Props = {
  open: boolean
  onClose?: () => void
  title?: string
  content: React.ReactNode
  buttonsBar: React.ReactNode
  HeaderContents?: React.ReactNode
  hasTopDivider?: boolean
  hasBottomDivider?: boolean
  hasBottomButtons?: boolean
}

export const Drawer = ({
  open,
  title,
  content,
  buttonsBar,
  HeaderContents,
  hasTopDivider,
  hasBottomDivider,
  hasBottomButtons,
  onClose,
  ...props
}: Props & DrawerProps): JSX.Element => {
  return (
    <Box
      sx={
        open
          ? {
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              zIndex: 50,
              backgroundColor: 'rgba(0, 0, 0, 0.85)',
              backdropFilter: 'blur(4px)',
            }
          : {}
      }
    >
      <MuiDrawer open={open} onClose={onClose} variant="persistent" {...props}>
        <Box
          display="flex"
          flexDirection="column"
          gap={hasTopDivider ? 2 : 4}
          sx={{
            width: { xs: '100vw', md: '530px' },
            height: { xs: '100vh', md: '100%' },
          }}
        >
          <Box
            display="flex"
            flexDirection="column"
            sx={{
              px: { xs: 3, md: 4 },
              pt: { xs: 3, md: 4 },
              pd: { xs: 2, md: 3 },
            }}
          >
            <Box
              display="flex"
              alignItems={'center'}
              sx={{
                position: 'relative',
                height: 48,
              }}
            >
              {HeaderContents}
              {onClose != null && (
                <IconButton
                  variant="text"
                  color="primary"
                  onClick={onClose}
                  sx={{
                    display: 'flex',
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    alignSelf: 'flex-end',
                    width: 3,
                    p: 0,
                  }}
                >
                  <IconFont name="close" fontSize={24} />
                </IconButton>
              )}
            </Box>
            {title && <Typography variant="h3">{title}</Typography>}
          </Box>
          {hasTopDivider && <Divider />}
          <Box
            sx={{
              position: 'relative',
              overflowY: 'auto',
              height: 'auto',
            }}
          >
            {content}
          </Box>
          {hasBottomDivider && <Divider className="flex md:hidden" />}
          <Box
            display="flex"
            alignItems={'flex-end'}
            justifyContent="flex-end"
            sx={{
              width: '100%',
              p: { xs: 3, md: 4 },
              gap: { xs: 2, md: 4 },
              flexDirection: { xs: 'column-reverse', md: 'row' },
              ...(hasBottomButtons
                ? {
                    position: 'absolute',
                    bottom: 0,
                  }
                : {}),
            }}
          >
            {buttonsBar}
          </Box>
        </Box>
      </MuiDrawer>
    </Box>
  )
}

export default Drawer
