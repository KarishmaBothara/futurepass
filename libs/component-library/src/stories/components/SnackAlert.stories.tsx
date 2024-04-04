import { AlertColor, Snackbar, styled } from '@mui/material'
import { ComponentStory } from '@storybook/react'

import { ReactNode } from 'react'
import { Button, Typography, useSnackAlert } from '../../index'

const argTypes = {
  title: 'Feedback/SnackAlert',
  component: Snackbar,
}

export default argTypes

const StyledTypography = styled(Typography)`
  margin: 20px 0;
`

const list: { msg: string; type: AlertColor }[] = [
  { msg: 'Crypto Asset send successfully', type: 'success' },
  { msg: 'Blockchain Transaction pending', type: 'warning' },
  { msg: 'Blockchain Transaction failed', type: 'error' },
  { msg: 'There is async update for you assets', type: 'info' },
]

const AlertTestComp = () => {
  const { openAlert } = useSnackAlert()

  const handleClickOpen = (message: ReactNode, type: AlertColor) => () => {
    if (type === 'warning') {
      openAlert(
        <>
          {message}
          <Button variant="text" size="small" className="ml-4">
            Undo
          </Button>
        </>,
        type
      )
    } else {
      openAlert(message, type)
    }
  }

  return (
    <div className="flex flex-col">
      {list.map((item, index) => (
        <>
          <StyledTypography variant="h6">{item.type}</StyledTypography>
          <Button
            key={index}
            onClick={handleClickOpen(item.msg, item.type)}
            style={{
              width: 'max-content',
              marginBottom: 10,
            }}
          >
            {item.msg}
          </Button>
        </>
      ))}
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- test component
const Template: ComponentStory<any> = () => <AlertTestComp />

export const SnackAlert = Template.bind({})
