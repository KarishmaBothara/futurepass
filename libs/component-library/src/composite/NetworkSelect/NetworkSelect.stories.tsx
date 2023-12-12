import { ComponentStory } from '@storybook/react'
import NetworkSelect from './NetworkSelect'
import { Box } from '@mui/material'

const argTypes = {
  title: 'Input/NetworkSelect',
  component: NetworkSelect,
  argTypes: {
    value: 'Root',
  },
}

export default argTypes

const Template: ComponentStory<typeof NetworkSelect> = (args) => {
  return (
    <Box width="200px">
      <NetworkSelect {...args} />
    </Box>
  )
}

export const Default = Template.bind({})
Default.args = { value: 'Root' }
