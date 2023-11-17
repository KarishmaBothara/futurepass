import * as React from 'react'
import { styled } from '../styles'
import Icon from './Icon'

type Props = {
  text?: string
  isNoUnderline?: boolean
  onClick?: () => void
}

const FutureverseLogo = ({
  text = 'Powered by',
  isNoUnderline = false,
  onClick,
}: Props): JSX.Element => {
  return (
    <StyledContainer
      isNoUnderline={isNoUnderline}
      onClick={onClick}
      isHoverEffect={onClick != null}
    >
      <span>{text}</span>
      <Icon
        className="icon-right"
        icon="FutureverseLogo"
        size={21}
        color="colorPrimary"
      />
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  fontFamily: '$ObjektivMk1Medium',
  flexContainerJustifyAlign: 'center',
  color: '$colorTertiary',
  fontSize: '$fontExtraSmall',
  position: 'absolute',
  bottom: '24px',
  textDecoration: 'underline',
  right: 0,
  left: 0,
  lineHeight: 1,

  variants: {
    isNoUnderline: {
      true: {
        textDecoration: 'unset',
      },
    },
    isHoverEffect: {
      true: {
        '&:hover': {
          opacity: '0.55',
          cursor: 'pointer',
        },
      },
    },
  },
})

export default FutureverseLogo
