import { ComponentStory } from '@storybook/react'
import InputField from './InputField'

const argTypes = {
  title: 'Input/InputField',
  component: InputField,
  argTypes: {
    variant: {
      defaultValue: 'outlined',
      control: { type: 'select' },
      options: ['outlined', 'filled'],
    },
    error: {
      defaultValue: false,
      control: { type: 'boolean' },
    },
    disabled: {
      defaultValue: false,
      control: { type: 'boolean' },
    },
    value: {
      name: 'Content',
      defaultValue: '0x275D294E63b1c0',
      type: 'string',
    },
    label: {
      defaultValue: 'Address',
      type: 'string',
    },
    ref: {
      control: { disable: true },
    },
    margin: {
      control: { disable: true },
    },
    hiddenLabel: {
      control: { disable: true },
    },
  },
}

export default argTypes

const Template: ComponentStory<typeof InputField> = (args) => (
  <InputField {...args} />
)

export const Default = Template.bind({})
Default.args = {}

export const AutoFocus = Template.bind({})
AutoFocus.args = { autoFocus: true }

export const Disable = Template.bind({})
Disable.args = { disabled: true }

export const Error = Template.bind({})
Error.args = { error: true }

export const Password = Template.bind({})
Password.args = { type: 'password' }
