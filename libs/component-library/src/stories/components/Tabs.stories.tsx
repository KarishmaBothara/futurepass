import { Box, Tab, Tabs } from '@mui/material'
import { useState } from 'react'

const argTypes = {
  title: 'Navigation/Tabs',
  component: Tabs,
  argTypes: {},
}

export default argTypes

const Template = () => {
  const [value, setValue] = useState('fluf')
  const handleChange = (_: React.SyntheticEvent, newValue: string) => {
    setValue(newValue)
  }

  return (
    <Box
      sx={{
        padding: '0 5rem',
        margin: '0 -1rem',
        borderWidth: 0,
        borderBottomWidth: 1,
        borderStyle: 'solid',
        borderColor: 'secondary.main',
      }}
    >
      <Tabs
        value={value}
        onChange={handleChange}
        aria-label="basic tabs example"
      >
        <Tab value="fluf" label="Fluf" />
        <Tab value="seekers" label="Seekers" />
        <Tab value="asm" label="ASM Brains" />
        <Tab value="burrows" label="Burrows" disabled />
      </Tabs>
    </Box>
  )
}

export const Default = Template.bind({})
