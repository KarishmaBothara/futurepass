import React from 'react'
import { config } from '../styles'

/**
 * Returns the defined responsive CSS breakpoints for use in the JS code.
 */
function getResponsiveBreakpoints(): {
  sm: number
  md: number
  lg: number
  xl: number
} {
  const sm = Number(config.media.sm.replace(/\D/g, ''))
  const md = Number(config.media.md.replace(/\D/g, ''))
  const lg = Number(config.media.lg.replace(/\D/g, ''))
  const xl = Number(config.media.xl.replace(/\D/g, ''))

  if (isNaN(sm) || isNaN(md) || isNaN(lg) || isNaN(xl)) {
    throw new Error(
      'Invariant violation; responsive breakpoints are not numbers',
    )
  }

  return {
    sm,
    md,
    lg,
    xl,
  }
}

const getMedia = (
  width: number,
): 'mobile' | 'tabletPortrait' | 'tabletLandscape' | 'desktop' => {
  const { sm, md, lg } = getResponsiveBreakpoints()
  if (width <= sm) {
    return 'mobile'
  } else if (width <= md) {
    return 'tabletPortrait'
  } else if (width <= lg) {
    return 'tabletLandscape'
  }

  return 'desktop'
}

export function useDimensions(): {
  media: 'mobile' | 'tabletPortrait' | 'tabletLandscape' | 'desktop'
  windowDimensions: {
    width: number
    height: number
  }
  isMobile: boolean
  isTabletPortrait: boolean
  isTabletLandscape: boolean
  isTablet: boolean
  isDesktop: boolean
} {
  const [windowDimensions, setWindowDimensions] = React.useState<{
    width: number
    height: number
  }>({
    width: window.innerWidth,
    height: window.innerHeight,
  })

  const media = React.useMemo(() => {
    const mediaType = getMedia(windowDimensions.width)
    return mediaType
  }, [windowDimensions.width])

  const isMobile = React.useMemo(() => {
    return media === 'mobile'
  }, [media])

  const isTabletPortrait = React.useMemo(() => {
    return media === 'tabletPortrait'
  }, [media])

  const isTabletLandscape = React.useMemo(() => {
    return media === 'tabletLandscape'
  }, [media])

  const isTablet = React.useMemo(() => {
    return media === 'tabletPortrait' || media === 'tabletLandscape'
  }, [media])

  const isDesktop = React.useMemo(() => {
    return media === 'desktop'
  }, [media])

  const handleResize = React.useCallback(() => {
    setWindowDimensions({
      width: window.innerWidth,
      height: window.innerHeight,
    })
  }, [setWindowDimensions])

  React.useEffect(() => {
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [handleResize])

  return {
    media,
    isMobile,
    isTabletPortrait,
    isTabletLandscape,
    isTablet,
    isDesktop,
    windowDimensions,
  }
}
