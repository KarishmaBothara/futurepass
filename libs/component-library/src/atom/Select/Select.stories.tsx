import { Box, MenuItem } from '@mui/material';
import { ComponentStory } from '@storybook/react';
import Select from './Select';

const argTypes = {
  title: 'Input/Select',
  component: Select,
};

const selectItems = [
  <MenuItem value="first" key={1}>
    First Item
  </MenuItem>,
  <MenuItem value="second" key={2}>
    Second Item
  </MenuItem>,
];

export default argTypes;

const Template: ComponentStory<typeof Select> = (args) => {
  return (
    <Box width="200px">
      <Select {...args} />
    </Box>
  );
};

export const Default = Template.bind({});
Default.args = {
  value: 'second',
  children: selectItems,
  variant: 'standard',
};
