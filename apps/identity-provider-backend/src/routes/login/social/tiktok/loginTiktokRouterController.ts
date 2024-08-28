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
import LoginTiktokRouterService from './loginTiktokRouterService'

export default class LoginTiktokRouterController extends RouterController {
  private readonly loginTiktokRouter: Router = express.Router()
  private provider: Provider
  private config: OIDCRoutesConfig

  constructor(provider: Provider, config: OIDCRoutesConfig) {
    super()
    this.provider = provider
    this.config = config
  }

  private async tiktokLogin(req: Request, res: Response) {
    try {
      const loginTiktokRouterService = new LoginTiktokRouterService(
        this.provider,
        this.config
      )

      return loginTiktokRouterService.tiktokAuthenticate(
        req,
        res,
        LoginTiktokRouterService.getStrategyNameForIdpHost(
          res.locals.idpHost ?? C.ORIGIN,
          'tiktok'
        )
      )
    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `Failed to login with Tiktok ${JSON.stringify(e)}`,
        2003270,
        { methodName: `${this.tiktokLogin.name}` }
      )
      return res.status(500).redirect(generateErrorRouteUri(2003250))
    }
  }

  private async tiktokCallback(req: Request, res: Response) {
    try {
      const loginTiktokRouterService = new LoginTiktokRouterService(
        this.provider,
        this.config
      )

      // we store the sub as req.user to defer account creation until after
      // the user has accepted our terms and conditions.
      const sub = CO.hush(FVSubImpl.decode(req.user))
      const profile = CO.hush(FVUserProfile.decode(req.authInfo))

      if (sub == null) {
        identityProviderBackendLogger.error(
          `Failed to login with Tiktok Callback with invalid sub`,
          4004105,
          {
            methodName: `${this.tiktokCallback.name}`,
          }
        )
        return res.status(500).redirect(generateErrorRouteUri(4004105))
      }

      if (profile != null) {
        await this.config.fv.updateUserProfile(sub, profile)
      }

      const redirectTo = await loginTiktokRouterService.checkUserAndRedirect(
        sub,
        req,
        res
      )

      if (!redirectTo.startsWith('/')) {
        identityProviderBackendLogger.stream(
          `Successfully Tiktok login ${redirectTo}`,
          2003008
        )
      }

      return res.redirect(redirectTo)
    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `Failed to login with Tiktok Callback ${JSON.stringify(e)}`,
        2003271,
        { methodName: `${this.tiktokCallback.name}` }
      )
      return res.status(500).redirect(generateErrorRouteUri(2003251))
    }
  }

  public override getRouter() {
    const passport = LoginTiktokRouterService.getPassport()

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginTiktokRouter.get('/', this.tiktokLogin.bind(this))

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginTiktokRouter.get(
      '/callback',
      custodialLoginAuthCheck,

      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- it is safe since we know that this is the tiktok auth middleware
      (req: Request, res: Response, next: NextFunction) => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call -- wrap passport.authenticate
        return passport.authenticate(
          LoginTiktokRouterService.getStrategyNameForIdpHost(
            res.locals.idpHost ?? C.ORIGIN,
            'tiktok'
          ),
          {
            scope: ['user.info.basic'],
            failureRedirect: '/login', // TODO hook this up properly
          }
        )(req, res, next)
      },

      // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
      this.tiktokCallback.bind(this)
    )

    return this.loginTiktokRouter
  }
}
