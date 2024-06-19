import * as sdk from '@futureverse/experience-sdk'
import * as t from 'io-ts'

export const config = {
  server: {
    get foundationAPIHost() {
      return sdk.io.fromEnv('FOUNDATION_API_BASE_URL')
    },
    get clientId() {
      return sdk.io.fromEnv('CLIENT_ID')
    },
    get clientSecret() {
      return sdk.io.fromEnv('CLIENT_SECRET')
    },
    get jwtExpirySlippageSeconds() {
      return sdk.io.fromEnv('JWT_EXPIRY_SLIPPAGE_SECONDS', 0, (i) =>
        t.number.decode(JSON.parse(i))
      )
    },
    get host() {
      return sdk.io.fromEnv('NEXTAUTH_URL')
    },
  },
  public: {
    get environment(): sdk.Environment & { stage: sdk.Stage } {
      const stage = sdk.io.fromEnvNextJS(
        'NEXT_PUBLIC_STAGE',
        process.env['NEXT_PUBLIC_STAGE'],
        'development',
        sdk.Stage.decode
      )
      const env: sdk.Environment =
        stage === 'production'
          ? sdk.ENVIRONMENTS.production
          : stage === 'staging'
          ? sdk.ENVIRONMENTS.staging
          : stage === 'audit'
          ? sdk.ENVIRONMENTS.audit
          : stage === 'neptune'
          ? sdk.ENVIRONMENTS.neptune
          : {
              get idpURL() {
                // TODO should be NEXT_PUBLIC_* (only affects DX)
                return sdk.io.fromEnv('OIDC_HOSTNAME')
              },
              get signerURL() {
                // TODO should be NEXT_PUBLIC_* (only affects DX)
                return sdk.io.fromEnv('NEXTAUTH_URL')
              },
              chain: sdk.ENVIRONMENTS.staging.chain,
            }

      return {
        ...env,
        stage,
      }
    },
    get graphQLUrl(): string {
      const url = sdk.io.fromEnvNextJS(
        'NEXT_PUBLIC_ASSET_INDEXER_GRAPHQL_API',
        process.env['NEXT_PUBLIC_ASSET_INDEXER_GRAPHQL_API'],
        undefined,
        t.string.decode
      )
      if (!url) {
        throw new Error('Invalid NEXT_PUBLIC_ASSET_INDEXER_GRAPHQL_API')
      }
      return url
    },
    get etherscanAPIKey(): string {
      const apiKey = sdk.io.fromEnvNextJS(
        'NEXT_PUBLIC_ETHERSCAN_API_KEY',
        process.env['NEXT_PUBLIC_ETHERSCAN_API_KEY'],
        undefined,
        t.string.decode
      )

      if (!apiKey) {
        throw new Error('Invalid NEXT_PUBLIC_ETHERSCAN_API_KEY')
      }
      return apiKey
    },
  },
}
