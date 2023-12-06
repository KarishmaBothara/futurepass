import { capitalizeFirstLetter } from '../common'
import { styled } from '../styles'
import Button from './Button'

type Props = {
  enableCustodialSupport: boolean
  loginType: 'email' | 'wallet'
  onClick: () => void
}

const SocialLoginButtons = ({
  enableCustodialSupport,
  loginType,
  onClick,
}: Props): JSX.Element => {
  return (
    <StyledContainer>
      <p>Or choose another path.</p>

      <StyledButtonGroup>
        <form
          id="GoogleLoginForm"
          autoComplete="off"
          action={'/login/social/google'}
          method="post"
        >
          <input type="hidden" name="upstream" value="google" />
          <Button
            text="Google"
            icon="Google"
            gap={8}
            fontSize={14}
            iconSize={16}
            comingSoon={!enableCustodialSupport}
            iconBackgroundSize={16}
            buttonType="roundSecondary"
            disabled={!enableCustodialSupport}
          />
        </form>

        {/* <form
          id="InstagramLoginForm"
          autoComplete="off"
          action={'/login/social/instagram'}
          method="post"
        >
          <input type="hidden" name="upstream" value="instagram" />
          <Button
            text="Instagram"
            icon="Facebook"
            gap={8}
            fontSize={14}
            iconSize={16}
            comingSoon={config.public.enableCustodialSupport === false}
            iconBackgroundSize={16}
            buttonType="roundSecondary"
          />
        </form> */}

        <Button
          text={capitalizeFirstLetter(loginType)}
          icon={loginType === 'email' ? 'Email' : 'Wallet'}
          gap={8}
          fontSize={14}
          iconSize={16}
          width={110}
          comingSoon={!enableCustodialSupport}
          iconBackgroundSize={16}
          buttonType="roundSecondary"
          onClick={onClick}
          disabled={!enableCustodialSupport}
        />
      </StyledButtonGroup>
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  flexDirection: 'column',
  flexContainerJustifyAlign: 'center',
  gap: '$normal',

  '& > p': {
    fontFamily: '$ObjektivMk1Thin',
    fontSize: '$fontMedium',
    color: '$colorTertiary',
    lineHeight: 1.48,
  },
})

const StyledButtonGroup = styled('div', {
  display: 'flex',
  gap: '$medium',
  justifyContent: 'center',

  '@sm': {
    width: '100%',
    gap: '$extraSmall',
  },

  form: {
    display: 'flex',
    width: 'auto',
  },
})

export default SocialLoginButtons
