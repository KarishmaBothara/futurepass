import { Box, css, Link, styled, BoxProps } from '@mui/material';
import { Variant } from '@mui/material/styles/createTypography';
import { IconFont } from '../../atom/IconFont/IconFont';
import { Typography } from '../../atom/Typography/Typography';

type Props = {
  text: string;
  variant: Variant;
  hasIcon?: boolean;
  onClick?: () => void;
};

const StyledContainer = styled(Box)(
  ({ theme }) => css`
    &:hover {
      color: ${theme.palette.text.secondary};
    }
  `
);

const StyledIconFont = styled(IconFont)`
  pointer: cursor;
  transition: color 0.3s ease-in-out;
`;

export const LinkIconText = ({
  variant,
  text,
  hasIcon = true,
  onClick,
  color,
  ...props
}: Props & BoxProps) => {
  return (
    <StyledContainer color={color || 'inherit'} {...props}>
      <Box display="flex" alignItems="center" gap={1}>
        {hasIcon && (
          <StyledIconFont
            name="open_in_new"
            fontSize={variant === 'body1' ? 20 : 14}
          />
        )}
        <Link
          component="button"
          underline="none"
          sx={{
            position: 'relative',
            backgroundColor: 'inherit',
            color: 'inherit',

            '&::before': {
              content: '""',
              position: 'absolute',
              bottom: '-2px',
              left: 0,
              width: '100%',
              height: '1px',
              backgroundColor: color || 'primary.main',
            },

            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: '-2px',
              left: 0,
              width: 0,
              height: '1px',
              backgroundColor: 'text.secondary',
              transition: 'width 0.3s cubic-bezier(0.215, 0.61, 0.355, 1)',
            },

            '&:hover': {
              '&::after': {
                width: '100%',
              },
            },
          }}
          variant={variant}
          onClick={onClick}
        >
          <Typography
            variant={variant}
            sx={{
              color: 'inherit',
              transition: 'color 0.3s ease-in-out',
            }}
          >
            {text}
          </Typography>
        </Link>
      </Box>
    </StyledContainer>
  );
};

export default LinkIconText;
