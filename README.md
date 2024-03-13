# FuturePass

## Introduction

Futureverse is a nx monorepo that combines multiple projects to provide a comprehensive web3 experience. This repository includes three main applications:

- **Identity Provider Backend**: An implementation of a standard OpenID server, offering endpoints such as auth, token, and more.
- **Identity Provider Frontend**: A React-based front-end application providing a user interface for interactions, such as terms and conditions, two-factor authentication, etc.
- **Custodial Singer**: A Next.js application that offers web3 signing services for custodial accounts.

In addition to these applications, the repository contains three core libraries:

- **Component Library**: A collection of reusable UI components, which can be explored and verified using Storybook. [Read more](libs/component-library/README.md)
- **Experience SDK**: [Read more](libs/experience-sdk/README.md)
- **React SDK**: [Read more](libs/react-sdk/README.md)

Othere libraries include:

- **identity-contract-bindings**: [Read more](libs/identity-contract-bindings/README.md)
- **oidc-client**: [Read more](libs/oidc-client/README.md)
- **rpc-kit**: [Read more](libs/rpc-kit/README.md)
- **staboss**: [Read more](libs/staboss/README.md)

## Installation

After cloning the project from the GitHub repository, run the following command to install:

```bash
pnpm install
```

## Dependencies

The applications within the project rely on the functionalities and resources provided by the libraries section.

## Contributing

### Commits

The FuturePass monorepo follows conventional commits and improperly described commits will not be accepted. The same goes for unsigned commits.

To automate the process use either the `Conventional Commits` VS Code plugin or `pnpm commit` to do the same from the console.

There should be no JIRA ticket number references in the commits. The scope field of each commit should represent the sub-part of the monorepo that was affected, in a shortened version following the mapping below:

- `identity-provider-backend` -> `idp-b`
- `identity-provider-frontend` -> `idp-f`
- `custodial-signer` -> `cs`
- `experience-sdk` -> `e-sdk`
- `react-sdk` -> `r-sdk`
- `identity-contract-bindings` -> `icb`
- `rpc-kit` -> `rpc-k`
- `stateboss` -> `sb`
- `oidc-client` -> `oidc-c`
- `nx-tools` -> `nx-t`

Additionally, a special scope of `fp` can be used when changes are made at the top-level of the monorepo (e.g. changes to this README file or the configuration of NX). It should be used sporadically.

If a commit would need to include multiple scopes, it must be divided into smaller commits.

### Branches

The branch names should be copied from the `Create Branch` field of Jira tickets.

## Identity Provider Deployment

When deploying the Identity Provider Backend the currently-built Identity Provider Frontend is bundled up with is.

1. `pnpm buld:all`
2. (optional if you want to build Frontend with a specific configuration) `pnpm exec nx build identity-provider-frontend --configuration=[preview | staging | audit | prod]`
3. `aws-vault exec fv-identity-[dev | staging | audit | production] -- pnpm publish:identity-provider-backend`
4. `cd apps/identity-provider-backend/terraform/[preview | staging | audit | production]/us-west-2`
5. (only if it's your first deployment) `aws-vault exec fv-identity-audit -- terraform init`
6. `aws-vault exec fv-identity-audit -- terraform apply`

## Local Development of Libraries

The easiest and most reliable way is to use [yalc](https://github.com/wclr/yalc).

Install it with `npm i yalc -g`, then follow the steps:

1. Make changes to the library
2. Build the library
3. `cd` into the library's `dist` folder (e.g. `/dist/libs/react-sdk`)
4. Run `yalc publish`
5. Go to the project where you want to use this library
6. Run `yalc add [library-name]`, (e.g. `yalc add @futureverse/react`)
7. Before rerunning the target project, it's best to `rm -rf node_modules/.cache`, otherwise the previous version of the library is cached.
8. Done!

Later on, after further changes to the library's code, all you need to do is build it again and run `yalc push` in the library's `dist` folder. The target project will be automatically updated with those changes. Note that after rebuilding you may be in an invalid directory state and see the `ENOENT: no such file or directory` error. Simply `cd ../..` and back to the folder.

## Run fp-dashboard with locally built futurepass libraries
1. make sure `futurepass` and `fv-identity-monorepo` are cloned in a same parent directory.
2. cd `futurepass`
3. run `./run-dashboard.sh` this will build all libraries and install them up into dashboard and start the dashboard.

## Publishing

`lerna publish` will update all the libraries at once, keeping the versioning consistent.

**NOTE:** We're not using the above until the repo is stable. For now, follow the below steps for each of the libraries:

1. Run `build:affected` to see all the affected libs
2. Manually update the version number in `package.json` files for all the affected libs
3. run `build:all` to build all the libs
4. Go to lib built folder (under `/dist`), check if the version number is updated
5. Under each lib folder (e.g `/dist/react-sdk`), run `npm publish`

## Contact and Maintainer

- Chris Czurylo [chris.czurylo@futureverse.com](mailto:chris.czurylo@futureverse.com)
- Kingsley Wang [kingsley.wang@futureverse.com](mailto:kingsley.wang@futureverse.com)
- Darpan Patil [darpan.patil@futureverse.com](mailto:darpan.patil@futureverse.com)

## Note

This project is an internal company project and is not open to the public. All code and documentation are intended for internal company use only.
