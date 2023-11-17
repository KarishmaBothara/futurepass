import { ComponentStory } from '@storybook/react';
import Loader from './Loader';

export default {
  title: 'Animation/Loader',
  component: Loader,
  parameters: {
    backgrounds: { default: '#262626' },
  },
};

const Template: ComponentStory<typeof Loader> = (commonArgs) => {
  return <Loader {...commonArgs} />;
};

export const Display = Template.bind({});
