import express, { Router, Request, Response, NextFunction } from 'express'
import Provider from 'oidc-provider'
import * as CO from '../../../../common'
import { identityProviderBackendLogger } from '../../../../logger'
import { custodialLoginAuthCheck } from '../../../../middleware/custodialLoginAuthCheck'
import { OIDCRoutesConfig } from '../../../../oidc'
import { config as C } from '../../../../serverConfig'
import { FVSubImpl } from '../../../../types'
import { generateErrorRouteUri } from '../../../../utils'
import { RouterController } from '../../../routerController'
import LoginTwitterRouterService from './loginTwitterRouterService'

export default class LoginTwitterRouterController extends RouterController {
  private readonly loginTwitterRouter: Router = express.Router()
  private provider: Provider
  private config: OIDCRoutesConfig

  constructor(provider: Provider, config: OIDCRoutesConfig) {
    super()
    this.provider = provider
    this.config = config
  }

  private async twitterLogin(req: Request, res: Response) {
    try {
      const loginTwitterRouterService = new LoginTwitterRouterService(
        this.provider,
        this.config
      )

      return loginTwitterRouterService.twitterAuthenticate(
        req,
        res,
        LoginTwitterRouterService.getStrategyNameForIdpHost(
          res.locals.idpHost ?? C.ORIGIN,
          'twitter'
        )
      )
    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `Failed to login with Twitter ${JSON.stringify(e)}`,
        2003260,
        { methodName: `${this.twitterLogin.name}` }
      )
      return res.status(500).redirect(generateErrorRouteUri(2003250))
    }
  }

  private async twitterCallback(req: Request, res: Response) {
    try {
      const loginTwitterRouterService = new LoginTwitterRouterService(
        this.provider,
        this.config
      )

      // we store the sub as req.user to defer account creation until after
      // the user has accepted our terms and conditions.
      const sub = CO.hush(FVSubImpl.decode(req.user))

      if (sub == null) {
        identityProviderBackendLogger.error(
          `Failed to login with Twitter Callback with invalid sub`,
          4004105,
          {
            methodName: `${this.twitterCallback.name}`,
          }
        )
        return res.status(500).redirect(generateErrorRouteUri(4004105))
      }

      const redirectTo = await loginTwitterRouterService.checkUserAndRedirect(
        sub,
        req,
        res
      )

      if (!redirectTo.startsWith('/')) {
        identityProviderBackendLogger.stream(
          `Successfully Twitter login ${redirectTo}`,
          2003007
        )
      }

      return res.redirect(redirectTo)
    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `Failed to login with Twitter Callback ${JSON.stringify(e)}`,
        2003261,
        { methodName: `${this.twitterCallback.name}` }
      )
      return res.status(500).redirect(generateErrorRouteUri(2003251))
    }
  }

  public override getRouter() {
    const passport = LoginTwitterRouterService.getPassport()

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginTwitterRouter.get('/', this.twitterLogin.bind(this))

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginTwitterRouter.get(
      '/callback',
      custodialLoginAuthCheck,

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- it is safe since we know that this is the Twitter auth middleware
      (req: Request, res: Response, next: NextFunction) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call -- wrap passport.authenticate
        return passport.authenticate(
          LoginTwitterRouterService.getStrategyNameForIdpHost(
            res.locals.idpHost ?? C.ORIGIN,
            'twitter'
          ),
          {
            scope: ['tweet.read', 'users.read'],
            failureRedirect: '/login', // TODO hook this up properly
          }
        )(req, res, next)
      },

      // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
      this.twitterCallback.bind(this)
    )

    return this.loginTwitterRouter
  }
}
