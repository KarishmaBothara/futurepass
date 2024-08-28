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
import LoginGoogleRouterService from './loginGoogleRouterService'

export default class LoginGoogleRouterController extends RouterController {
  private readonly loginGoogleRouter: Router = express.Router()
  private provider: Provider
  private config: OIDCRoutesConfig

  constructor(provider: Provider, config: OIDCRoutesConfig) {
    super()
    this.provider = provider
    this.config = config
  }

  private async googleLogin(req: Request, res: Response) {
    try {
      const loginGoogleRouterService = new LoginGoogleRouterService(
        this.provider,
        this.config
      )

      return loginGoogleRouterService.googleAuthenticate(
        req,
        res,
        LoginGoogleRouterService.getStrategyNameForIdpHost(
          res.locals.idpHost ?? C.ORIGIN,
          'google'
        )
      )
    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `Failed to login with Google ${JSON.stringify(e)}`,
        2003230,
        { methodName: `${this.googleLogin.name}` }
      )
      return res.status(500).redirect(generateErrorRouteUri(2003230))
    }
  }

  private async googleCallback(req: Request, res: Response) {
    try {
      const loginGoogleRouterService = new LoginGoogleRouterService(
        this.provider,
        this.config
      )

      // we store the sub as req.user to defer account creation until after
      // the user has accepted our terms and conditions.
      const sub = CO.hush(FVSubImpl.decode(req.user))
      const profile = CO.hush(FVUserProfile.decode(req.authInfo))

      if (sub == null) {
        identityProviderBackendLogger.error(
          `Failed to login with Google Callback with invalid sub`,
          4004105,
          { methodName: `${this.googleCallback.name}` }
        )
        return res.status(500).redirect(generateErrorRouteUri(4004105))
      }

      if (profile != null) {
        await this.config.fv.updateUserProfile(sub, profile)
      }

      const redirectTo = await loginGoogleRouterService.checkUserAndRedirect(
        sub,
        req,
        res
      )

      if (!redirectTo.startsWith('/')) {
        // if loginRedirectUri starts with '/', it means login failed because a successful login must redirect user back to the experience
        identityProviderBackendLogger.stream(
          `Successfully Google login ${redirectTo}`,
          2003004
        )
      }

      return res.redirect(redirectTo)
    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `Failed to login with Google Callback ${JSON.stringify(e)}`,
        2003231,
        { methodName: `${this.googleCallback.name}` }
      )
      return res.status(500).redirect(generateErrorRouteUri(2003231))
    }
  }

  public override getRouter() {
    const passport = LoginGoogleRouterService.getPassport()

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginGoogleRouter.get('/', this.googleLogin.bind(this))

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginGoogleRouter.get(
      '/callback',
      custodialLoginAuthCheck,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- it is safe since we know that this is the google auth middleware
      (req: Request, res: Response, next: NextFunction) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call -- wrap passport.authenticate
        return passport.authenticate(
          LoginGoogleRouterService.getStrategyNameForIdpHost(
            res.locals.idpHost ?? C.ORIGIN,
            'google'
          ),
          {
            failureRedirect: '/login', // TODO hook this up properly
          }
        )(req, res, next)
      },

      // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
      this.googleCallback.bind(this)
    )

    return this.loginGoogleRouter
  }
}
