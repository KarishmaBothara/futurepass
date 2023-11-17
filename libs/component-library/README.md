# futureverse-component-library

This library was generated with [Nx](https://nx.dev).

## Running UI-library storybook

In root path, run `yarn storybook:ui-lib`

## Building UI-library

In root path, run `yarn build:ui-lib`, but this is for next stage of publishing NPM artifactory

## Importing in Futureverse Monorepo

UI-library is built as a NX project inside current monorepo, root base ts.config has setup the module path and types included.
So in order to import it in other NX monorepo project, need to do following steps:

- Ensure the `tsconfig` of your project, must extends `../../tsconfig.base.json` to be able to use all the monorepo module path;
- In the `tsconfig`, add "../../libs/futureverse-component-library/typings/\*_/_" into the `include` field;
- if your project is built via Next.js
  - in `next.config.js`, set `svgr: true` in order to use the SVG icon factory from ui-library;
  - add `file-loader` in the webpack config in `next.config.js`, as example below:

```
webpack(config) {
    config.module.rules.push({
      test: /\.(woff(2)?|ttf|eot)(\?v=\d+\.\d+\.\d+)?$/,
      use: [
        {
          loader: require.resolve('file-loader'),
          options: {
            name: 'static/media/[name].[hash].[ext]',
          },
        },
      ],
    });
    return {
      ...config,
      optimization: {
        minimize: false,
      },
    };
  }
```

## TODO: CI/CD pipeline & Virtual Test on storybook

run `nx run futureverse-component-library:build-storybook` then publish into S3 bucket instance or using a more advanced platform like Chromatic.
the 2nd option is ideal because it integrates snapshot virtual test base on storybook
