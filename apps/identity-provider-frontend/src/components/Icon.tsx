import React from 'react'
import IcoMoon, { IconProps } from 'react-icomoon'
import { config, styled, CSS } from '../styles'
import iconSet from '../styles/iconSelection.json'

// Available icons now ** Can update selection.json to update more icons **  => https://icomoon.io/app/#/select
export const IconOptions = [
  'CheckCircle',
  'ChevronRight',
  'Email',
  'Facebook',
  'FutureverseHalo',
  'FutureverseLogo',
  'Google',
  'Info',
  'MetamaskColor',
  'Sylo',
  'Wallet',
  'WalletconnectBlue',
  'Warning',
  'CoinBase',
  'Xaman',
] as const

export type IconType = (typeof IconOptions)[number]

type Props = {
  icon: IconType
  color?: keyof typeof config.theme.colors
  backgroundColor?: keyof typeof config.theme.colors
  backgroundSize?: number
  backgroundBorderRadius?: number
  css?: CSS
} & IconProps

const Icon = ({
  color,
  backgroundColor,
  backgroundSize,
  backgroundBorderRadius,
  css,
  ...props
}: Props): JSX.Element => {
  if (backgroundColor != null || backgroundSize != null) {
    return (
      <StyledIconContainer
        css={{
          backgroundColor: `$${backgroundColor ?? 'brandPrimary500'}`,
          height: backgroundSize != null ? `${backgroundSize}px` : '32px',
          width: backgroundSize != null ? `${backgroundSize}px` : '32px',
          borderRadius:
            backgroundBorderRadius != null
              ? `${backgroundBorderRadius}px`
              : '100px',
          ...css,
        }}
      >
        <IcoMoon
          iconSet={iconSet}
          color={color ? config.theme.colors[color] : undefined}
          {...props}
        />
      </StyledIconContainer>
    )
  }

  return (
    <IcoMoon
      iconSet={iconSet}
      color={color ? config.theme.colors[color] : undefined}
      {...props}
    />
  )
}

const StyledIconContainer = styled('div', {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
})

export default Icon
