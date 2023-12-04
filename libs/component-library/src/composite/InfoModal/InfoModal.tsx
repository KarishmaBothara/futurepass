import { Box, Divider, Typography, styled } from '@mui/material';
import React from 'react';
import { Button } from '../../atom/Button/Button';
import { IconFontName, IconFont } from '../../atom/IconFont/IconFont';

type Props = {
  title: string;
  contents: React.ReactNode;
  buttonTitle?: string;
  iconFontName?: IconFontName;
  onClick?: () => void;
  onCancel?: () => void;
};

const InfoModal = ({
  iconFontName,
  title,
  contents,
  buttonTitle,
  onCancel,
  onClick,
}: Props): JSX.Element => {
  const handleOnClick = React.useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      onClick?.();
    },
    [onClick]
  );

  const handleOnCancel = React.useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      onCancel?.();
    },
    [onCancel]
  );

  return (
    <StyledContainer>
      <StyledTopContent>
        {iconFontName && <IconFont name={iconFontName} fontSize={20} />}
        <Typography variant="subtitle1" align="left">
          {title}
        </Typography>
      </StyledTopContent>
      <Divider />
      <StyledMainContent>{contents}</StyledMainContent>
      <StyledButtonContent>
        {onCancel != null && (
          <Button variant="text" onClick={handleOnCancel}>
            Cancel
          </Button>
        )}
        {buttonTitle != null && onClick != null && (
          <Button variant="outlined" onClick={handleOnClick}>
            {buttonTitle}
          </Button>
        )}
      </StyledButtonContent>
    </StyledContainer>
  );
};

const StyledContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  background: 'black',
  width: '100%',
  border: '1px solid #767676',
  borderRadius: '0.5rem',
  maxHeight: '100vh',
  overflow: 'auto',

  // Hide the scrollbar for webkit-based browsers (Chrome, Safari, Edge)
  '&::-webkit-scrollbar': {
    display: 'none',
  },

  // Hide the scrollbar for Firefox
  scrollbarWidth: 'none',
  '-ms-overflow-style': 'none',

  [theme.breakpoints.up('md')]: {
    width: '648px',
  },
}));

const StyledTopContent = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '0.5rem',
  padding: '2rem',
});

const StyledMainContent = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  padding: '2rem',
});

const StyledButtonContent = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  paddingInline: '2rem',
  paddingBottom: '2rem',
  alignSelf: 'flex-end',
  gap: '1rem',
});

export default InfoModal;
