import * as O from 'oidc-provider'

export * from 'oidc-provider'

export type OIDCProvider = O.default
export type Check = O.interactionPolicy.Check
export type Prompt = O.interactionPolicy.Prompt
export type DefaultPolicy = O.interactionPolicy.DefaultPolicy
export type Interaction = {
  result?: O.InteractionResults
}
