import Typography from '../../atom/Typography/Typography'
import CopyButton from './CopyButton'

export default {
  title: 'Input/CopyButton',
  component: CopyButton,
}

const commonArgs = {
  value: '0x1234547890',
  text: '0x1234547890',
}

const Template = ({ text, ...args }) => (
  <CopyButton {...commonArgs} {...args} onlyIconChange>
    <Typography
      color="text.secondary"
      style={{ maxWidth: '100%' }}
      variant="caption"
    >
      {text || commonArgs.text}
    </Typography>
  </CopyButton>
)

export const Default = Template.bind({})

export const ShortcutText = Template.bind({})
ShortcutText.args = { text: '0x123...234' }

export const Hover = Template.bind({})
Hover.args = { color: 'success.main' }
