import IcoMoon, { IconProps } from 'react-icomoon'
import { config } from '../styles'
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
  'TiktokLogo',
  'TwitterLogo',
] as const

export type IconType = (typeof IconOptions)[number]

type Props = {
  icon: IconType
  color?: keyof typeof config.theme.colors
} & IconProps

const Icon = ({ color, ...props }: Props): JSX.Element => {
  return (
    <IcoMoon
      iconSet={iconSet}
      color={color ? config.theme.colors[color] : undefined}
      {...props}
    />
  )
}

export default Icon
