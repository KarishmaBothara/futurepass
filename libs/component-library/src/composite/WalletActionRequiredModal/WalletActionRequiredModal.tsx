import { Box, styled } from '@mui/material';
import IconFactory from '../../atom/IconFactory/IconFactory';
import IconFont from '../../atom/IconFont/IconFont';
import Loader from '../../atom/Loader/Loader';
import Typography from '../../atom/Typography/Typography';

type Props = {
  state: 'loading' | 'success';
  title?: string;
  text?: string;
  contents?: React.ReactNode;
};

/**
 * Displays a modal component for wallet action that requires user attention.
 * @param {string} [props.title] - The title of the modal.
 * @param {string} [props.text] - The text content of the modal.
 * @param {'loading' | 'success'} props.state - The state of the modal. Can be 'loading' or 'success'.
 *  @param {'React.ReactNode'} props.contents - Additional contents to be rendered inside the modal.
 */
const WalletActionRequiredModal = ({
  title,
  text,
  state,
  contents,
}: Props): JSX.Element => {
  return (
    <StyledContainer sx={{ backgroundColor: 'primary.dark' }}>
      <StyledTopContent>
        {state === 'loading' ? (
          <Loader />
        ) : (
          <IconFont name="check_circle" fontSize={48} />
        )}
        {title != null && <Typography variant="h3">{title}</Typography>}
      </StyledTopContent>
      {text != null && (
        <Typography variant="body2" align="center" color="text.secondary">
          {text}
        </Typography>
      )}
      {contents}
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
        <IconFactory name="FV" />
      </Box>
    </StyledContainer>
  );
};

const StyledContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  width: '100%',
  padding: '1.5rem',
  gap: '2rem',
  border: '1px solid #767676',
  borderRadius: '0.5rem',

  [theme.breakpoints.up('md')]: {
    width: '648px',
    padding: '3rem',
  },
}));

const StyledTopContent = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  gap: '1rem',
});

export default WalletActionRequiredModal;
