import path from 'path';
import type { StorybookConfig } from '@storybook/react-webpack5';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|ts|tsx|mdx)'],
  addons: [
    '@storybook/addon-essentials',
    '@storybook/addon-interactions',
    '@nx/react/plugins/storybook',
  ],
  framework: {
    name: '@storybook/react-webpack5',
    options: {},
  },
  features: {
    storyStoreV7: false,
  },
  webpackFinal: async (config, { configType }) => {
    if (config.resolve?.alias) {
      const alias = config.resolve.alias as any;
      alias['src'] = path.resolve(__dirname, '../src');
    }

    if (config.module?.rules) {
      const fileLoaderRule = config.module.rules.find(
        (rule: any) => rule.test && rule.test.test('.svg')
      );

      (fileLoaderRule as any).exclude = /svg$/;

      // From react webpack config
      config.module.rules.push({
        test: /\.svg$/,
        use: [
          {
            loader: require.resolve('@svgr/webpack'),
            options: {
              icon: true,
            },
          },
          {
            loader: require.resolve('file-loader'),
            options: {
              name: 'static/media/[name].[hash].[ext]',
            },
          },
        ],
      });
    }
    // Return the altered config
    return config;
  },
};

export default config;

// To customize your webpack configuration you can use the webpackFinal field.
// Check https://storybook.js.org/docs/react/builders/webpack#extending-storybooks-webpack-config
// and https://nx.dev/recipes/storybook/custom-builder-configs
