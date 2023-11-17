import { styled } from '@mui/material'
import { ComponentStory } from '@storybook/react'

import Typography from '../Typography/Typography'
import IconFont, { IconFontProps } from './IconFont'

const argTypes = {
  title: 'Icons/IconFont',
  component: IconFont,
}

export default argTypes

const StyledTypography = styled(Typography)`
  margin: 10px 0;
`

const StyledIconFont = styled(IconFont)`
  display: inline-block;
  margin: 0 10px;
`

const DarkTemplate: ComponentStory<typeof IconFont> = (args: IconFontProps) => (
  <div>
    <StyledTypography variant="h6">Send</StyledTypography>
    <StyledIconFont name="send" color="primary.main" />
    <StyledIconFont name="send" color="primary.main" fill />

    <StyledTypography variant="h6">Home</StyledTypography>
    <StyledIconFont name="dashboard" color="primary.main" />
    <StyledIconFont name="dashboard" color="primary.main" fill />

    <StyledTypography variant="h6">Assets</StyledTypography>
    <StyledIconFont name="category" color="primary.main" />
    <StyledIconFont name="category" color="primary.main" fill />

    <StyledTypography variant="h6">Lock</StyledTypography>
    <StyledIconFont name="lock" color="primary.main" />
    <StyledIconFont name="lock" color="primary.main" fill />

    <StyledTypography variant="h6">Chevron</StyledTypography>
    <StyledIconFont name="chevron_left" color="primary.main" />
    <StyledIconFont name="chevron_right" color="primary.main" />

    <StyledTypography variant="h6">Visibility</StyledTypography>
    <StyledIconFont name="visibility" color="primary.main" />
    <StyledIconFont name="visibility" color="primary.main" fill />

    <StyledTypography variant="h6">Visibility Off</StyledTypography>
    <StyledIconFont name="visibility_off" color="primary.main" />
    <StyledIconFont name="visibility_off" color="primary.main" fill />

    <StyledTypography variant="h6">Add & Remove</StyledTypography>
    <StyledIconFont name="add" color="primary.main" />
    <StyledIconFont name="remove" color="primary.main" />

    <StyledTypography variant="h6">Fixed color value</StyledTypography>
    <StyledIconFont name="visibility_off" color="#D2015C" />
    <StyledIconFont name="visibility_off" color="#D2015C" fill />
  </div>
)

export const Default = DarkTemplate.bind({})
