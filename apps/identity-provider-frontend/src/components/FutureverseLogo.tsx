import * as React from 'react'
import { styled } from '../styles'
import Icon from './Icon'

type Props = {
  text?: string
  onClick?: () => void
}

const FutureverseLogo = ({
  text = 'Powered by',
  onClick,
}: Props): JSX.Element => {
  return (
    <StyledContainer onClick={onClick} isHoverEffect={onClick != null}>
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
  right: 0,
  left: 0,
  lineHeight: 1,

  variants: {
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
