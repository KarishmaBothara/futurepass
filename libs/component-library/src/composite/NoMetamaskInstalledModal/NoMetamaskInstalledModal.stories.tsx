import { ComponentStory } from '@storybook/react'
import NoMetamaskInstalledModal from './NoMetamaskInstalledModal'

export default {
  title: 'Surface/NoMetamaskInstalledModal',
  component: NoMetamaskInstalledModal,
  parameters: {
    backgrounds: { default: '#262626' },
  },
}

const Template: ComponentStory<typeof NoMetamaskInstalledModal> = (
  commonArgs,
) => {
  return <NoMetamaskInstalledModal {...commonArgs} />
}

export const Display = Template.bind({})
