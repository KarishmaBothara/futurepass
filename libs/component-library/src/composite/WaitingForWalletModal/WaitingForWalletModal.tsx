import { Box, Card, styled } from '@mui/material';
import IconFactory from '../../atom/IconFactory/IconFactory';
import Typography from '../../atom/Typography/Typography';
import Loader from './Loader';

type WaitingForWalletModalProps = {
  message: string;
};

export const WaitingForWalletModal = ({
  message,
}: WaitingForWalletModalProps): JSX.Element => {
  return (
    <StyledCard variant="outlined">
      <>
        <div
          style={{
            marginBlockEnd: '1.25rem',
            verticalAlign: 'middle',
            justifyContent: 'center',
          }}
        >
          <Loader />
        </div>

        <div
          style={{
            maxWidth: '480px',
            textAlign: 'center',
          }}
        >
          <Typography
            variant="h3"
            sx={{
              marginBlockEnd: '2rem',
            }}
          >
            Waiting for wallet...
          </Typography>
          <StyledSection variant="body2" color="secondary.light">
            {message}
          </StyledSection>
        </div>
      </>

      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        width="100%"
        mt={4}
      >
        <Typography variant="caption" color="secondary.light">
          Powered by
        </Typography>
        <StyledFVLogo>
          <IconFactory name="FV" />
        </StyledFVLogo>
      </Box>
    </StyledCard>
  );
};

const StyledCard = styled(Card)(({ theme }) => ({
  padding: 24,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  borderRadius: 8,

  [theme.breakpoints.up('md')]: {
    width: 648,
    padding: 48,
  },
}));

const StyledFVLogo = styled('div')({
  cursor: 'pointer',
});

const StyledSection = styled(Typography)({
  marginBottom: 20,
  textAlign: 'center',
});
