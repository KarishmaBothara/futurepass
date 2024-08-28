import * as sdk from '@futureverse/experience-sdk'
import { NativeFuturePassIdentityRegistry__factory } from '@futureverse/identity-contract-bindings'
import { Strategy as TikTokStrategy } from '@futureverse/passport-tiktok'
import { Strategy as TwitterStrategy } from '@superfaceai/passport-twitter-oauth2'
import { Request } from 'express'

import { either as E } from 'fp-ts'
import * as t from 'io-ts'
import { PathReporter } from 'io-ts/lib/PathReporter'
import passport from 'passport'
import { Strategy as FacebookStrategy } from 'passport-facebook'
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20'

import * as CO from '../common'
import { identityProviderBackendLogger } from '../logger'
import { config as C } from '../serverConfig'
import {
  FVSub,
  FVUserProfile,
  FuturePassAccount,
  FuturePassForEoaResponse,
  GoogleOauthUserRawProfile,
  FacebookOauthUserRawProfile,
  TwitterOauthUserRawProfile,
  TiktokOauthUserRawProfile,
} from '../types'

const nullAddress = '0x0000000000000000000000000000000000000000'

const identityRegistry = NativeFuturePassIdentityRegistry__factory.connect(
  sdk.FUTUREPASS_REGISTRAR,
  C.wallet
)

async function safeIdentityOf(eoa: string): Promise<string | null> {
  const x = await identityRegistry.futurepassOf(eoa)
  if (x === nullAddress) {
    return null
  }
  return x
}

// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- we don't need to instantiate this class
abstract class RouterService {
  public static async getFuturePass(eoa: sdk.Address) {
    let futurepass = CO.hush(sdk.Address.decode(await safeIdentityOf(eoa)))

    if (futurepass == null) {
      // user probably login with delegated accounts
      const delegatedAccount = CO.hush(sdk.Address.decode(eoa))
      if (delegatedAccount != null) {
        const delegatedAccountlinkedFuturepassResponse =
          await RouterService.getDelegatedAccountLinkedFuturepassResponse(
            delegatedAccount
          )

        if (
          delegatedAccountlinkedFuturepassResponse != null &&
          delegatedAccountlinkedFuturepassResponse.ownedFuturepass == null &&
          delegatedAccountlinkedFuturepassResponse.linkedFuturepass != null
        ) {
          // found linked futurepass, we need to get the owner eoa as well
          const delegatedAccountLinkedEoasResponse =
            await RouterService.getDelegatedAccountLinkedEoasResponse(
              delegatedAccountlinkedFuturepassResponse.linkedFuturepass
            )

          if (delegatedAccountLinkedEoasResponse != null) {
            // found owner eoa
            futurepass =
              delegatedAccountlinkedFuturepassResponse.linkedFuturepass
            eoa = delegatedAccountLinkedEoasResponse.ownerEoa
          }
        }
      }
    }

    return futurepass
  }

  private static getDelegatedAccountLinkedFuturepassResponse = async (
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
                  methodName: `${this.getDelegatedAccountLinkedFuturepassResponse.name}`,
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
          methodName: `${this.getDelegatedAccountLinkedFuturepassResponse.name}`,
          code: 4004101,
        }
      )

      return null
    }

    return linkedFuturepassR.right
  }

  private static getDelegatedAccountLinkedEoasResponse = async (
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
                  methodName: `${this.getDelegatedAccountLinkedEoasResponse.name}`,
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
          methodName: `${this.getDelegatedAccountLinkedEoasResponse.name}`,
          code: 4004102,
        }
      )

      return null
    }

    return delegatedAccountLinkedEoasR.right
  }

  public static getPassport() {
    return passport
  }

  public static getStrategyNameForIdpHost(
    idpHost: string,
    strategy: 'google' | 'facebook' | 'tiktok' | 'twitter'
  ) {
    return `strategy-${strategy}@${idpHost}`
  }
}

// TODO implement passport user serialization (3rd party idp support)
passport.serializeUser(function (user, done) {
  process.nextTick(() => {
    done(null, user) // TODO
  })
})

// TODO implement passport user serialization (3rd party idp support)
passport.deserializeUser(function (user, done) {
  process.nextTick(() => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/consistent-type-assertions, @typescript-eslint/no-explicit-any -- Express.User is just a interface
    done(null, user as any)
  })
})

const setPassportStrategy = (host: string, origin: string) => {
  passport.use(
    `${RouterService.getStrategyNameForIdpHost(host, 'google')}`,
    new GoogleStrategy(
      {
        clientID: C.GOOGLE_CLIENT_ID,
        clientSecret: C.GOOGLE_CLIENT_SECRET,
        callbackURL: `${origin}/login/social/google/callback`,
        state: true,
        passReqToCallback: true,
      },
      (
        req: Request,
        _accessToken: string,
        _refreshToken: string,
        profile: Profile,
        cb: (e: Error | null, user: FVSub, info: FVUserProfile) => void
      ) => {
        const data = CO.hush(GoogleOauthUserRawProfile.decode(profile._json))

        cb(
          null,
          {
            type: 'idp',
            idp: 'google',
            sub: profile.id,
          },
          {
            email: data?.email,
            hd: data?.hd,
          }
        )
      }
    )
  )

  passport.use(
    `${RouterService.getStrategyNameForIdpHost(host, 'facebook')}`,
    new FacebookStrategy(
      {
        clientID: C.FACEBOOK_CLIENT_ID,
        clientSecret: C.FACEBOOK_CLIENT_SECRET,
        callbackURL: `${origin}/login/social/facebook/callback`,
        profileFields: ['id', 'email'],
      },
      function (_, __, profile, cb) {
        const data = CO.hush(FacebookOauthUserRawProfile.decode(profile._json))

        if (data != null) {
          cb(
            null,
            {
              type: 'idp',
              idp: 'facebook',
              sub: data.id,
            },
            {
              email: data.email,
            }
          )
        }
      }
    )
  )

  passport.use(
    `${RouterService.getStrategyNameForIdpHost(host, 'twitter')}`,
    new TwitterStrategy(
      {
        clientType: 'confidential', //depends on your Twitter app settings, valid values are `confidential` or `public`
        clientID: C.TWITTER_CLIENT_ID,
        clientSecret: C.TWITTER_CLIENT_SECRET,
        callbackURL: `${origin}/login/social/twitter/callback`,
      },
      function (_, __, profile, cb) {
        const data = CO.hush(TwitterOauthUserRawProfile.decode(profile._json))

        if (data != null) {
          cb(null, {
            type: 'idp',
            idp: 'twitter',
            sub: data.id,
          })
        }
      }
    )
  )

  passport.use(
    `${RouterService.getStrategyNameForIdpHost(host, 'tiktok')}`,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call -- passport-tiktok-auth is a js lib, no types for it
    new TikTokStrategy(
      {
        clientID: C.TIKTOK_CLIENT_ID,
        clientSecret: C.TIKTOK_CLIENT_SECRET,
        callbackURL: `${origin}/login/social/tiktok/callback`,
        state: true,
        pkce: true,
      },
      function (_, __, profile, cb) {
        const rawProfile = CO.hush(
          TiktokOauthUserRawProfile.decode(profile._json)
        )

        if (rawProfile != null) {
          cb(null, {
            type: 'idp',
            idp: 'tiktok',
            sub: rawProfile.data.user.open_id,
          })
        }
      }
    )
  )
}

for (const allowedIdpDomain of C.ALLOWED_IDP_DOMAINS) {
  setPassportStrategy(allowedIdpDomain.host, allowedIdpDomain.origin)
}

export default RouterService
