import { UserAuthenticationMethod, hush } from '@futureverse/experience-sdk'
import { useMemo } from 'react'
import { useFutureverse } from '../providers'

export function useAuthenticationMethod() {
  const { userSession } = useFutureverse()

  return useMemo(() => {
    if (userSession == null) {
      return null
    }

    const userAuthenticationMethod = hush(
      UserAuthenticationMethod.decode(userSession.user?.profile.sub)
    )

    if (
      userAuthenticationMethod?.method === 'fv:google' ||
      userAuthenticationMethod?.method === 'fv:facebook'
    ) {
      // we know that we cannot get ipd email by only decoding profile.sub, so we need add email back to this object before returning it
      userAuthenticationMethod.email = userSession.user?.profile.email
    }

    return userAuthenticationMethod
  }, [userSession])
}
