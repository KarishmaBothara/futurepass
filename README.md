# Futureverse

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

## Publishing

`lerna publish` will update all the libraries at once, keeping the versioning consistent.

**NOTE:** We're not using the above until the repo is stable. For now, follow the below steps for each of the libraries:

- Run `build:affected` to see all the affected libs
- Manually update the version number in `package.json` files for all the affected libs
- run `build:all` to build all the libs
- Go to lib built folder (under `/dist`), check if the version number is updated
- Under each lib folder (e.g `/dist/react-sdk`), run `npm publish`

## Contact and Maintainer

- Chris Czurylo [chris.czurylo@futureverse.com](mailto:chris.czurylo@futureverse.com)
- Kingsley Wang [kingsley.wang@futureverse.com](mailto:kingsley.wang@futureverse.com)
- Darpan Patil [darpan.patil@futureverse.com](mailto:darpan.patil@futureverse.com)

## Note

This project is an internal company project and is not open to the public. All code and documentation are intended for internal company use only.
