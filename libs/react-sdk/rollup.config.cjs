/* eslint-disable @typescript-eslint/no-unsafe-call -- it is rollup config */
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- it is rollup config */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- it is rollup config */
/* eslint-disable @typescript-eslint/no-var-requires -- it is rollup config */
/* eslint-disable @typescript-eslint/no-unsafe-return -- it is rollup config */
/* eslint-disable no-undef -- it is rollup config */

const nrwlConfig = require('@nx/react/plugins/bundle-rollup')

const replace = require('@rollup/plugin-replace')
const dotenv = require('dotenv')

const environment = process.env.NODE_ENV
const envFilePath = `${__dirname}/.env.${environment}`

dotenv.config({ path: envFilePath })

module.exports = (config) => {
  const nxConfig = nrwlConfig(config)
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

  const plugins = [
    ...nxConfig.plugins,
    replace({
      'process.env.Xaman_Api_Key': process.env.Xaman_Api_Key,
      preventAssignment: true,
    }),
  ]

  return {
    ...nxConfig,
    output: {
      ...nxConfig.output,
      entryFileNames: (() => {
        if (nxConfig.output.format === 'cjs') {
          return `[name].c.cjs`
        }
        if (nxConfig.output.format === 'esm') {
          return `[name].e.js`
        }

        throw new Error('invalid format')
      })(),
      preserveModules: true,
      preserveModulesRoot: 'libs/react-sdk',
    },
    plugins,
  }
}

/* eslint-enable @typescript-eslint/no-unsafe-call -- it is rollup config */
/* eslint-enable @typescript-eslint/no-unsafe-assignment -- it is rollup config */
/* eslint-enable @typescript-eslint/no-unsafe-member-access -- it is rollup config */
/* eslint-enable @typescript-eslint/no-var-requires -- it is rollup config */
/* eslint-enable @typescript-eslint/no-unsafe-return -- it is rollup config */
/* eslint-enable no-undef -- it is rollup config */
