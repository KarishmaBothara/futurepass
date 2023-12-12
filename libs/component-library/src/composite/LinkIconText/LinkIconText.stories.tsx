import { ComponentStory } from '@storybook/react'
import LinkIconText from './LinkIconText'

export default {
  title: 'Navigation/Link Icon Text',
  component: LinkIconText,
}

const Template: ComponentStory<typeof LinkIconText> = (args) => {
  return <LinkIconText {...args} />
}

export const Default = Template.bind({})

Default.args = {
  text: 'Link here',
  variant: 'body1',
  hasIcon: true,
}
