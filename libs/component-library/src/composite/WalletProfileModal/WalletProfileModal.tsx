import { Box, Divider, useTheme, styled } from '@mui/material'
import { Button } from '../../atom/Button/Button'
import { IconFactory } from '../../atom/IconFactory/IconFactory'
import { IconFont } from '../../atom/IconFont/IconFont'
import { Typography } from '../../atom/Typography/Typography'
import { NetworkName } from '../../utils/constant'
import { CopyButton } from '../CopyButton/CopyButton'
import { LinkIconText } from '../LinkIconText/LinkIconText'
import { Modal } from '../Modal/Modal'

type WalletStatus = {
  address: string
  connected: boolean
}

export type WalletProfileModalProps = {
  futurePassAddress: string
  wallets: WalletStatus[]
  currentNetworkName: NetworkName
  ethExplorerUrl: string
  rootExplorerUrl: string
  handleClose: () => void
  handleLogout: () => void
  className?: string
  didCopy?: boolean
  onFuturePassCopy?: () => void
}

export const WalletProfileModal = ({
  futurePassAddress,
  wallets,
  ethExplorerUrl,
  rootExplorerUrl,
  handleClose,
  handleLogout,
  className,
  onFuturePassCopy,
  didCopy = false,
}: WalletProfileModalProps): JSX.Element => {
  const theme = useTheme()
  const mainEoa = wallets[0]?.address

  return (
    <StyledModal
      className={className ?? ''}
      header={
        <StyledIconFactory
          name={theme.palette.mode === 'dark' ? 'FPassDark' : 'FPassLight'}
        />
      }
      handleClose={handleClose}
    >
      <StyledTitle variant="overline" color="text.secondary">
        your futurepass address
      </StyledTitle>

      <StyledBox
        sx={{
          borderColor: 'secondary.main',
          backgroundColor: 'secondary.light',
        }}
      >
        <CopyButton
          onlyIconChange
          didCopy={didCopy}
          value={futurePassAddress}
          onBypass={onFuturePassCopy}
        >
          <StyledFPAddress variant="caption">
            {futurePassAddress.slice(0, 6)}...{futurePassAddress.slice(-4)}
          </StyledFPAddress>
        </CopyButton>
      </StyledBox>

      <StyledTitle2 variant="overline" color="text.secondary">
        {wallets.length > 1 ? 'Wallets' : 'Wallet'}
      </StyledTitle2>

      {wallets.map(({ address, connected }, index) => {
        return (
          <StyledCopyDiv key={index}>
            <CopyButton onlyIconChange value={address}>
              <StyledFPAddress variant="caption">
                {address.slice(0, 6)}...{address.slice(-4)}
              </StyledFPAddress>
            </CopyButton>

            {connected ? (
              <StyledConnectionDiv>
                <IconFont name="check_circle" fontSize={16} />
                <StyledFPAddress variant="caption">Connected</StyledFPAddress>
              </StyledConnectionDiv>
            ) : (
              <StyledFPAddress variant="caption" color="text.secondary">
                Not connected
              </StyledFPAddress>
            )}
          </StyledCopyDiv>
        )
      })}

      <StyledTitle2 variant="overline" color="text.secondary">
        activity
      </StyledTitle2>

      {mainEoa != null && (
        <StyledLinkIconText
          text="View on Ethereum"
          variant={'caption'}
          onClick={() => {
            // TODO: explorer url need to point to either the mainnet or testnet according to environment
            window.open(`${ethExplorerUrl}/address/${mainEoa}`, 'new')
          }}
        />
      )}

      <StyledLinkIconText
        text="View on Root Block Explorer"
        variant={'caption'}
        onClick={() => {
          window.open(
            // TODO: explorer url need to point to either the mainnet or testnet according to environment
            `${rootExplorerUrl}/account/${futurePassAddress}`,
            'new',
          )
        }}
      />

      <StyledDivider
        sx={{
          borderColor: 'secondary.main',
        }}
      />

      <StyledButton
        variant="outlined"
        startIcon={<IconFont name="logout" />}
        onClick={handleLogout}
      >
        Logout
      </StyledButton>
    </StyledModal>
  )
}

export default WalletProfileModal

// Styled Components

const StyledModal = styled(Modal)`
  width: 100%;
  width: 368px;
  transition: all 0.1s;
`

const StyledIconFactory = styled(IconFactory)`
  width: 85px;
`

const StyledTitle = styled(Typography)`
  display: block;
  margin-bottom: 8px;
`

const StyledTitle2 = styled(Typography)`
  display: block;
  margin-top: 32px;
  margin-bottom: 8px;
`

const StyledBox = styled(Box)`
  padding: 8px;
  border-width: 1px;
  border-style: solid;
`

const StyledFPAddress = styled(Typography)`
  max-width: 260px;
  overflow: hidden;
  text-overflow: ellipsis;
`

const StyledCopyDiv = styled(Box)`
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
`

const StyledConnectionDiv = styled(Box)`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
`

const StyledLinkIconText = styled(LinkIconText)`
  margin-bottom: 8px;
`

const StyledDivider = styled(Divider)`
  margin-top: 32px;
  margin-bottom: 32px;
`

const StyledButton = styled(Button)`
  width: 100%;
`
