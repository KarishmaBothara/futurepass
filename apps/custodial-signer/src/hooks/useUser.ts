import * as sdk from '@futureverse/experience-sdk'
import { useSession } from 'next-auth/react'
import * as E from 'fp-ts/lib/Either'

export function useUser(): sdk.User | null | 'loading' {
  const { data, status } = useSession()
  if (status === 'loading') return 'loading'
  if (status === 'unauthenticated' || data == null) return null
  const userE = sdk.User.decode(data.user)
  if (E.isLeft(userE)) {
    console.error('Invalid user data from session', userE.left)
    return null
  }
  return userE.right
}
