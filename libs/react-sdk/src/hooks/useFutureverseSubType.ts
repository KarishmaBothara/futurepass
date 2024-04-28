import { UserAuthenticationMethod, hush } from '@futureverse/experience-sdk'
import { useMemo } from 'react'
import { useFutureverse } from '../providers'

export function useFutureverseSubType() {
  const { userSession } = useFutureverse()

  return useMemo(() => {
    if (userSession == null) {
      return null
    }

    return hush(UserAuthenticationMethod.decode(userSession.user?.profile.sub))
  }, [userSession])
}
