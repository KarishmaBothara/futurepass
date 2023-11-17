import { Box, MenuItem, styled } from '@mui/material';

import IconFactory from '../../atom/IconFactory/IconFactory';
import { Select, SelectProps } from '../../atom/Select/Select';
import { NetworkName } from '../../utils/constant';

const Networks: { id: NetworkName; text: string }[] = [
  { id: 'Root', text: 'Root Network' },
  { id: 'Ethereum', text: 'Ethereum Network' },
];

const StyledBox = styled(Box)`
  display: flex;
  gap: 0.5rem;
  align-items: 'center';
`;

const NetworkSelect: React.FC<SelectProps> = (props) => {
  return (
    <Select
      {...props}
      renderValue={(value) => {
        return (
          <StyledBox>
            <IconFactory name={value as NetworkName} />
            {Networks.find(({ id }) => id === value)?.text || 'None'}
          </StyledBox>
        );
      }}
    >
      {Networks.map(({ id, text }) => (
        <MenuItem value={id} key={id}>
          <StyledBox>
            <IconFactory name={id} />
            {text}
          </StyledBox>
        </MenuItem>
      ))}
    </Select>
  );
};

export default NetworkSelect;
