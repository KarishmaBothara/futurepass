import { ComponentStory } from '@storybook/react'
import Chip from './Chip'

export default {
  title: 'DATA/Chip',
  component: Chip,
}

const Template: ComponentStory<typeof Chip> = (commonArgs) => {
  return <Chip {...commonArgs} />
}

export const Display = Template.bind({})

Display.argTypes = {}

Display.args = {
  hasCheckIcon: true,
  label: 'Chip',
  hasDeleteIcon: true,
}

export const Disabled = Template.bind({})

Disabled.argTypes = {}

Disabled.args = {
  hasCheckIcon: true,
  label: 'Chip',
  disabled: true,
  hasDeleteIcon: true,
}
