import { PaletteMode, ThemeProvider } from '@mui/material'
import * as React from 'react'
import createAppTheme from '../styles/theme'
import { useColorMode } from './FutureverseThemeProvider'

export const ReverseColorModeProvider = ({
  children,
}: React.PropsWithChildren) => {
  const { colorMode: globalColorMode } = useColorMode()
  const [innerColorMode, setInnerColorMode] =
    React.useState<PaletteMode>('light')

  const theme = createAppTheme(innerColorMode)

  // Need to listen to globalColorMode because it is switching the global theme.
  React.useEffect(() => {
    setInnerColorMode(globalColorMode === 'dark' ? 'light' : 'dark')
  }, [globalColorMode])

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>
}

export default ReverseColorModeProvider
