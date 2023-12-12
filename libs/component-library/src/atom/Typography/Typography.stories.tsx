import { ComponentStory } from '@storybook/react'
import { styled } from '@mui/material'
import Typography from './Typography'

const argTypes = {
  title: 'Themes/Typography',
  component: Typography,
  argTypes: {
    error: {
      defaultValue: false,
      control: { type: 'boolean' },
    },
    value: {
      name: 'Content',
      defaultValue: 'Hello there!',
      type: 'string',
    },
  },
}

export default argTypes

const StyledTypography = styled(Typography)`
  display: block;
  padding: 10px;
`

const Template: ComponentStory<typeof Typography> = (args) => {
  return (
    <>
      <StyledTypography variant="h1">
        H1. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="h2">
        H2. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="h3">
        H3. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="h4">
        H4. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="h5">
        H5. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="h6">
        H6. Lorem ipsum dolor sit amet.
      </StyledTypography>

      <StyledTypography variant="subtitle1">
        subtitle1. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="subtitle2">
        subtitle2. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="body1">
        Body1. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="body2">
        Body2. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="button">
        Button. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="caption">
        Caption. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="captionBold">
        CaptionBold. Lorem ipsum dolor sit amet.
      </StyledTypography>
      <StyledTypography variant="overline">
        Overline. Lorem ipsum dolor sit amet.
      </StyledTypography>
    </>
  )
}

export const Default = Template.bind({})
