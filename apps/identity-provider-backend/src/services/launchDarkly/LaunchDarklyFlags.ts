export const LAUNCHDARKLY_FLAG_LIST = {
  'test-setup-launchdarkly-boolean-flag': false,
  'test-setup-launchdarkly-string-flag': 'default',
  'test-setup-launchdarkly-number-flag': 3,
  'test-setup-launchdarkly-json-flag': [],
  'custodial-auth-client-ids': [],
  'xaman-auth-disabled-client-ids': [],
}

export type LAUNCHDARKLY_FLAG = keyof typeof LAUNCHDARKLY_FLAG_LIST
