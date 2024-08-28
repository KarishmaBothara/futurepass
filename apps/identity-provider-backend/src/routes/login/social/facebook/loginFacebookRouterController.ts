import express, { Router, Request, Response, NextFunction } from 'express'
import Provider from 'oidc-provider'
import * as CO from '../../../../common'
import { identityProviderBackendLogger } from '../../../../logger'
import { custodialLoginAuthCheck } from '../../../../middleware/custodialLoginAuthCheck'
import { OIDCRoutesConfig } from '../../../../oidc'
import { config as C } from '../../../../serverConfig'
import { FVSubImpl, FVUserProfile } from '../../../../types'
import { generateErrorRouteUri } from '../../../../utils'
import { RouterController } from '../../../routerController'
import LoginFacebookRouterService from './loginFacebookRouterService'

export default class LoginFacebookRouterController extends RouterController {
  private readonly loginFacebookRouter: Router = express.Router()
  private provider: Provider
  private config: OIDCRoutesConfig

  constructor(provider: Provider, config: OIDCRoutesConfig) {
    super()
    this.provider = provider
    this.config = config
  }

  private async facebookLogin(req: Request, res: Response) {
    try {
      const loginFacebookRouterService = new LoginFacebookRouterService(
        this.provider,
        this.config
      )

      return loginFacebookRouterService.facebookAuthenticate(
        req,
        res,
        LoginFacebookRouterService.getStrategyNameForIdpHost(
          res.locals.idpHost ?? C.ORIGIN,
          'facebook'
        )
      )
    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `Failed to login with Facebook ${JSON.stringify(e)}`,
        2003250,
        { methodName: `${this.facebookLogin.name}` }
      )
      return res.status(500).redirect(generateErrorRouteUri(2003250))
    }
  }

  private async facebookCallback(req: Request, res: Response) {
    try {
      const loginFacebookRouterService = new LoginFacebookRouterService(
        this.provider,
        this.config
      )

      // we store the sub as req.user to defer account creation until after
      // the user has accepted our terms and conditions.
      const sub = CO.hush(FVSubImpl.decode(req.user))
      const profile = CO.hush(FVUserProfile.decode(req.authInfo))

      if (sub == null) {
        identityProviderBackendLogger.error(
          `Failed to login with Facebook Callback with invalid sub`,
          4004105,
          {
            methodName: `${this.facebookCallback.name}`,
          }
        )
        return res.status(500).redirect(generateErrorRouteUri(4004105))
      }

      if (profile != null) {
        await this.config.fv.updateUserProfile(sub, profile)
      }

      const redirectTo = await loginFacebookRouterService.checkUserAndRedirect(
        sub,
        req,
        res
      )

      if (!redirectTo.startsWith('/')) {
        identityProviderBackendLogger.stream(
          `Successfully Facebook login ${redirectTo}`,
          2003005
        )
      }

      return res.redirect(redirectTo)
    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `Failed to login with Facebook Callback ${JSON.stringify(e)}`,
        2003251,
        { methodName: `${this.facebookCallback.name}` }
      )
      return res.status(500).redirect(generateErrorRouteUri(2003251))
    }
  }

  public override getRouter() {
    const passport = LoginFacebookRouterService.getPassport()

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginFacebookRouter.get('/', this.facebookLogin.bind(this))

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginFacebookRouter.get(
      '/callback',
      custodialLoginAuthCheck,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- it is safe since we know that this is the facebook auth middleware
      (req: Request, res: Response, next: NextFunction) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call -- wrap passport.authenticate
        return passport.authenticate(
          LoginFacebookRouterService.getStrategyNameForIdpHost(
            res.locals.idpHost ?? C.ORIGIN,
            'facebook'
          ),
          {
            failureRedirect: '/login', // TODO hook this up properly
          }
        )(req, res, next)
      },
      // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
      this.facebookCallback.bind(this)
    )

    return this.loginFacebookRouter
  }
}
