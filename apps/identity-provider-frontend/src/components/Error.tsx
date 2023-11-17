import { styled, fadeInUp } from '../styles'
import Button from './Button'

const Error = (props: { code: number | string }): JSX.Element => {
  const handleHistoryBack = () => {
    window.history.back()
  }

  return (
    <div className="page">
      <StyledContainer className="container">
        <h1>Error</h1>
        <h3>Oops, something went wrong. {props.code}</h3>
        <Button text="Take me back" onClick={handleHistoryBack} />
      </StyledContainer>
    </div>
  )
}

const StyledContainer = styled('div', {
  gap: '$large',
  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- css only
  animation: `${fadeInUp} 500ms`,
  animationTimingFunction: 'ease-out',
})

export default Error
