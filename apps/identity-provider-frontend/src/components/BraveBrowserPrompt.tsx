import React from 'react'
import { styled } from '../styles'
import { Icon, Button } from './'

type Props = {
  onContinue: () => void
}

const BraveBrowserPrompt = ({ onContinue }: Props): JSX.Element => {
  return (
    <div className="page">
      <StyledPageWrapper>
        <StyledContainer>
          <StyledTitleContainer>
            <Icon icon="Warning" size={20} />
            FuturePass Early Access Phase
          </StyledTitleContainer>
          <Styledhr />
          <StyledContentsContainer>
            <p>You are about to create Your FuturePass.</p>
            <p>
              FuturePass is optimised for Google Chrome during the early access
              phase. If not in Google Chrome browser we recommend changing
              browsers for the best experience.
            </p>
            <StyledButtonContainer>
              <Button
                iconPosition="left"
                buttonType="roundPrimaryWallet"
                iconSize={24}
                text="I Am Using Google Chrome"
                gap={8}
                onClick={onContinue}
              />
            </StyledButtonContainer>
          </StyledContentsContainer>
        </StyledContainer>
      </StyledPageWrapper>
    </div>
  )
}

const StyledPageWrapper = styled('div', {
  border: '1px solid $colorQuaternary',
  borderRadius: '8px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  paddingTop: '$extraLarge',
  width: '100%',
  maxWidth: '648px',
  position: 'relative',
  margin: '16px',
})

const StyledContainer = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  fontSize: '$fontMedium',
  lineHeight: 1.48,
})

const StyledTitleContainer = styled('div', {
  display: 'flex',
  flexBasis: 'row',
  alignItems: 'center',
  gap: '$small',
  padding: '0 $extraLarge $extraLarge $extraLarge',
  fontFamily: '$ObjektivMk1Medium',
})

const StyledContentsContainer = styled('div', {
  display: 'flex',
  justifyContent: 'space-between',
  alignContent: 'center',
  flexDirection: 'column',
  padding: '$extraLarge',
  color: '$colorTertiary',
  fontFamily: '$ObjektivMk1Medium',
  gap: '$extraLarge',
})

const StyledButtonContainer = styled('div', {
  display: 'flex',
  flexDirection: 'row',
  flexContainerJustifyAlign: 'flex-end',
  alignItems: 'center',
  gap: '$normal',

  '@sm': {
    flexDirection: 'column-reverse',
    flexContainerJustifyAlign: 'center',
  },
})

const Styledhr = styled('hr', {
  borderBottom: '1px solid $dark',
})

export default BraveBrowserPrompt
