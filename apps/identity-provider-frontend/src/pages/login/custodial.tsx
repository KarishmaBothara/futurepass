import { Loader } from '@futureverse/component-library'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import * as React from 'react'
import { useSearchParams } from 'react-router-dom'
import { getOtpErrorMessage, hush } from '../../common'
import {
  Button,
  FutureverseLogo,
  Icon,
  Input,
  SocialLoginButtons,
  FuturePassInfo,
  VerifyOTP,
  CODE_MAX_LENGTH,
} from '../../components'
import { useDimensions, useKeyTrigger } from '../../hooks'
import { keyframes, styled } from '../../styles'

type Props = {
  enableCustodialSupport: boolean
}

const emptyCodeArray = Array.from({ length: CODE_MAX_LENGTH }, () => '')

const Custodial = ({ enableCustodialSupport }: Props): JSX.Element => {
  const [loginHint, setLoginHint] = React.useState<
    'email' | 'social' | undefined
  >(undefined)
  const [targetSSO, setTargetSSO] = React.useState<'google' | undefined>(
    undefined
  )

  const [URLSearchParams] = useSearchParams()
  React.useEffect(() => {
    const hint = URLSearchParams.get('hint')
    if (hint === 'social') {
      setLoginHint('social')

      const target = URLSearchParams.get('target')
      if (target === 'google') {
        setTargetSSO('google')
      }
    }

    if (hint === 'email') {
      setLoginHint('email')
    }
  }, [URLSearchParams])

  const [email, setEmail] = React.useState('')
  const [isOTPSent, setOtpSent] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const [code, setCode] = React.useState<string[]>(emptyCodeArray)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [codeValidationError, setCodeValidationError] = React.useState<
    string | null
  >(null)
  const [showInfo, setShowInfo] = React.useState<boolean>(false)

  const [isRedirectingToSSO, setIsRedirectingToSSO] =
    React.useState<boolean>(false)

  React.useEffect(() => {
    if (loginHint === 'social') {
      switch (targetSSO) {
        // Instagram Login is not supported in upcoming release, uncomment following when required. TAG:IG_SUPPORT
        // case 'instagram': {
        //   const instagramLoginForm = document.getElementById(
        //     'InstagramLoginForm'
        //   ) as HTMLFormElement | null
        //   if (instagramLoginForm) {
        //     instagramLoginForm.submit()
        //     setIsRedirectingToSSO(true)
        //   }
        //   break
        // }
        case 'google': {
          // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- it is safe since we know that GoogleLoginForm exists
          const googleLoginForm = document.getElementById(
            'GoogleLoginForm'
          ) as HTMLFormElement | null
          if (googleLoginForm) {
            googleLoginForm.submit()
            setIsRedirectingToSSO(true)
          }
          break
        }
        default:
          break
      }
    }
  }, [loginHint, targetSSO])

  const onClickWalletButton = () => {
    window.location.replace(
      document.referrer === window.location.href
        ? window.location.origin
        : document.referrer
    )
  }

  const { isMobile } = useDimensions()
  const onEmailSubmit = React.useCallback(async () => {
    try {
      setCodeValidationError(null)
      setCode(emptyCodeArray)
      const validEmail = hush(t.Email.decode(email))
      if (validEmail == null) {
        setErrorMessage('Please enter a valid email.')
        return
      }

      setLoading(true)
      const res = await fetch('/login/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })
      if (res.status === 200) {
        const emailOtpResponse = t
          .type({ isOtpGenerated: t.boolean, retryRemainingTime: t.number })
          .decode(await res.json())
        if (E.isRight(emailOtpResponse)) {
          if (emailOtpResponse.right.isOtpGenerated) {
            setEmail(email)
            setOtpSent(true)
          } else {
            setErrorMessage(
              `Fail to send the one-time password, please retry in ${emailOtpResponse.right.retryRemainingTime} seconds`
            )
            return
          }
        }
      }

      setErrorMessage(`Fail to send the one-time password, please try again`)
      return
    } catch (e) {
      // TODO: show error
    } finally {
      setLoading(false)
    }
  }, [email, setOtpSent, setEmail, setCodeValidationError, setLoading])

  const verifyEmail = React.useCallback(async () => {
    try {
      setLoading(true)
      setCodeValidationError(null)
      const otp = code.join('').toString()

      if (otp.length < CODE_MAX_LENGTH) {
        setLoading(false)
        setCodeValidationError('Please enter 6-digit code')
        return
      }

      const signInRes = await fetch('/login/email/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      })

      const signInR = t
        .type({ redirectTo: t.string })
        .decode(await signInRes.json())

      if (E.isLeft(signInR)) {
        setLoading(false)
        setCodeValidationError(getOtpErrorMessage(signInR))
        return
      }

      window.location.href = signInR.right.redirectTo
    } catch (e) {
      // TODO: show error
    }
  }, [email, code, setLoading, setCodeValidationError])

  const isInvalidCode = React.useMemo(() => {
    return (
      codeValidationError != null &&
      codeValidationError === 'Password is no longer valid'
    )
  }, [codeValidationError])

  const onVerifyOTP = React.useCallback(() => {
    if (isInvalidCode) {
      void onEmailSubmit()
    } else {
      void verifyEmail()
    }
  }, [verifyEmail, isInvalidCode, onEmailSubmit])

  useKeyTrigger({
    key: 'Enter',
    onKeyDown: isOTPSent ? onVerifyOTP : onEmailSubmit,
  })

  if (showInfo) {
    return <FuturePassInfo onClick={() => setShowInfo((state) => !state)} />
  }

  if (loading || isRedirectingToSSO) {
    return (
      <div className="page">
        <Loader />
      </div>
    )
  }

  if (isOTPSent) {
    return (
      <div className="page">
        <StyledContainer className="container">
          <VerifyOTP
            code={code}
            email={email}
            isInvalidCode={isInvalidCode}
            codeValidationError={codeValidationError}
            setCode={setCode}
            sendNewCode={() => {
              void onEmailSubmit()
            }}
            onClick={onVerifyOTP}
          />
        </StyledContainer>
      </div>
    )
  }

  return (
    <div className="page">
      <StyledContainer className="container">
        <StyledTitleWrapper>
          <StyledTextContainer>
            <h1>Begin your journey.</h1>
            <p>FuturePass makes the metaverse simpler and safer.</p>
          </StyledTextContainer>
          <p>Connect with your email.</p>
          <StyledInputContainer>
            <Input
              type="email"
              value={email}
              setValue={setEmail}
              placeHolder="email@example.com"
              allowSiblingEmails={false}
              setErrorMessage={setErrorMessage}
              isError={errorMessage != null}
            />
            <Button
              buttonType="inputFieldButton"
              text=" "
              icon="ChevronRight"
              iconSize={16}
              iconBackgroundSize={27}
              onClick={() => {
                void onEmailSubmit()
              }}
              useHoverColor={email.length > 0 ? 'colorPrimary' : undefined}
            />
            <StyledErrorMessage hasError={errorMessage != null}>
              <Icon className="icon-left" icon="Info" size={13} />
              <span>{errorMessage}</span>
            </StyledErrorMessage>
          </StyledInputContainer>
        </StyledTitleWrapper>

        <SocialLoginButtons
          enableCustodialSupport={enableCustodialSupport}
          loginType="wallet"
          onClick={onClickWalletButton}
        />
        {/* eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- isOTPSent could be true */}
        {(isOTPSent || isMobile) && (
          <FutureverseLogo onClick={() => setShowInfo((state) => !state)} />
        )}
        {/* eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- isOTPSent could be true */}
        {!isOTPSent && !isMobile && (
          <FutureverseLogo onClick={() => setShowInfo((state) => !state)} />
        )}
      </StyledContainer>
    </div>
  )
}

const StyledContainer = styled('div', {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexDirection: 'column',
  textAlign: 'center',
  flexGrow: 1,
  gap: '$small',
  width: '100%',
  height: '100%',
  paddingInline: '48px',

  '@sm': {
    paddingInline: 'unset',
  },
})

const StyledTextContainer = styled('section', {
  flexDirection: 'column',
  flexContainerJustifyAlign: 'center',
  fontFamily: '$ObjektivMk1Thin',
  gap: '$normal',
  marginBlockEnd: '$normal',

  '& > h1': {
    fontSize: '$fontExtraLarge',
    fontWeight: 250,
    lineHeight: 1.2,

    '@sm': {
      fontSize: '$fontLarge',
    },
  },

  '& > p': {
    fontFamily: '$ObjektivMk1Medium',
    color: '$colorTertiary',
    fontSize: '$fontMedium',
    lineHeight: 1.48,

    '@sm': {
      maxWidth: '296px',
    },
  },
})

const StyledInputContainer = styled('div', {
  position: 'relative',
  width: '100%',
  marginBlock: '$normal $extraLarge',
})

const StyledTitleWrapper = styled('div', {
  width: '100%',
})

const StyledErrorMessage = styled('div', {
  lineHeight: 1.1,
  display: 'flex',
  alignSelf: 'flex-start',
  fontSize: '$fontExtraSmall',
  position: 'absolute',
  top: 56,
  left: 0,

  variants: {
    hasError: {
      true: {
        // eslint-disable-next-line @typescript-eslint/restrict-template-expressions -- css only
        animation: `${keyframes({
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        })} 0.5s ease`,
      },
      false: {
        display: 'none',
      },
    },
  },
})

export default Custodial
