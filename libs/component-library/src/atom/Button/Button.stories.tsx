import { Box, styled } from '@mui/material'
import ReverseColorModeProvider from '../../providers/ReverseColorModeProvider'
import IconFont from '../IconFont/IconFont'
import Typography from '../Typography/Typography'
import Button from './Button'
import IconButton from './IconButton'

// More on default export: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
export default {
  title: 'Input/Button',
  component: Button,
}

const commonArgs = {
  children: `Futureverse`,
}

const StyledTypography = styled(Typography)`
  margin: 40px 0;
`

const StyledButton = styled(Button)`
  display: flex;
  margin-bottom: 20px;
`

const ButtonTemplate = (variant, color) => {
  return (
    <div>
      <StyledTypography variant="h4">{color.toUpperCase()}</StyledTypography>

      <StyledTypography variant="h6">Large</StyledTypography>
      <StyledButton
        {...commonArgs}
        startIcon={<IconFont name="send" />}
        variant={variant}
        color={color}
        size="large"
      />

      <StyledTypography variant="h6">Medium</StyledTypography>
      <StyledButton
        {...commonArgs}
        startIcon={<IconFont name="send" />}
        variant={variant}
        color={color}
      />

      <StyledTypography variant="h6">Small</StyledTypography>
      <StyledButton
        {...commonArgs}
        startIcon={<IconFont name="send" />}
        variant={variant}
        color={color}
        size="small"
      />

      <StyledTypography variant="h6">Selected</StyledTypography>
      <StyledButton
        {...commonArgs}
        selected
        variant={variant}
        color={color}
        startIcon={<IconFont name="send" />}
      />

      <StyledTypography variant="h6">Disabled & Loading</StyledTypography>
      <StyledButton {...commonArgs} disabled variant={variant} color={color} />
      <StyledButton {...commonArgs} loading variant={variant} color={color} />

      <StyledTypography variant="h6">Icon button</StyledTypography>
      <IconButton
        style={{ marginRight: 8 }}
        variant={variant}
        color={color}
        size="large"
      >
        <IconFont name="send" />
      </IconButton>
      <IconButton style={{ marginRight: 8 }} variant={variant} color={color}>
        <IconFont name="send" />
      </IconButton>
      <IconButton
        style={{ marginRight: 8 }}
        variant={variant}
        color={color}
        size="small"
      >
        <IconFont name="send" fontSize="20px" />
      </IconButton>

      <StyledTypography variant="h6">Selected Icon button</StyledTypography>
      <IconButton
        style={{ marginRight: 8 }}
        variant={variant}
        color={color}
        size="large"
        selected
      >
        <IconFont name="send" />
      </IconButton>
    </div>
  )
}

// More on component templates: https://storybook.js.org/docs/react/writing-stories/introduction#using-args
const Template = ({ variant }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-around',
      gap: '3rem',
    }}
  >
    {ButtonTemplate(variant, 'primary')}
    {ButtonTemplate(variant, 'secondary')}
  </div>
)

export const Contained = Template.bind({})
Contained.args = {
  variant: 'contained',
}

export const Outlined = Template.bind({})
Outlined.args = {
  variant: 'outlined',
}

export const Text = Template.bind({})
Text.args = {
  variant: 'text',
}

export const Reversed = ({ variant }) => (
  <Box
    backgroundColor="primary.main"
    color="primary.dark"
    fullWidth
    style={{ marginLeft: -50, paddingLeft: 50 }}
  >
    <ReverseColorModeProvider>{Template({ variant })}</ReverseColorModeProvider>
  </Box>
)
Reversed.arg = {
  variant: 'outlined',
}
