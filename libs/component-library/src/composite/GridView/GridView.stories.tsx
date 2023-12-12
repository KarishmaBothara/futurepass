import { Card, styled } from '@mui/material'
import { ComponentStory } from '@storybook/react'
import Typography from '../../atom/Typography/Typography'
import GridView from './GridView'

// More on default export: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
export default {
  title: 'Data/GridView',
  component: GridView,
  argTypes: {
    onScrollEnd: {
      action: 'scroll end',
    },
  },
}

const AssetArgs = {
  imageUrl:
    'https://i.seadn.io/gae/dZwzQD2C6oOY62_ebj8Moncn8I_tDRLmdWhGFhw4vN62KhaNrpvVWaqaF-CoSIYIdwuZamVRO-tFxoTvvr6UzjUiKOOam8_NCAO6WA?w=500&auto=format',
  collectionName: 'Seekers',
}

const Container = styled('div')`
  max-width: 1480px;
  margin: 0 auto;
`

const Asset = () => (
  <Card variant="outlined">
    <img src={AssetArgs.imageUrl} alt="asset" />
    <Typography variant="body1" color="text.primary">
      {AssetArgs.collectionName}
    </Typography>
  </Card>
)

const Template: ComponentStory<typeof GridView> = (args) => (
  <Container>
    <GridView onScrollEnd={args.onScrollEnd}>
      {Array(40)
        .fill(0)
        .map((_, index) => (
          <Asset key={index} />
        ))}
    </GridView>
  </Container>
)

export const Display = Template.bind({})
