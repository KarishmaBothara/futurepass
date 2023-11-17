const wagmi = 'libs/experience-sdk/src/wagmi/index.ts';
const web3react = 'libs/experience-sdk/src/web3-react/index.ts';

module.exports = (options) => {
  return {
    ...require('@nx/react/plugins/bundle-rollup')(options),
    input: [options.input.index, wagmi, web3react],
    output: {
      ...options.output,
      entryFileNames: (x) => {
        // if (x.facadeModuleId.endsWith(wagmi)) return 'src/wagmi/index.js';
        // if (x.facadeModuleId.endsWith(web3react))
        //   return 'src/web3-react/index.js';
        return '[name].js';
      },
    },
  };
};
