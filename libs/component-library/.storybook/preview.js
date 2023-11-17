import { themes } from '@storybook/theming';
import { useDarkMode } from 'storybook-dark-mode';
import React, { useEffect } from 'react';
import { FutureverseThemeProvider, useColorMode } from '../src/index';
import { Box } from '@mui/material';

export const decorators = [
  (Story) => {
    const { toggleColorMode } = useColorMode();
    const colorMode = useDarkMode();

    useEffect(() => {
      toggleColorMode(colorMode ? 'dark' : 'light');
    }, [colorMode, toggleColorMode]);

    return (
      <Box
        className="absolute inset-0 width-full height-full"
        style={{
          backgroundColor: colorMode ? '#000' : '#FFF',
          inset: 0,
          padding: 50,
        }}
      >
        <Story />
      </Box>
    );
  },
  (Story) => {
    return (
      <FutureverseThemeProvider>
        <Story />
      </FutureverseThemeProvider>
    );
  },
];

export const parameters = {
  actions: { argTypesRegex: '^on[A-Z].*' },
  controls: {
    matchers: {
      color: /(background|color)$/i,
      date: /Date$/,
    },
  },
  darkMode: {
    // Set the initial theme
    current: 'dark',
    // Override the default dark theme
    dark: { ...themes.dark, appBg: '#000' },
    // Override the default light theme
    light: { ...themes.light, appBg: '#FFF' },
  },
  parameters: {
    backgrounds: {
      disable: true,
    },
  },
};
