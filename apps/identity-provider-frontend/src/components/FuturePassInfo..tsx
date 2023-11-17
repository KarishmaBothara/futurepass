import { useDimensions } from '../hooks'
import { fadeInUp, styled } from '../styles'
import Button from './Button'

type Props = {
  onClick: () => void
}

const FuturePassInfo = ({ onClick }: Props): JSX.Element => {
  const { isMobile } = useDimensions()
  return (
    <StyledContainer>
      <h1>What is a FuturePass??</h1>
      <StyledTextContainer>
        <p>
          The FuturePass is your pass to journey through the Open Metaverse.
        </p>
        <p>
          It connects you to any experience or application, and is unique to
          you. It protects all aspects of your identity and data, it stores your
          assets, manages permissions, helps you build status and safeguards
          your funds as you explore the Open Metaverse. This is the beginning of
          your journey, simpler and safer than ever before.
        </p>
        <p>
          For more information,{' '}
          <a
            href="https://www.futureverse.com/technology/futurepass"
            target="_blank"
            rel="noreferrer"
          >
            visit website.
          </a>
        </p>
      </StyledTextContainer>
      <Button
        text="Close"
        buttonType="roundPrimary"
        onClick={onClick}
        width={isMobile ? 296 : 464}
      />
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  flexDirection: 'column',
  flexContainerJustifyAlign: 'center',
  padding: '0 48px',
  gap: '$extraLarge',
  textAlign: 'center',

  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- css only
  animation: `${fadeInUp} 500ms`,
  animationTimingFunction: 'ease-out',

  '& > h1': {
    fontFamily: '$ObjektivMk1Thin',
    fontSize: '$fontExtraLarge',
    lineHeight: 1.2,

    '@sm': {
      fontSize: '$fontLarge',
    },
  },
})

const StyledTextContainer = styled('div', {
  flexDirection: 'column',
  flexContainerJustifyAlign: 'center',
  gap: '$normal',
  lineHeight: 1.48,
  fontSize: '$fontMedium',
  color: '$colorTertiary',
  fontFamily: '$ObjektivMk1Thin',

  '& > p:first-child': {
    '@sm': {
      fontFamily: '$ObjektivMk1Medium',
      paddingBlockEnd: '$normal',
    },
  },
})

export default FuturePassInfo
