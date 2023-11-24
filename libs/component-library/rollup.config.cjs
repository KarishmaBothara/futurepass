/* eslint-disable @typescript-eslint/no-unsafe-argument -- it is rollup config */
/* eslint-disable @typescript-eslint/no-unsafe-call -- it is rollup config */
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- it is rollup config */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- it is rollup config */
/* eslint-disable @typescript-eslint/no-var-requires -- it is rollup config */
/* eslint-disable @typescript-eslint/no-unsafe-return -- it is rollup config */
/* eslint-disable no-undef -- it is rollup config */

const fs = require('fs');
const nrwlConfig = require('@nx/react/plugins/bundle-rollup');
const image = require('@rollup/plugin-image');
const url = require('@rollup/plugin-url');
const svgr = require('@svgr/rollup');

module.exports = (config) => {
  const nxConfig = nrwlConfig(config);

  delete nxConfig.output.file;
  delete nxConfig.output.chunkFileNames;

  const input = {
    index: 'libs/component-library/index.ts',
  };

  // package each asset as an individual entrypoint
  for (const assetDir of ['', 'icons', 'fonts']) {
    for (const f of fs.readdirSync(
      `libs/component-library/src/assets/${assetDir}`
    )) {
      if (
        f.indexOf('.webp') < 0 &&
        f.indexOf('.svg') < 0 &&
        f.indexOf('.png') < 0 &&
        f.indexOf('.woff') < 0 &&
        f.indexOf('.woff2') < 0
      ) {
        continue;
      }
      const projRelPath = `libs/component-library/src/assets/${assetDir}/${f}`;
      if (fs.lstatSync(projRelPath).isDirectory()) continue;
      input[f] = projRelPath;
    }
  }

  const output = {
    ...nxConfig,
    input,
    external: [/node_modules/, /@futureverse/],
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
      preserveModulesRoot: 'libs/component-library',
    },
    plugins: [
      svgr({
        icon: true,
      }),
      image(),
      url({
        // by default, rollup-plugin-url will not handle font files
        include: [
          '**/*.woff',
          '**/*.woff2',
          '**/*.svg',
          '**/*.png',
          '**/*.webp',
        ],
        // setting infinite limit will ensure that the files
        // are always bundled with the code, not copied to /dist
        limit: Infinity,
      }),
      ...nxConfig.plugins.filter(
        (x) => !['svgr', 'url', 'image'].includes(x.name)
      ),
    ],
  };

  return output;
};

/* eslint-enable @typescript-eslint/no-unsafe-argument -- it is rollup config */
/* eslint-enable @typescript-eslint/no-unsafe-call -- it is rollup config */
/* eslint-enable @typescript-eslint/no-unsafe-assignment -- it is rollup config */
/* eslint-enable @typescript-eslint/no-unsafe-member-access -- it is rollup config */
/* eslint-enable @typescript-eslint/no-var-requires -- it is rollup config */
/* eslint-enable @typescript-eslint/no-unsafe-return -- it is rollup config */
/* eslint-enable no-undef -- it is rollup config */
