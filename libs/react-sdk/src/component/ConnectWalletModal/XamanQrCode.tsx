import { Button, Typography } from '@futureverse/component-library'
import { Box, styled } from '@mui/material'
import React from 'react'
import { CreatedPayload } from 'xumm-sdk/dist/src/types'

type XamanQrCodeProps = {
  payload: CreatedPayload
}

const ImageWrapper = styled(Box)({
  backgroundColor: '#2C49FF',
  position: 'relative',
})

// TODO: implement proper UI once designs are done
export default function XamanQrCode({
  payload,
}: XamanQrCodeProps): JSX.Element {
  const [showQrCode, setShowQrCode] = React.useState(!payload.pushed)

  return (
    <Box
      display="flex"
      flexDirection="column"
      justifyContent="flex-start"
      marginTop="32px"
    >
      {showQrCode ? (
        <Box display="flex" flexDirection="column" justifyContent="center">
          <Typography
            variant="body2"
            justifySelf="flex-start"
            marginBottom="32px"
          >
            Please scan the QR code in your wallet
          </Typography>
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
          <Typography variant="body2">
            Xaman wallet connected successfully!
          </Typography>
          <Typography variant="body2" marginTop="24px">
            Please authorize FuturePass in your mobile wallet.
          </Typography>
          <Typography variant="caption" marginTop="48px" marginBottom="12px">
            Didn&apos;t receive a signature request in wallet?
          </Typography>
          <Button
            variant="text"
            onClick={() => {
              setShowQrCode(true)
            }}
          >
            Scan QR code instead
          </Button>
        </Box>
      )}
    </Box>
  )
}
