import Typography from '../../atom/Typography/Typography'
import Modal from './Modal'

// More on default export: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
export default {
  title: 'Surface/Modal',
  component: Modal,
  argTypes: {
    handleClose: { control: { disable: true } },
    handleClick: { control: { disable: true } },
  },
  parameters: {
    backgrounds: { default: 'dark' },
  },
}

const commonArgs = (darkMode = false) => ({
  header: (
    <Typography color={darkMode ? 'dark.main' : 'primary.main'}>
      Modal Header
    </Typography>
  ),
  children: (
    <Typography color={darkMode ? 'dark.main' : 'primary.main'}>
      Test Modal
    </Typography>
  ),
})

// More on component templates: https://storybook.js.org/docs/react/writing-stories/introduction#using-args
export const Display = () => (
  <Modal style={{ maxWidth: 320 }} {...commonArgs()} />
)
