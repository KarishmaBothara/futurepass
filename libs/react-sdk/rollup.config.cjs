/* eslint-disable @typescript-eslint/no-unsafe-call -- it is rollup config */
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- it is rollup config */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- it is rollup config */
/* eslint-disable @typescript-eslint/no-var-requires -- it is rollup config */
/* eslint-disable @typescript-eslint/no-unsafe-return -- it is rollup config */
/* eslint-disable no-undef -- it is rollup config */

const nrwlConfig = require('@nx/react/plugins/bundle-rollup');

module.exports = (config) => {
  const nxConfig = nrwlConfig(config);
  // console.log(nxConfig.plugins);
  // console.log({
  //   ...nxConfig,
  //   output: {
  //     ...nxConfig.output,
  //     file: (() => {
  //       if (nxConfig.output.format === 'cjs') {
  //         return 'dist/libs/react-sdk/index.cjs';
  //       }
  //       if (nxConfig.output.format === 'esm') {
  //         return 'dist/libs/react-sdk/index.js';
  //       }

  //       throw new Error('invalid format');
  //     })(),
  //     preserveModules: true,
  //     preserveModulesRoot: 'libs/react-sdk',
  //   },
  // });
  return {
    ...nxConfig,
    output: {
      ...nxConfig.output,
      entryFileNames: (() => {
        if (nxConfig.output.format === 'cjs') {
          return `[name].c.cjs`;
        }
        if (nxConfig.output.format === 'esm') {
          return `[name].e.js`;
        }

        throw new Error('invalid format');
      })(),
      preserveModules: true,
      preserveModulesRoot: 'libs/react-sdk',
    },
  };
};

/* eslint-enable @typescript-eslint/no-unsafe-call -- it is rollup config */
/* eslint-enable @typescript-eslint/no-unsafe-assignment -- it is rollup config */
/* eslint-enable @typescript-eslint/no-unsafe-member-access -- it is rollup config */
/* eslint-enable @typescript-eslint/no-var-requires -- it is rollup config */
/* eslint-enable @typescript-eslint/no-unsafe-return -- it is rollup config */
/* eslint-enable no-undef -- it is rollup config */
