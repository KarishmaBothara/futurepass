import * as React from 'react'
import { capitalizeFirstLetter } from '../common'
import { styled } from '../styles'
import { ConnectorType } from './Web3Login'
import { Icon, Button } from '.'

const METAMASK_INSTALL_LINK = 'https://metamask.io/download/'

type Props = {
  connectorType: ConnectorType
  onClickGoback: () => void
}

const MetamaskInstallPrompt = ({ connectorType, onClickGoback }: Props) => {
  const wallet = capitalizeFirstLetter(connectorType)

  return (
    <StyledContainer>
      <StyledTitleContainer>
        <Icon icon="Warning" size={20} />
        {`${wallet} not installed.`}
      </StyledTitleContainer>
      <Styledhr />
      <StyledContentsContainer>
        {`You need to install ${wallet} to continue. Please install ${wallet} then refresh the page.`}
        <StyledButtonContainer>
          <Button text="Go back" onClick={onClickGoback} hideBorder />
          <Button
            icon="MetamaskColor"
            iconPosition="left"
            buttonType="roundPrimaryWallet"
            iconSize={24}
            text={`Install ${wallet}`}
            gap={8}
            onClick={() => window.open(METAMASK_INSTALL_LINK)}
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
})

const StyledContentsContainer = styled('div', {
  display: 'flex',
  justifyContent: 'space-between',
  alignContent: 'center',
  flexDirection: 'column',
  padding: '$extraLarge',
  color: '$colorTertiary',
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

export default MetamaskInstallPrompt
