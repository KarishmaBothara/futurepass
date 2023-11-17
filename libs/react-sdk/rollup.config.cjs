const nrwlConfig = require('@nx/react/plugins/bundle-rollup');

module.exports = (config) => {
  const nxConfig = nrwlConfig(config);
  return {
    ...nxConfig,
    output: {
      ...nxConfig.output,
      preserveModules: true,
      preserveModulesRoot: 'libs/react-sdk',
    },
  };
};
