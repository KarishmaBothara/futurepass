import { styled } from '@mui/material'
import { ComponentStory } from '@storybook/react'
import Typography from '../Typography/Typography'
import Tooltip from './Tooltip'

export default {
  title: 'DATA/Tooltip',
  component: Tooltip,
  argTypes: {
    placement: {
      defaultValue: 'bottom',
      options: [
        'bottom-end',
        'bottom-start',
        'bottom',
        'left-end',
        'left-start',
        'left',
        'right-end',
        'right-start',
        'right',
        'top-end',
        'top-start',
        'top',
        undefined,
      ],
      control: 'select',
    },
  },
}

const StyledTooltip = styled(Tooltip)`
  display: inline-block;
  margin: 80px;
`

const Template: ComponentStory<typeof Tooltip> = (commonArgs) => {
  return (
    <>
      <StyledTooltip {...commonArgs} arrow={false}>
        <Typography variant="h4">Tooltip no arrow</Typography>
      </StyledTooltip>
      <StyledTooltip {...commonArgs}>
        <Typography variant="h4">Tooltip</Typography>
      </StyledTooltip>
    </>
  )
}

export const Display = Template.bind({})

Display.argTypes = {
  children: { control: { disable: true } },
  ref: { control: { disable: true } },
}

Display.args = {
  title: 'here you are',
  placement: 'bottom',
}
