import { styled } from '../styles'
import Button from './Button'
import Icon from './Icon'

type Props = {
  onClick: (supportsCustomNetworks: boolean) => void
}

const CustomNetworkWarning = ({ onClick }: Props): JSX.Element => {
  return (
    <StyledContainer>
      <StyledTitleContainer>
        <Icon icon="Warning" size={20} />
        Does your wallet support custom networks?
      </StyledTitleContainer>
      <Styledhr />
      <StyledContentsContainer>
        Your FuturePass connects to The Root Network and Ethereum. Please ensure
        you are using a wallet that supports custom networks.
        <StyledButtonContainer>
          <Button
            text="Go Back"
            onClick={() => onClick(false)}
            hideBorder={true}
          />
          <Button
            iconPosition="left"
            buttonType="roundPrimaryWallet"
            iconSize={24}
            text="My Wallet Supports Custom Networks"
            gap={8}
            onClick={() => onClick(true)}
          />
        </StyledButtonContainer>
      </StyledContentsContainer>
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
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

  '@sm': {
    justifyContent: 'center',
  },
})

const StyledContentsContainer = styled('div', {
  display: 'flex',
  justifyContent: 'space-between',
  alignContent: 'center',
  flexDirection: 'column',
  padding: '$extraLarge',
  color: '$colorTertiary',
  fontFamily: '$ObjektivMk1Medium',
  gap: '128px',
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

export default CustomNetworkWarning
