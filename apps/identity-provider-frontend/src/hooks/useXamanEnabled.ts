import * as sdk from '@futureverse/experience-sdk'
import { useFlags } from 'launchdarkly-react-client-sdk'
import { stage } from '../constants'
import { FlagVariationsPerEnvironment } from '../types'

export function useXamanEnabled(clientId: string | null): boolean {
  const { disabledXamanAuthClientIds } = useFlags()

  if (!clientId) return false

  if (!stage) return false

  const disabledClients = sdk.hush(
    FlagVariationsPerEnvironment.decode(disabledXamanAuthClientIds)
  )

  if (!disabledClients) return false

  const currentStageDisabledClients = disabledClients[stage]

  const disabled = currentStageDisabledClients.includes(clientId)

  return !disabled
}
