import { SxProps, Theme, styled, Fade, Grow } from '@mui/material';
import {
  CSSProperties,
  FC,
  PropsWithChildren,
  useCallback,
  useState,
} from 'react';

import { IconFont } from '../../atom/IconFont/IconFont';
import { Tooltip } from '../../atom/Tooltip/Tooltip';
import { Typography } from '../../atom/Typography/Typography';

export type CopyButtonProps = {
  value: string;
  color?: string;
  onlyIconChange?: boolean;
  sx?: SxProps<Theme>;
  showTooltip?: boolean;
  height?: CSSProperties['height'];
};

const StyledContainer = styled('div')`
  display: flex;
  align-items: center;
  cursor: pointer;
`;

const StyledContext = styled('div')`
  display: flex;
  flex-direction: row;
  gap: 0.5rem;
  overflow: hidden;
`;

export const CopyButton: FC<PropsWithChildren<CopyButtonProps>> = ({
  value,
  children,
  color,
  sx,
  showTooltip = false,
  onlyIconChange = false,
  height = 24,
}) => {
  const [copying, setCopying] = useState(false);

  const copyAddress = useCallback(() => {
    navigator.clipboard.writeText(value);
    if (!copying) {
      setCopying(true);
      setTimeout(() => {
        setCopying(false);
      }, 3000);
    }
  }, [copying, value, setCopying]);

  return (
    <StyledContainer
      style={{ height }}
      onClick={(e) => {
        e.stopPropagation();
        copyAddress();
      }}
    >
      {copying && !onlyIconChange ? (
        <Grow in={copying}>
          <StyledContext sx={sx}>
            <Typography variant="caption" color="text.secondary">
              Copied!
            </Typography>
            <IconFont name="check_circle" fontSize={20} color={color} />
          </StyledContext>
        </Grow>
      ) : (
        <Fade in={!copying || onlyIconChange}>
          <StyledContext sx={{ minWidth: 0, marginRight: '0.5rem', ...sx }}>
            {children}
            {showTooltip ? (
              <Tooltip title={copying ? ' Copied' : 'Copy'} placement="top">
                <IconFont
                  name={copying ? 'check_circle' : 'content_copy'}
                  fontSize={20}
                  color={color}
                />
              </Tooltip>
            ) : (
              <IconFont
                name={copying ? 'check_circle' : 'content_copy'}
                fontSize={20}
                color={color}
              />
            )}
          </StyledContext>
        </Fade>
      )}
    </StyledContainer>
  );
};

export default CopyButton;
