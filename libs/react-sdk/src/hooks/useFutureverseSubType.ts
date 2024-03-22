import { useMemo } from 'react'
import { useFutureverse } from '../providers'

export function useFutureverseSubType() {
  const { userSession } = useFutureverse()

  return useMemo(() => {
    if (userSession == null) {
      return null
    }
    const sub = userSession.user?.profile.sub
    if (sub == null) {
      return null
    }
    const subType = sub.split(':')[0]
    return subType
  }, [userSession])
}
