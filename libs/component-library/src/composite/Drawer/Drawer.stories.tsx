import { Box, Typography } from '@mui/material'
import { ComponentMeta, ComponentStory } from '@storybook/react'
import * as React from 'react'

import Button from '../../atom/Button/Button'
import Drawer from './Drawer'

export default {
  title: 'Drawer/Drawer',
  component: Drawer,
} as ComponentMeta<typeof Drawer>

const Template: ComponentStory<typeof Drawer & { contentLength: number }> = ({
  contentLength = 15,
  ...args
}) => {
  const [open, setOpen] = React.useState<boolean>(true)

  return (
    <Box>
      <Button onClick={() => setOpen((state) => !state)}>
        {open ? 'Close Drawer' : 'Open Drawer'}
      </Button>
      <Drawer
        {...args}
        open={open}
        anchor="right"
        onClose={() => setOpen(false)}
        title="This is Drawer"
        HeaderContents={
          <Typography variant="body2">header contents...</Typography>
        }
        content={
          <Box sx={{ padding: 6 }}>
            {Array.from({ length: contentLength }).map((_, index) => {
              return <p key={index}>{`Hello, this is test content ${index}`}</p>
            })}
          </Box>
        }
        buttonsBar={
          <>
            <Button variant="outlined" sx={{ width: '100%' }}>
              Button title 1
            </Button>
            <Button variant="outlined" sx={{ width: '100%' }}>
              Button title 2
            </Button>
          </>
        }
      />
    </Box>
  )
}

export const Display = Template.bind({})
Display.args = {}

export const LongContent = Template.bind({})
LongContent.args = { contentLength: 45 }
