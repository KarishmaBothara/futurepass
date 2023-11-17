import { Box } from '@mui/material'
import SnapSlider from './SnapSlider'

export default {
  title: 'Data/SnapSlider',
  component: SnapSlider,
}

const Template = ({ text, ...args }) => (
  <Box style={{ width: 500 }}>
    <SnapSlider {...args} itemDistance={150 / 2}>
      <div
        style={{
          width: 150,
        }}
      >
        <img
          src="https://dl.openseauserdata.com/cache/originImage/files/c68d428188685d19c3110d46b623f915.png"
          alt=""
        />
      </div>
      <div
        style={{
          width: 150,
        }}
      >
        <img
          src="https://dl.openseauserdata.com/cache/originImage/files/c68d428188685d19c3110d46b623f915.png"
          alt=""
        />
      </div>
      <div
        style={{
          width: 150,
        }}
      >
        <img
          src="https://dl.openseauserdata.com/cache/originImage/files/c68d428188685d19c3110d46b623f915.png"
          alt=""
        />
      </div>
      <div
        style={{
          width: 150,
        }}
      >
        <img
          src="https://dl.openseauserdata.com/cache/originImage/files/c68d428188685d19c3110d46b623f915.png"
          alt=""
        />
      </div>
    </SnapSlider>
  </Box>
)

export const Default = Template.bind({})
