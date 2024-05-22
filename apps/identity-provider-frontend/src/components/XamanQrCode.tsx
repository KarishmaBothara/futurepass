import { Button } from '@futureverse/component-library'
import { Box } from '@mui/material'
import React from 'react'
import { CreatedPayload } from 'xumm-sdk/dist/src/types'
import { styled } from '../styles'

type XamanQrCodeProps = {
  payload: CreatedPayload
}

export default function XamanQrCode({
  payload,
}: XamanQrCodeProps): JSX.Element {
  const [showQrCode, setShowQrCode] = React.useState(!payload.pushed)

  return (
    <StyledContainer>
      <h1>Continue with Xaman</h1>
      {showQrCode ? (
        <Box>
          <TextContainer>Please scan the QR code in your wallet</TextContainer>
          <Spacer marginTop={'32px'} />
          <ImageWrapper>
            <img
              src={payload.refs.qr_png}
              alt="XRP QR code"
              style={{
                width: '100%',
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                aspectRatio: 1,
                marginInline: 'auto',
                display: 'flex',
                padding: '10px',
                maxWidth: '338px',
              }}
            />
          </ImageWrapper>
        </Box>
      ) : (
        <Box>
          <Spacer marginTop={'48px'} />
          <TextContainer>Xaman wallet connected successfully!</TextContainer>
          <Spacer marginTop={'24px'} />
          <TextContainer>
            Please authorize FuturePass in your mobile wallet.
          </TextContainer>
          <TextNotReceived>
            Didn&apos;t receive a signature request in wallet?
          </TextNotReceived>
          <Button
            variant="text"
            onClick={() => {
              setShowQrCode(true)
            }}
          >
            <ButtonText>Scan QR code instead</ButtonText>
          </Button>
        </Box>
      )}
    </StyledContainer>
  )
}

const StyledContainer = styled('div', {
  display: 'flex',
  width: '375px',
  flexDirection: 'column',
  border: '1px solid $colorQuaternary',
  borderRadius: '4px',
  fontFamily: '$ObjektivMk1XBold',
  gap: '$extraLarge',
  paddingLeft: '$extraLarge',
  paddingRight: '$extraLarge',
  paddingBottom: '$extraLarge',

  '& > h1': {
    padding: '$extraLarge $extraLarge 0px 0px',
    fontSize: '$fontHead',
  },

  '& > p': {
    paddingLeft: '$extraLarge',
    paddingRight: '$extraLarge',
    fontFamily: '$ObjektivMk1Thin',
    color: '$colorTertiary',
    fontSize: '1rem',
    lineHeight: 1.48,
  },

  '@sm': {
    border: 'none',
    height: '100%',
    justifyContent: 'flex-start',
  },

  variants: {
    hasNoText: {
      true: {
        justifyContent: 'center',
        '@sm': {
          justifyContent: 'flex-start',
        },
      },
    },
  },
})

const TextContainer = styled('div', {
  fontFamily: '$ObjektivMk1Thin',
  fontWeight: 500,
  fontSize: '1rem',
  lineHeight: '1.48rem',
  letterSpacing: '0.01071em',
  color: '#fff',
})

const Spacer = styled('div', {
  variants: {
    marginTop: {
      '24px': {
        marginTop: '24px',
      },
      '48px': {
        marginTop: '48px',
      },
      '12px': {
        marginTop: '12px',
      },
      '32px': {
        marginTop: '32px',
      },
    },
  },
})

const TextNotReceived = styled('div', {
  fontFamily: '$ObjektivMk1Thin',
  fontWeight: 400,
  fontSize: '0.75rem',
  lineHeight: '1.11rem',
  letterSpacing: '0.03333em',
})

const ButtonText = styled('div', {
  fontSize: '14px',
  fontWeight: 700,
  fontFamily: '$ObjektivMk1Thin',
})

const ImageWrapper = styled('div', {
  backgroundColor: '#2C49FF',
  position: 'relative',
})
