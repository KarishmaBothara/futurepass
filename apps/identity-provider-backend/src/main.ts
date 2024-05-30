import { EventEmitter } from 'events'
import * as path from 'path'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocument } from '@aws-sdk/lib-dynamodb'

import * as sdk from '@futureverse/experience-sdk'
import { DynamoDB } from 'aws-sdk'
import bodyParser from 'body-parser'
import cookieParser from 'cookie-parser'

import dotenv from 'dotenv'
import donenvExpand from 'dotenv-expand'
import * as ethers from 'ethers'
import express, { NextFunction, Request, Response } from 'express'

import useragent from 'express-useragent'
import { either as E } from 'fp-ts'
import helmet from 'helmet'

import * as t from 'io-ts'

import { PathReporter } from 'io-ts/lib/PathReporter'

import * as jose from 'jose'
import * as njose from 'node-jose'
import { JWKS } from 'oidc-provider'

import { DynamoDBAdapter } from '../src/adapters/DynamodbAdapter'
import {
  MemoryOtpStorage,
  RedisOtpStorage,
} from '../src/services/otp/IOtpStorage'
import * as CO from './common'
import * as FoundationAPI from './foundation-api'
import {
  formActionDirectiveDefaultSrcList,
  FRONTEND_CSP_DIRECTIVES,
} from './frontendCspDirectives'
import { DynamodbFVUserStorage } from './FVUserStorage'
import { CodeSystem, identityProviderBackendLogger } from './logger'
import { custodialAuthBlocker } from './middleware/custodialBlocker'
import { experienceFinder } from './middleware/experienceFinder'
import { instagramBrowserRedirect } from './middleware/instagramBrowserRedirect'
import { createOIDCRoutes } from './oidc'
import { FuturepassCreationQueue } from './queues/futurepassCreationQueue'
import { config as C } from './serverConfig'
import LaunchdarklyService from './services/launchDarkly/LaunchDarkly'
import { RedisSubscribers } from './subscribers/redis'

import {
  ETHAddress,
  FuturePassAccount,
  FuturePassForEoaResponse,
  FVAdapter,
  FVCustodialAccount,
  FVSub,
  FVUser,
  FVUserProfile,
  JwsVerifiedTokenPayload,
  RedirectionPayload,
} from './types'
import { generateErrorRouteUri, isJwtFormat, safeIdentityOf } from './utils'
import { REDIS_FUTUREPASS_CREATED_CHANNEL_NAME } from './utils/constants'

donenvExpand.expand(dotenv.config())

// XXX In order to make calls to the foundation API we must issue tokens from an
//     origin that is accessible to the foundation server. This rules out
//     localhost. Hence, as a work around, we may use a publicly accessible
//     origin that we know uses the same JWK key-set (in this case the UAT env.)
const ISSUER = C.ORIGIN
const ISSUER_ALT: string = C.isDevelopment ? C.DEV_ISSUER : ISSUER

const port = process.env['PORT'] ? parseInt(process.env['PORT']) : 4200

async function main() {
  // TODO remove dependency on node-jose and use only jose
  const keystore = await njose.JWK.asKeyStore(C.KEYSTORE)

  const server = express()
  server.set('trust proxy', 1) // trust first proxy
  server.use(bodyParser.json())
  server.use(bodyParser.urlencoded({ extended: true }))
  server.use(cookieParser())
  server.use(useragent.express())

  server.use(instagramBrowserRedirect)
  server.use(custodialAuthBlocker)
  server.use(experienceFinder)

  // select first key from JWKS for signing foundation api tokens
  const foundationAPISigningKey = (() => {
    const k = keystore.all()[0]
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- keystore.all() could be undefined at runtime
    if (k == null) {
      throw new Error('no signing key found for use with foundation api')
    }

    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the output is untyped, however, it fits the jose.JWK interface (standard)
    return k.toJSON(true) as jose.JWK
  })()

  const wallet = C.wallet
  // dynamodb document client for oidc adapter
  const oidcConfigDynamodbClient = new DynamoDB.DocumentClient({
    // This is undefined in any environment that is not local
    endpoint: C.LOCALSTACK_ENDPOINT,
  })

  // dynamodb document client for oidc config
  const documentClient = DynamoDBDocument.from(
    new DynamoDBClient({
      // This is undefined in any environment that is not local
      endpoint: C.LOCALSTACK_ENDPOINT,
    })
  )

  const userDB = new DynamodbFVUserStorage(documentClient)

  const eventEmitter = new EventEmitter()

  const futurepassCreationQueue = new FuturepassCreationQueue(
    C.redisClient,
    wallet.privateKey,
    C.TRN_RPCURL_WEBSOCKET,
    identityProviderBackendLogger,
    parseInt(C.FP_CREATION_BATCH_SIZE)
  )
  const redisSubscriber = new RedisSubscribers(C.redisClient, eventEmitter)

  const getDelegatedAccountLinkedFuturepassResponse = async (
    eoa: sdk.Address
  ): Promise<FuturePassForEoaResponse | null> => {
    const linkedFuturepassUrl = `${C.DELEGATED_ACCOUNT_INDEXER_API_BASE_URL}/api/v1/linked-futurepass?eoa=${C.EVM_CHAIN_ID}:evm:${eoa}`

    const linkedFuturepassR = await sdk.io.fetchDecoded(
      () => fetch(linkedFuturepassUrl),
      {
        200: (raw) => {
          const r = sdk.io.fromJSONString(FuturePassForEoaResponse, raw)
          const out: E.Either<
            string,
            t.TypeOf<typeof FuturePassForEoaResponse>
          > = (() => {
            if (E.isLeft(r)) {
              identityProviderBackendLogger.warn(
                `failed to decode delegated account linked-futurepass api response; raw=` +
                  raw,
                {
                  methodName: `${getDelegatedAccountLinkedFuturepassResponse.name}`,
                  code: 4004700,
                }
              )
              return E.left(PathReporter.report(r).join(', '))
            }
            return E.right(r.right)
          })()
          return out
        },
      }
    )

    if (E.isLeft(linkedFuturepassR)) {
      // invalid index response, return to creating new account
      identityProviderBackendLogger.warn(
        `invalid delegated account linked-futurepass api response: ${linkedFuturepassR.left}`,
        {
          methodName: `${getDelegatedAccountLinkedFuturepassResponse.name}`,
          code: 4004101,
        }
      )

      return null
    }

    return linkedFuturepassR.right
  }

  const getDelegatedAccountLinkedEoasResponse = async (
    futurepass: sdk.Address
  ): Promise<FuturePassAccount | null> => {
    const linkedEoaUrl = `${C.DELEGATED_ACCOUNT_INDEXER_API_BASE_URL}/api/v1/linked-eoa?futurepass=${C.ETH_CHAIN_ID}:root:${futurepass}`

    const delegatedAccountLinkedEoasR = await sdk.io.fetchDecoded(
      () => fetch(linkedEoaUrl),
      {
        200: (raw) => {
          const r = sdk.io.fromJSONString(FuturePassAccount, raw)
          const out: E.Either<
            string,
            t.TypeOf<typeof FuturePassAccount>
          > = (() => {
            if (E.isLeft(r)) {
              identityProviderBackendLogger.warn(
                `failed to decode delegated account linked-eoa api response; raw=${raw} `,
                {
                  methodName: `${getDelegatedAccountLinkedEoasResponse.name}`,
                  code: 4004700,
                }
              )
              return E.left(PathReporter.report(r).join(', '))
            }
            return E.right(r.right)
          })()
          return out
        },
      }
    )

    if (E.isLeft(delegatedAccountLinkedEoasR)) {
      // invalid index response, return to creating new account
      identityProviderBackendLogger.warn(
        `invalid delegated account linked-eoa api response: ${delegatedAccountLinkedEoasR.left}`,
        {
          methodName: `${getDelegatedAccountLinkedEoasResponse.name}`,
          code: 4004102,
        }
      )

      return null
    }

    return delegatedAccountLinkedEoasR.right
  }

  // todo move the fvAdapter def for better project structure
  const fvAdapter: FVAdapter = {
    updateUserData: async (user: FVUser) => {
      await userDB.updateUserData(user.sub, user)
    },
    updateUserProfile: async (sub: FVSub, profile: FVUserProfile) => {
      await userDB.updateUserProfile(sub, profile)
    },
    async findUserBySub(sub: FVSub): Promise<FVUser | null> {
      const userData = await userDB.findUserDataBySub(sub)

      if (sub.type === 'eoa') {
        // cannot find user from local database (redis) by EOA type

        const eoaR = sdk.Address.decode(sub.eoa)
        if (E.isLeft(eoaR)) {
          identityProviderBackendLogger.warn(
            JSON.stringify(`invalid sub eoa: ${eoaR.left.toString()}`),
            {
              methodName: `${fvAdapter.findUserBySub.name}`,
              code: 4005001,
            }
          )

          return null
        }

        const decodedSubEoa = eoaR.right

        if (userData == null) {
          // it is probably becasue the user login with delegated EOA
          // query the delegated account indexer to find the correct mapping

          // if user login with delegated EOA,
          // the EOA should not own its own futurepass
          // the EOA must have a linked futurepass

          const delegatedAccountlinkedFuturepassResponse =
            await getDelegatedAccountLinkedFuturepassResponse(decodedSubEoa)

          if (
            delegatedAccountlinkedFuturepassResponse == null ||
            delegatedAccountlinkedFuturepassResponse.ownedFuturepass != null ||
            delegatedAccountlinkedFuturepassResponse.linkedFuturepass == null
          ) {
            // an delegated EOA has it own futurepass
            // or
            // an delegated EOA has not linked futurepass
            return null
          }

          // query all the EOA(s) linked to this futurepass
          const delegatedAccountLinkedEoasResponse =
            await getDelegatedAccountLinkedEoasResponse(
              delegatedAccountlinkedFuturepassResponse.linkedFuturepass
            )

          if (delegatedAccountLinkedEoasResponse == null) {
            return null
          }

          const ownedEoaUserData = await userDB.findUserDataBySub({
            type: 'eoa',
            eoa: delegatedAccountLinkedEoasResponse.ownerEoa,
          })

          if (ownedEoaUserData == null) {
            // the owner EOA of this futurepass cannot be not found in local data
            // return to creating new account
            return null
          }

          // save all the EOA(s) linked to this futurepass to local so next time when user login with delegated EOA, we don't have to query the delegated account indexer
          delegatedAccountLinkedEoasResponse.linkedEoas.forEach(
            // eslint-disable-next-line @typescript-eslint/no-misused-promises -- the inline func has nothing to do with the promise return
            async (linkedEoa) => {
              // const eoaR = ChainLocationString.decode(linkedEoa.eoa)

              const linkedUser: FVUser = {
                sub: {
                  type: 'eoa',
                  eoa: linkedEoa.eoa,
                },
                eoa: linkedEoa.eoa,
                hasAcceptedTerms: true,
              }

              await userDB.updateUserData(linkedUser.sub, linkedUser)
            }
          )

          // return current delegated EOA after update user data in local database
          return {
            sub,
            eoa: sub.eoa,
            hasAcceptedTerms: true,
          }
        } else {
          const foundFuturepass = await safeIdentityOf(decodedSubEoa)

          if (foundFuturepass == null) {
            // this is linked deligated eoa

            // if finding the user from local, we will still have to double check if the given eoa has either owned fp or linked fp
            const delegatedAccountlinkedFuturepassResponse =
              await getDelegatedAccountLinkedFuturepassResponse(decodedSubEoa)

            if (
              delegatedAccountlinkedFuturepassResponse == null ||
              (delegatedAccountlinkedFuturepassResponse.ownedFuturepass ==
                null &&
                delegatedAccountlinkedFuturepassResponse.linkedFuturepass ==
                  null)
            ) {
              // an EOA doens't have owned futurepass nor linked futurepass
              // will have to remove it from local database
              await userDB.removeUserDataBySub(sub)

              return null
            }
          }

          return {
            sub,
            eoa: sub.eoa,
            hasAcceptedTerms: userData.hasAcceptedTerms,
          }
        }
      }
      // this block is identical to above `eoa` block except the linked accounts case.
      // we can merge both when linked accounts are required for xaman.
      if (sub.type === 'xrpl') {
        const eoaR = sdk.Address.decode(sub.eoa)
        if (E.isLeft(eoaR)) {
          identityProviderBackendLogger.warn(
            JSON.stringify(`invalid sub eoa: ${eoaR.left.toString()}`),
            {
              methodName: `${fvAdapter.findUserBySub.name}`,
              code: 4005001,
            }
          )

          return null
        }

        return {
          sub,
          eoa: eoaR.right,
          hasAcceptedTerms:
            userData == null ? false : userData.hasAcceptedTerms,
        }
      }

      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the condition make the code more readable
      if (sub.type === 'email' || sub.type === 'idp') {
        // TODO we could cache this look up
        const info = await FoundationAPI.keyInfo(
          C.FOUNDATION_API_BASE_URL,
          await FoundationAPI.createAuthToken({
            issuer: ISSUER_ALT,
            subject: FVSub.encode(sub),
            secretKey: foundationAPISigningKey, // TODO fix type (see node-jose docs),
          })
        )

        if (info == null) return null // not found

        const eoa = ethers.utils.computeAddress(info.publicKey)
        return {
          sub,
          eoa,
          hasAcceptedTerms:
            userData == null ? false : userData.hasAcceptedTerms,
        }
      }

      identityProviderBackendLogger.warn(
        `invalid sub: ${JSON.stringify(sub)}`,
        {
          methodName: `findUserBySub`,
          code: 4004105,
        }
      )
      return null
    },
    async findUserProfileBySub(sub: FVSub): Promise<FVUserProfile | null> {
      return userDB.findUserProfileBySub(sub)
    },
    async requestFuturepassCreation(eoa: ETHAddress): Promise<void> {
      const actionStart = Date.now()
      identityProviderBackendLogger.debug(
        `[POST /login/accept_terms][E][${eoa}] Action start: get fp at: ${actionStart}`,
        {
          methodName: `${fvAdapter.requestFuturepassCreation.name}`,
        }
      )
      const actionEnd = Date.now()
      identityProviderBackendLogger.debug(
        `[POST /login/accept_terms][E][${eoa}] Action end: get fp ends at: ${actionEnd}, duration: ${
          actionStart - actionEnd
        } milliseconds`,
        {
          methodName: `${fvAdapter.requestFuturepassCreation.name}`,
        }
      )

      const accountAddress = await safeIdentityOf(eoa)
      if (accountAddress) {
        return
      }
      await new Promise((resolve, reject) => {
        const eventHandler = (data) => {
          const { eoa: _eoa } = JSON.parse(data)
          if (_eoa === eoa) {
            resolve(true)
            eventEmitter.off(
              REDIS_FUTUREPASS_CREATED_CHANNEL_NAME,
              eventHandler
            )
          }
        }
        eventEmitter.on(REDIS_FUTUREPASS_CREATED_CHANNEL_NAME, eventHandler)

        setTimeout(() => {
          eventEmitter.off(REDIS_FUTUREPASS_CREATED_CHANNEL_NAME, eventHandler)
          reject(Error('FP_CREATION_TIMEOUT'))
        }, 300000)

        futurepassCreationQueue
          .addToQueue(eoa)
          .catch((err) =>
            identityProviderBackendLogger.error(
              `error_adding_eoa_to_redis_queue - ${err.message}`,
              4007001
            )
          )
      })
    },
    async findOrCreateCustodialAccount(
      sub: FVSub
    ): Promise<FVCustodialAccount> {
      const { publicKey } = await FoundationAPI.getOrCreateKey(
        C.FOUNDATION_API_BASE_URL,
        await FoundationAPI.createAuthToken({
          issuer: ISSUER_ALT,
          subject: FVSub.encode(sub),
          secretKey: foundationAPISigningKey, // TODO fix type (see node-jose docs),
        })
      )
      return ethers.utils.computeAddress(publicKey)
    },
  }
  const config = {
    issuer: ISSUER_ALT,
    sessionSecret: C.SESSION_SECRET,
    redis: C.redisClient,
    adapter: C.isDevelopment
      ? undefined
      : (name) =>
          new DynamoDBAdapter(
            name,
            oidcConfigDynamodbClient,
            'futureverse-oauth'
          ),
    fv: fvAdapter,
    chainId: C.ETH_CHAIN_ID,
    mailer: C.mailer,
    csrfSecret: C.CSRF_SECRET,
    hostname: C.ORIGIN,
    otpStorage:
      C.redisClient == null
        ? new MemoryOtpStorage()
        : new RedisOtpStorage(C.redisClient),
    wellKnownClients: C.wellKnownClients,
    // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the output is untyped, however, it fits the JWKS interface (standard)
    jwks: keystore.toJSON(true) as JWKS,
    safeIdentityOf,
  }

  const oidcProvider = await createOIDCRoutes(server, config)

  server.get('/health', (req, res) => {
    //this is the one just used for health checking
    return res.status(200).send()
  })

  server.use(
    express.static(path.join(__dirname, '..', 'identity-provider-frontend'))
  )

  const identityProviderFrontendPrivateRoutes = [
    '/login/terms',
    '/login/auth/sms',
    '/login/social',
    '/login/email',
    '/fvlogin',
  ]

  const identityProviderFrontendPublicRoutes = [
    '/',
    '/logout',
    '/manageclients',
    '/unsupported-browser',
    '/error/:errorCode?',
  ]

  const identityProviderFrontendProxiesRoutes = [
    '/login/terms',
    '/login/auth/sms',
    '/login/auth/sms/verify',
    '/login/email',
    '/login/email/verify',
  ]

  /**
   *
   * Load the default identity provider frontend csp directives and dynamically add more if required
   *
   */
  const frontendCSP = (req: Request, res: Response, next: NextFunction) => {
    const referer = req.get('Referer')

    if (referer) {
      const refererUrl = new URL(referer)
      formActionDirectiveDefaultSrcList.push(refererUrl.origin)
      const cspDirectives = {
        ...FRONTEND_CSP_DIRECTIVES,
        'form-action': formActionDirectiveDefaultSrcList,
      }

      helmet.contentSecurityPolicy({ directives: cspDirectives })(
        req,
        res,
        next
      )
    } else {
      helmet.contentSecurityPolicy({
        directives: {
          ...FRONTEND_CSP_DIRECTIVES,
          'form-action': formActionDirectiveDefaultSrcList,
        },
      })(req, res, next)
    }
  }

  const createLaunchdarklyHash = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const launchdarklyService = await LaunchdarklyService.getInstance()
    if (launchdarklyService) {
      res.cookie(
        'ld_hash',
        launchdarklyService.generateSecureModeHashForFrontend(),
        {
          path: `${req.path}`,
          httpOnly: false,
          secure: true,
          sameSite: 'strict',
        }
      )
    }

    next()
  }

  server.get(
    identityProviderFrontendPrivateRoutes,
    frontendCSP,
    createLaunchdarklyHash,
    async (req, res) => {
      // this middleware ensures that no one can access the frontend directly
      // the frontend pages are only vilid through redirection
      const { token = '' } = req.query

      let verifiedToken: njose.JWS.VerificationResult
      try {
        if (typeof token !== 'string' || !isJwtFormat(token)) {
          throw new Error()
        }
        verifiedToken = await njose.JWS.createVerify(keystore).verify(token)
      } catch (err) {
        identityProviderBackendLogger.error(
          'The input is not a valid JWT',
          2005005
        )
        return res.status(400).redirect(generateErrorRouteUri(2005005))
      }

      const verifiedPayload = CO.hush(
        JwsVerifiedTokenPayload.decode(
          JSON.parse(verifiedToken.payload.toString())
        )
      )

      // Check expiration (exp) claim
      if (verifiedPayload?.exp && Date.now() >= verifiedPayload.exp * 1000) {
        identityProviderBackendLogger.error('Token has expired', 2005006)
        return res.status(401).redirect(generateErrorRouteUri(2005006))
      }

      if (verifiedPayload != null) {
        res.cookie('nonce', verifiedPayload.nonce, {
          path: `${req.path}`,
          httpOnly: true,
          secure: true,
          sameSite: 'strict',
        })
        res.cookie('account', verifiedPayload.account, {
          path: `${req.path}`,
          httpOnly: true,
          secure: true,
          sameSite: 'strict',
        })

        return res.sendFile(
          path.join(__dirname, '..', 'identity-provider-frontend', 'index.html')
        )
      }

      identityProviderBackendLogger.error('Invalid token', 2005005)
      return res.status(500).redirect(generateErrorRouteUri(2005005))
    }
  )

  server.get(
    identityProviderFrontendPublicRoutes,
    createLaunchdarklyHash,
    (req, res) => {
      return res.sendFile(
        path.join(__dirname, '..', 'identity-provider-frontend', 'index.html')
      )
    }
  )

  server.post(identityProviderFrontendProxiesRoutes, async (req, res) => {
    const verifiedCookies = CO.hush(RedirectionPayload.decode(req.cookies))
    if (verifiedCookies != null) {
      const payload = {
        account: verifiedCookies.account,
        nonce: verifiedCookies.nonce,
        exp: new Date(new Date().getTime() + 3 * 60000).getTime(),
      }
      const signedToken = await njose.JWS.createSign(
        { format: 'compact' },
        keystore.all()
      )
        .update(JSON.stringify(payload), 'utf8')
        .final()

      const forwaredUri = (() => {
        switch (req.path) {
          case '/login/terms':
            return '/login/accept_terms'
          case '/login/auth/sms':
            return '/login/2fa/otp/sms'
          case '/login/auth/sms/verify':
            return '/login/2fa/otp/sms/verify'
          case '/login/email':
            return '/login/email/otp'
          case '/login/email/verify':
            return '/login/email/otp/verify'
          default:
            identityProviderBackendLogger.error(
              'Invalid frontend proxy url detected',
              2001104
            )
            return `${generateErrorRouteUri(2001104)}`
        }
      })()

      const forwardedHeaders: Record<string, string> = {}
      Object.keys(req.headers).forEach((key) => {
        const value = req.headers[key]
        if (typeof value === 'string') {
          forwardedHeaders[key] = value
        }
      })
      // eslint-disable-next-line @typescript-eslint/no-base-to-string, @typescript-eslint/restrict-template-expressions -- it is safe since we know that signedToken can be converted to a string
      forwardedHeaders['Authorization'] = `Bearer ${signedToken}`

      try {
        const response = await fetch(`${C.ORIGIN}${forwaredUri}`, {
          method: 'POST',
          headers: forwardedHeaders,
          body: JSON.stringify(req.body),
        })

        res.status(response.status)
        response.headers.forEach((value, key) => {
          res.setHeader(key, value)
        })
        return res.send(await response.json())
      } catch (err) {
        identityProviderBackendLogger.error(`${JSON.stringify(err)}`, 4004800)
      }
    }

    return res.status(500).send({
      code: CodeSystem.getCode(4004800, 'Response'),
      error: 'Invalid credentials',
    })
  })

  server.use(oidcProvider.callback())

  await redisSubscriber.start()
  futurepassCreationQueue
    .startQueue()
    .catch((err) =>
      identityProviderBackendLogger.error(
        `queue initialization failed ${err.message}`,
        4007000
      )
    )

  const cleanUpTasks = async () => {
    await futurepassCreationQueue.unLockQueue()
    process.exit(1)
  }

  // Listen for server stopping errors
  server.on('err', cleanUpTasks)
  server.on('close', cleanUpTasks)

  // Listen for SIGINT (Ctrl+C) signal
  process.on('SIGINT', cleanUpTasks)

  // Listen for SIGTERM (kill) signal
  process.on('SIGTERM', cleanUpTasks)

  server.use((err: Error, req: Request, res: Response) => {
    // we have thrown lots of errors, this error handler middleware ensures that all of them are captured
    // todo: we should differentiate those errors, but for now we just send user to the error page
    identityProviderBackendLogger.error(
      `Captured an error ${err.message}`,
      4005998
    )

    return res.status(500).redirect('/error')
  })

  server.listen(port)

  identityProviderBackendLogger.info(`[ ready ] on ${C.ORIGIN}`)
}

main().catch(async (err) => {
  identityProviderBackendLogger.error(JSON.stringify(err), 4005999, {
    methodName: `${main.name}`,
  })

  const launchdarklyService = await LaunchdarklyService.getInstance()
  if (launchdarklyService) {
    await launchdarklyService.shutdown()
  }

  process.exit(1)
})
