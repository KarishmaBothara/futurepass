import { Alert, AlertTitle, styled } from '@mui/material'
import { ComponentStory } from '@storybook/react'
import Button from '../../atom/Button/Button'
import Typography from '../../atom/Typography/Typography'

const argTypes = {
  title: 'Feedback/Alert',
  component: Alert,
  argTypes: {
    severity: {
      defaultValue: 'success',
      control: { type: 'select' },
      options: ['success', 'warning', 'error', 'info'],
    },
    variant: {
      defaultValue: 'standard',
      control: { type: 'select' },
      options: ['standard', 'outlined'],
    },
  },
}

const StyledTypography = styled(Typography)`
  margin: 20px;
`

const StyledAlert = styled(Alert)`
  width: max-content;
  margin-bottom: 16px;
`

export default argTypes

const Template: ComponentStory<typeof Alert> = ({ severity, variant }) => (
  <>
    <StyledTypography variant="h6">{variant?.toUpperCase()}</StyledTypography>
    <StyledAlert
      className="mb-4 w-max"
      severity={severity}
      variant={variant}
      action={
        <Button variant="text" size="small">
          Undo
        </Button>
      }
    >
      <AlertTitle>{severity?.toUpperCase()}</AlertTitle>
      This is the supporting copy for the alert, if required. Delete if not
      required.
    </StyledAlert>
    <StyledAlert
      className="mb-4 w-max"
      severity={severity}
      variant={variant}
      onClose={() => {
        // noOp
      }}
    >
      <AlertTitle>{severity?.toUpperCase()}</AlertTitle>
      This is the supporting copy for the alert, if required. Delete if not
      required.
    </StyledAlert>
  </>
)

export const alert = Template.bind({})
