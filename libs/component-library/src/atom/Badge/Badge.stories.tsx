import { Box, styled } from '@mui/material'
import { ComponentStory } from '@storybook/react'
import { CryptoTokenName, NetworkName } from '../../utils/constant'
import { IconFactory } from '../IconFactory/IconFactory'
import { Typography } from '../Typography/Typography'
import { Badge, FVBadgeProps } from './Badge'

const mainIconOptions: CryptoTokenName[] = [
  'ASTO',
  'SYLO',
  'ETH',
  'USDC',
  'Root',
  'XRP',
]

const badgeIconOptions: NetworkName[] = ['Root', 'Ethereum']

const argTypes = {
  title: 'ICONS/Badge',
  component: Badge,
  argTypes: {
    mainIcon: {
      defaultValue: 'SYLO',
      options: mainIconOptions,
      control: 'select',
    },
    badgeIcon: {
      defaultValue: 'Ethereum',
      options: badgeIconOptions,
      control: 'select',
    },
    withIcon: {
      defaultValue: true,
      control: 'boolean',
    },
  },
}

const StyledBox = styled(Box)`
  margin: 20px;
`

export default argTypes
interface BadgeStoryProps extends FVBadgeProps {
  mainIcon: CryptoTokenName
  badgeIcon: NetworkName
}

const BadgeStory = ({
  mainIcon,
  badgeIcon,
  badgeSize = 14,
  ...props
}: BadgeStoryProps) => (
  <>
    <Typography variant="h6">Badge</Typography>
    <StyledBox>
      <Badge
        badgeContent={
          <IconFactory width={badgeSize} name={badgeIcon} color="#687DE3" />
        }
        {...props}
      >
        <IconFactory width={32} name={mainIcon} />
      </Badge>
    </StyledBox>
  </>
)

const Template: ComponentStory<typeof BadgeStory> = BadgeStory

export const TokenIcon = Template.bind({})
