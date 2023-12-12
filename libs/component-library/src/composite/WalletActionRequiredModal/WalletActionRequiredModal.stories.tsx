import { Box } from '@mui/material'
import { ComponentStory } from '@storybook/react'
import WalletActionRequiredModal from './WalletActionRequiredModal'

export default {
  title: 'Surface/WalletActionRequiredModal',
  component: WalletActionRequiredModal,
  parameters: {
    backgrounds: { default: '#262626' },
  },
}

const Template: ComponentStory<typeof WalletActionRequiredModal> = (
  commonArgs,
) => {
  return <WalletActionRequiredModal {...commonArgs} />
}

export const Display = Template.bind({})

Display.args = {
  state: 'loading',
  title: 'Waiting for wallet...',
  text: 'Sign the message to prove you own this account',
}
