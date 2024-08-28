import * as sdk from '@futureverse/experience-sdk'
import { CustodialAPI, SignRequest, User } from '@futureverse/experience-sdk'
import { HandlerReturn, InfoFor, RPCDelegateFor } from '@futureverse/rpc-kit'
import * as t from '@sylo/io-ts'
import * as E from 'fp-ts/Either'
import i18next from 'i18next'
import { PathReporter } from 'io-ts/lib/PathReporter'
import { GetServerSideProps } from 'next'
import { useRouter } from 'next/router'
import { getServerSession } from 'next-auth'
import { signIn } from 'next-auth/react'
import * as React from 'react'
import { config } from '../config'
import { SignPage } from '../src/components/SignPage'
import { InteractiveSignRequest } from '../src/interfaces/interfaces'
import { TenantContextProvider } from '../src/providers/TenantContextProvider'
import { ARPCServer } from '../src/rpc'
import { getProviderIdForIdpDomain, hush } from '../src/utils'
import { authOptions } from './api/auth/[...nextauth]'

function base64UrlDecode(encoded: string): string {
  let newEncoded = encoded.replace(/-/g, '+').replace(/_/g, '/')
  while (newEncoded.length % 4) newEncoded += '='
  return atob(encoded)
}

function base64UrlEncode(raw: string) {
  const encoded = btoa(raw || '')
  return encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function isValidURL(url?: string): boolean {
  if (!url) {
    return false
  }
  try {
    const _url = new URL(url)
    return ['http:', 'https:'].includes(_url.protocol)
  } catch (e) {
    return false
  }
}

function getLoginAttempt() {
  const existingLoginAttempt = sessionStorage.getItem('loginAttempt') ?? '0'
  return Number(existingLoginAttempt)
}

function incrementLoginAttempt() {
  const loginAttempt = getLoginAttempt() + 1
  sessionStorage.setItem('loginAttempt', String(loginAttempt))
  return loginAttempt
}

function dumpRPCCall(rpc: unknown) {
  sessionStorage.setItem('request', JSON.stringify(rpc))
}

function restoreRPCCall(): unknown {
  return JSON.parse(sessionStorage.getItem('request') ?? 'null')
}

const IDPURLRequest = t.strict({
  payload: t.strict({ idpURL: t.string }),
})

export default function IndexR(props: {
  defaultIdpUrl: string
  user?: User | null
}) {
  const user = props.user
  const router = useRouter()

  const [i18nInitialized, setI18nInitialized] = React.useState(
    i18next.isInitialized
  )

  // pending interactive requests
  const [activeRequest, setActiveRequest] =
    React.useState<InteractiveSignRequest | null>(null)

  const [idpURL, setIdpURL] = React.useState<string | null>(props.defaultIdpUrl)

  React.useEffect(() => {
    if (!i18nInitialized) {
      i18next.on('initialized', () => {
        setI18nInitialized(true)
      })
    }
  }, [i18nInitialized])

  React.useEffect(() => {
    // helper to dump current rpc call and redirect to login page
    // NOTE this assumes the popup only handles a single request at a time; all
    //      other ongoing requests are simply "lost;" their clients won't
    //      receive any notification.
    async function gotoLogin<T>(rpcCall: unknown): Promise<T> {
      dumpRPCCall(rpcCall)
      incrementLoginAttempt()

      const idpURLFromRequest = hush(IDPURLRequest.decode(rpcCall))?.payload
        .idpURL

      if (idpURLFromRequest) {
        setIdpURL(idpURLFromRequest)
      }

      console.log(
        `gotoLogin : ${idpURLFromRequest}, read from server: ${props.defaultIdpUrl} }`
      )

      const providerId = getProviderIdForIdpDomain(
        idpURLFromRequest ?? props.defaultIdpUrl
      )
      await signIn(providerId)
      return new Promise((_) => {
        /* never */
      })
    }

    async function closeWindowAfterRPCCall<T>(
      promise: () => Promise<T>
    ): Promise<T> {
      const out = await promise()
      // close window on next tick to ensure we send any outgoing RPC messages
      // first.
      setTimeout(() => {
        // TODO for some RPC calls this behavior is not desirable; e.g. for the
        // case where there's an invalid signer. In such cases the user should
        // instead be shown a way to resolving the issue or how to report it.
        window.close()
      }, 0)
      return out
    }

    class RPCServer extends ARPCServer implements RPCDelegateFor<ARPCServer> {
      ['::fv/health'] = this.nonCancel<'fv/health'>(async () =>
        closeWindowAfterRPCCall(async () => {
          return E.right('ready')
        })
      )

      #signAPI(
        payload: SignRequest,
        info: InfoFor<ARPCServer>
      ): Promise<HandlerReturn<CustodialAPI, 'fv/sign-msg' | 'fv/sign-tx'>> {
        return closeWindowAfterRPCCall(async () => {
          if (
            user == null ||
            user.eoa.toLowerCase() !== payload.account.toLowerCase()
          ) {
            // There is a possibility that signing request does not match with the logged in user(due to signer using outdated access-token).
            // if this is true then we attempt logging in 3 times
            // if user's eoa is still invalid then return `INVALID_SIGNER` to the experience.
            console.warn('login required: invalid user', {
              expected: payload.account,
              actual: user?.eoa ?? 'null',
            })
            const loginAttempt = getLoginAttempt()
            if (loginAttempt >= 3) {
              return E.left({
                code: 'INVALID_SIGNER',
                expected: payload.account,
                actual: user?.eoa ?? 'null',
              })
            }
            return gotoLogin(info.message)
          }

          return new Promise((resolve) => {
            setActiveRequest({
              type: 'sign',
              request: payload,
              accept: async () => {
                // perform the actual signing on backend
                const response = await fetch('/api/sign', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify(SignRequest.encode(payload)),
                })

                if (response.status !== 200) {
                  // internal error
                  throw new Error(
                    'failed to sign message; bad status=' + response.status
                  )
                }

                const resultR = t
                  .type({ signature: t.HexString }, 'Response')
                  .decode(await response.json())
                if (E.isLeft(resultR)) {
                  // internal error
                  throw new Error(
                    'failed to sign message; bad response; error=' +
                      PathReporter.report(resultR).join(', ')
                  )
                }

                resolve(
                  E.right({
                    signature: resultR.right.signature,
                  })
                )
              },
              reject: () => {
                resolve(
                  E.left({
                    code: 'USER_REJECTED',
                  })
                )
              },
              origin: info.connection?.origin ?? '',
            })
          })
        })
      }

      ['::fv/sign-tx'] = this.nonCancel<'fv/sign-tx'>(
        async (payload, _, info) => {
          const res = await this.#signAPI(
            {
              type: 'transaction',
              account: payload.account,
              transaction: payload.transaction,
            },
            info
          )

          if (isValidURL(payload.callbackUrl)) {
            const responsePayload = {
              tag: 'fv/sign-tx',
              payload: {
                account: payload.account,
                transaction: payload.transaction,
              },
              result: {
                status: E.isRight(res) ? 'success' : 'error',
                data: E.isRight(res)
                  ? { signature: res.right.signature }
                  : { error: res.left.code },
              },
            }
            const url = `${payload.callbackUrl}?response=${base64UrlEncode(
              JSON.stringify(responsePayload)
            )}`
            window.open(url)
          }

          return res
        }
      );

      ['::fv/sign-msg'] = this.nonCancel<'fv/sign-msg'>(
        async (payload, _, info) => {
          const res = await this.#signAPI(
            {
              type: 'message',
              account: payload.account,
              message: payload.message,
            },
            info
          )

          if (isValidURL(payload.callbackUrl)) {
            const responsePayload = {
              tag: 'fv/sign-msg',
              payload: {
                account: payload.account,
                message: payload.message,
              },
              result: {
                status: E.isRight(res) ? 'success' : 'error',
                data: E.isRight(res)
                  ? { signature: res.right.signature }
                  : { error: res.left.code },
              },
            }

            const url = `${payload.callbackUrl}?response=${base64UrlEncode(
              JSON.stringify(responsePayload)
            )}`
            window.open(url)
          }

          return res
        }
      )
    }

    const server = new RPCServer({})

    const pendingRPCCall: unknown =
      router.query['request'] && typeof router.query['request'] === 'string'
        ? JSON.parse(base64UrlDecode(router.query['request']))
        : restoreRPCCall()

    const idpURLFromRequest = hush(IDPURLRequest.decode(pendingRPCCall))
      ?.payload.idpURL

    if (idpURLFromRequest) {
      setIdpURL(idpURLFromRequest)
    }

    // try and handle the initial rpc call
    if (
      !pendingRPCCall ||
      !server.handle(pendingRPCCall, {
        // TODO this causes a cors exception
        // origin: window.opener?.origin,
        origin: '',
      })
    ) {
      // if the server couldn't read the envelope, it must be invalid. Hence,
      // for lack of better options, we close the window.
      console.warn('invalid rpc call; closing window')

      // TODO show an error message to the user they can report; just closing
      //      the window is jarring and feels even more broken.
      // window.close();
    }

    return () => {
      server.dispose()
    }
  }, [router, user, setActiveRequest, props.defaultIdpUrl])

  const render = React.useCallback(() => {
    if (!i18nInitialized || activeRequest == null) {
      return (
        <div className="h-screen w-screen flex flex-col justify-center items-center">
          <div id="loader" className="loader mx-auto self-center" />
        </div>
      )
    }

    return <SignPage user={user} request={activeRequest} />
  }, [activeRequest, i18nInitialized, user])

  return (
    <TenantContextProvider idpURL={idpURL}>{render()}</TenantContextProvider>
  )
}

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  const session = await getServerSession(req, res, authOptions)
  return {
    props: {
      defaultIdpUrl: config.server.defaultIdpURL,
      user:
        session?.user == null
          ? null
          : t.exact(sdk.User).encode(
              // NOTE: next-auth is not inferring this correctly; this should
              //       work ('Session' type should be inferred from return value
              //       of authOptions 'session' callback)
              session.user as any
            ),
    },
  }
}
