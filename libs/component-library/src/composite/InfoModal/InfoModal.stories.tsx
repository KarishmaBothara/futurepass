import { Box } from '@mui/material'
import { ComponentStory } from '@storybook/react'
import Typography from '../../atom/Typography/Typography'
import InfoModal from './InfoModal'

export default {
  title: 'Surface/InfoModal',
  component: InfoModal,
  parameters: {
    backgrounds: { default: '#262626' },
  },
}

const Template: ComponentStory<typeof InfoModal> = commonArgs => {
  return <InfoModal {...commonArgs} />
}

export const Display = Template.bind({})

Display.args = {
  title: 'Are you sure you want to remove the following address',
  iconFontName: 'warning',
  primaryAction: {
    title: 'Remove',
    onClick: () => null,
  },
  contents: (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <Typography variant="subtitle1" color="text.secondary">
        0x7dba7f51b723425537b8D21f00cf1428fz
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Removing this address will remove access to the assets and tokens stored
        on this address from your FuturePass account
      </Typography>
    </Box>
  ),
  onCancel: () => null,
}
