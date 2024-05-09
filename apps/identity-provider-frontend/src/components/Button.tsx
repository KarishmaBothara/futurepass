import { config, styled } from '../styles'
import Icon, { IconType } from './Icon'

type Props = {
  text: string
  subText?: string
  color?: keyof typeof config.theme.colors
  backgroundColor?: keyof typeof config.theme.colors
  iconBackgroundColor?: keyof typeof config.theme.colors
  fontSize?: number
  icon?: IconType
  iconPosition?: 'right' | 'left'
  buttonType?:
    | 'roundPrimary'
    | 'roundSecondary'
    | 'inputFieldButton'
    | 'walletButton'
    | 'textPrimary'
    | 'roundPrimaryWallet'

  iconSize?: number
  disabled?: boolean
  iconBackgroundSize?: number
  width?: number
  height?: number
  gap?: number
  comingSoon?: boolean

  // eslint-disable-next-line @typescript-eslint/no-explicit-any --  TODO: This should be updated with defined type ASAP
  onClick?: (event: any) => void
  hideBorder?: boolean
  useHoverColor?: 'colorPrimary' | 'colorSecondary'
}

const colorCss = {
  colorPrimary: {
    color: '$colorPrimary',
    borderColor: '$colorPrimary',
    path: {
      transition: 'all 0.21s ease-in-out',
      fill: '$colorPrimary',
    },
  },
  colorSecondary: {
    color: '$colorSecondary',
    borderColor: '$colorSecondary',
    path: {
      transition: 'all 0.21s ease-in-out',
      fill: '$colorSecondary',
    },
  },
  disabled: {
    borderColor: '$colorQuaternary',
    color: '$colorQuaternary',
    pointerEvents: 'none',
    userSelect: 'none',
    path: {
      fill: '$colorQuaternary',
    },
  },
}

const Button = ({
  color,
  text,
  subText,
  icon,
  backgroundColor,
  iconPosition = 'left',
  buttonType = 'roundPrimary',
  iconBackgroundColor,
  iconBackgroundSize,
  fontSize = 14,
  width,
  height,
  iconSize,
  disabled = false,
  useHoverColor,
  gap,
  onClick,
  hideBorder = false,
  comingSoon,
}: Props): JSX.Element => {
  const addCss = useHoverColor ? colorCss[useHoverColor] : undefined

  // eslint-disable-next-line @typescript-eslint/no-explicit-any --  TODO: This should be updated with defined type ASAP
  const conditionalOnClick = (e: any) => {
    if (comingSoon) {
      return null
    }
    onClick?.(e)
    return undefined
  }

  return (
    <StyledButton
      onClick={conditionalOnClick}
      css={{
        backgroundColor:
          backgroundColor != null
            ? config.theme.colors[backgroundColor]
            : undefined,
        height,
        width,
        ...addCss,
      }}
      buttonType={buttonType}
      disabled={disabled}
      hideBorder={hideBorder}
    >
      {comingSoon && <span className="tooltip-coming-soon">Coming Soon</span>}
      <StyledContents
        iconPosition={icon ? iconPosition : undefined}
        css={{ gap }}
      >
        {icon && (
          <Icon
            icon={icon}
            backgroundColor={iconBackgroundColor}
            backgroundSize={iconBackgroundSize}
            size={iconSize}
            css={{
              position: 'relative',
            }}
          />
        )}

        {buttonType === 'walletButton' ? (
          subText != null ? (
            <StyledText>
              <div>{text}</div>
              <div>{subText}</div>
            </StyledText>
          ) : (
            <span
              style={{
                fontSize,
                color: color != null ? config.theme.colors[color] : undefined,
              }}
            >
              {text}
            </span>
          )
        ) : (
          <span
            style={{
              fontSize,
              color: color != null ? config.theme.colors[color] : undefined,
            }}
          >
            {text}
          </span>
        )}

        {buttonType === 'walletButton' && (
          <Icon icon={'ChevronRight'} size={14} />
        )}
      </StyledContents>
    </StyledButton>
  )
}

const StyledButton = styled('button', {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  border: '1px solid $colorPrimary',
  borderRadius: '100px',

  variants: {
    buttonType: {
      textPrimary: {
        padding: '12px 24px 12px 24px',
        lineHeight: 1.1,
        ...colorCss.colorPrimary,
        '&:hover': colorCss.colorSecondary,
        '&:disabled': colorCss.disabled,
        border: 'none',
      },
      roundPrimary: {
        padding: '12px 24px 12px 24px',
        lineHeight: 1.1,
        ...colorCss.colorPrimary,
        '&:hover': colorCss.colorSecondary,
        '&:disabled': colorCss.disabled,
      },
      roundSecondary: {
        padding: '8px 18px 8px 16px',
        ...colorCss.colorSecondary,
        '&:hover': colorCss.colorPrimary,
        '&:disabled': colorCss.disabled,
      },
      inputFieldButton: {
        // This is for the ">" button inside the input fields
        border: 'none',
        borderRadius: '2px',
        background: 'none',
        position: 'absolute',
        padding: '12px',
        top: '1px',
        right: '1px',
        width: 'auto',
        ...colorCss.colorSecondary,
        '&:hover': colorCss.colorPrimary,
      },

      roundPrimaryWallet: {
        color: '$colorPrimary',
        padding: '8px 20px 8px 20px',
        lineHeight: 1.1,

        '&:hover': {
          backgroundColor: '$colorTertiary',
        },
      },

      walletButton: {
        borderRadius: '2px',
        width: '100%',
        padding: '13px 24px',

        '&:hover': {
          borderColor: '$colorTertiary',
          color: '$colorTertiary',
        },
        '&:active': {
          transition: 'none',
        },
        '&:disabled': {
          pointerEvents: 'none',
          userSelect: 'none',
          borderColor: '$colorQuaternary',
          '& > *': {
            opacity: 0.21,
          },
        },
        '&  div ': {
          width: '100%',
        },
        '&  div div': {
          borderRadius: 0,
          width: 'auto',
        },
        '&  div div:first-child': {
          textAlign: 'left',
          marginLeft: '$small',
          fontFamily: '$ObjektivMk1Medium',
          fontSize: '0.875rem',
          fontWeight: 700,
          lineHeight: '1.05rem',
          letterSpacing: '0.02857em',
        },
        '&  div div:last-child': {
          textAlign: 'left',
          marginLeft: '$small',
          fontFamily: '$ObjektivMk1Medium',
          fontSize: '0.75rem',
          color: '#7E7E7E',
        },
        '&  span': {
          width: '100%',
          textAlign: 'left',
          marginLeft: '$small',
          fontFamily: '$ObjektivMk1Medium',
          fontSize: '0.875rem',
          fontWeight: 700,
          lineHeight: '1.05rem',
          letterSpacing: '0.02857em',
        },
        '&  div': {
          width: '100%',
        },
      },
    },
    hideBorder: {
      true: {
        borderColor: 'transparent',
        '&:hover': {
          borderColor: 'transparent',
        },
      },
    },
  },
})

const StyledContents = styled('div', {
  display: 'flex',
  alignItems: 'center',
  position: 'relative',
  fontFamily: '$ObjektivMk1Medium',
  variants: {
    iconPosition: {
      right: {
        flexDirection: 'row-reverse',
      },
      left: {
        flexDirection: 'row',
      },
    },
  },
})
const StyledText = styled('div', {
  flex: 1,
  flexDirection: 'column',
})

export default Button
