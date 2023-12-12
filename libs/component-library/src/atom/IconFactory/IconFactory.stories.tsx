import { Box, styled } from '@mui/material'
import { ComponentStory } from '@storybook/react'
import IconFactory, { IconFactoryProps } from './IconFactory'

export const iconTypeOptions: IconFactoryProps['name'][] = [
  'Fallback',
  'Metamask',
  'WalletConnect',
  'Coinbase',
  'Google',
  'FPassDark',
  'FPassLight',
  'FV',
  'ASTO',
  'SYLO',
  'USDC',
  'AIFA Allstars',
  'ASM AIFA Genesis',
  'ASM Brains',
  'ASM Gen II Brains',
  'ATEM Car Club Membership Cards',
  'ATEM On Track',
  'Burrows',
  'Buzzies',
  'EGGs',
  'Fluf World',
  'MNTGE Pass',
  'NFLCreditsPurchase',
  'Party Bears',
  'Posters',
  'POTAs',
  'Rayguns',
  'Sacrifice',
  'Scenes and Sounds',
  'Seekers',
  'The Next Legends Bags',
  'The Next Legends Boxers',
  'Thingies',
  'Unknown',
  'Root',
  'Ethereum',
  'Rarible',
  'Opensea',
  'LooksRare',
  'Etherscan',
]

const argTypes = {
  title: 'Icons/IconFactory',
  component: IconFactory,
  parameters: {
    backgrounds: { default: 'dark' },
  },
  argTypes: {
    name: {
      defaultValue: 'Metamask',
      options: iconTypeOptions,
      control: 'select',
    },
    width: {
      defaultValue: 24,
      control: { type: 'number' },
    },

    color: { control: { disable: true } },
    className: { control: { disable: true } },
  },
}

export default argTypes

const StyledIconFactory = styled(IconFactory)`
  margin: 10px;
`

const Template: ComponentStory<typeof IconFactory> = (
  args: IconFactoryProps,
) => (
  <Box className="p-5" sx={{ backgroundColor: 'secondary.light' }}>
    <div className="flex items-start">
      <StyledIconFactory {...args} />
    </div>
  </Box>
)

export const Crypto = Template.bind({})
Crypto.args = {}
