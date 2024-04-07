import { Loader } from '@futureverse/component-library'
import * as React from 'react'
import { styled, keyframes } from '../styles'
import FutureverseLogo from './FutureverseLogo'
import Icon from './Icon'

type Props = {
  state: 'loading' | 'success'
  title: string
  text?: string
}

const ProgressIndicator = ({ title, text, state }: Props): JSX.Element => {
  const [currentState, setCurrentState] = React.useState<'loading' | 'success'>(
    state
  )
  const [changedstate, setChangedState] = React.useState<boolean>(false)

  React.useEffect(() => {
    if (currentState !== state) {
      setCurrentState(state)
      setChangedState(true)
    }
  }, [state, currentState])

  return (
    <StyledContainer
      changedstate={changedstate}
      onAnimationEnd={() => setChangedState(false)}
    >
      <StyledTopContents isSuccess={state === 'success'}>
        {state === 'success' ? (
          <Icon icon="CheckCircle" size={24} />
        ) : (
          <div
            style={{
              marginBlockEnd: '1.25rem',
              verticalAlign: 'middle',
              justifyContent: 'center',
            }}
          >
            <Loader />
          </div>
        )}

        <h1>{title}</h1>
      </StyledTopContents>

      {text != null && <p>{text}</p>}

      <FutureverseLogo />
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  gap: '$extraLarge',
  display: 'flex',
  flexGrow: 1,
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',

  '& > p': {
    fontFamily: '$ObjektivMk1Thin',
    color: '$colorTertiary',
    fontSize: '$fontMedium',
    lineHeight: 1.48,
  },

  variants: {
    changedstate: {
      true: {
        // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- css only
        animation: `${keyframes({
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        })} 1s ease`,
      },
    },
  },
})

const StyledTopContents = styled('div', {
  flexContainerJustifyAlign: 'center',
  flexDirection: 'column',
  gap: '$normal',

  '& > h1': {
    fontFamily: '$ObjektivMk1Thin',
    fontSize: 'fontExtraLarge',
    lineHeight: 1.2,
    textAlign: 'center',

    '@sm': {
      fontSize: '$fontLarge',
    },
  },

  variants: {
    isSuccess: {
      true: {
        gap: '$large',
        flexDirection: 'row',
        '@sm': {
          flexDirection: 'column',
        },
      },
    },
  },
})

export default ProgressIndicator
