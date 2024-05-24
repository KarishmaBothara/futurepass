import * as t from 'io-ts'

export const FlagVariationsPerEnvironment = t.type({
  production: t.array(t.string),
  staging: t.array(t.string),
  development: t.array(t.string),
  neptune: t.array(t.string),
  audit: t.array(t.string),
})

export const Stage = t.union([
  t.literal('production'),
  t.literal('staging'),
  t.literal('development'),
  t.literal('neptune'),
  t.literal('audit'),
])
