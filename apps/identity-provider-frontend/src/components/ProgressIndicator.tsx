import { Loader } from '@futureverse/component-library'
import { styled } from '../styles'

type Props = {
  title?: string
  text?: string
}

const ProgressIndicator = ({ title, text }: Props): JSX.Element => {
  return (
    <StyledContainer hasNoText={title == null && text == null}>
      {title != null && <h1>{title}</h1>}
      {text != null && <p>{text}</p>}

      <Loader />
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  display: 'flex',
  width: '375px',
  height: '393px',
  flexDirection: 'column',
  border: '1px solid $colorQuaternary',
  borderRadius: '4px',
  fontFamily: '$ObjektivMk1XBold',
  gap: '$extraLarge',

  '& > h1': {
    padding: '$extraLarge $extraLarge 0px $extraLarge',
    fontSize: '$fontHead',
  },

  '& > p': {
    paddingLeft: '$extraLarge',
    paddingRight: '$extraLarge',
    fontFamily: '$ObjektivMk1Thin',
    color: '$colorTertiary',
    fontSize: '$fontMedium',
    lineHeight: 1.48,
  },

  '& > div': {
    alignSelf: 'center',
    paddingBlock: '48px',
  },

  '@sm': {
    border: 'none',
    height: '100%',
    justifyContent: 'flex-start',
  },

  variants: {
    hasNoText: {
      true: {
        justifyContent: 'center',
        '@sm': {
          justifyContent: 'flex-start',
        },
      },
    },
  },
})

export default ProgressIndicator
