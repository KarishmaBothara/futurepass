import express, { Router, Request, Response } from 'express'

import { identityProviderBackendLogger } from '../../logger'
import { RouterController } from '../routerController'

export default class LogoutRouterController extends RouterController {
  private readonly logoutRouter: Router = express.Router()

  private logoutCallback(req: Request, res: Response) {
    try {
      // TODO: this needs to be properly implemented with the following requirements
      // 1. central logout
      // 2. rewrite the logic to call logout endpoint in SDK
      // 2. remove frontend logout page

      req.session.destroy(() => {
        ;['connect.sid', '_session', '_session.legacy'].forEach((token) => {
          // res.cookie(token, null, { expires: new Date() })
          res.clearCookie(token)
        })

        // return res.sendStatus(200)
        return res.redirect(`/fvlogout`)
      })
    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `logout error: ${JSON.stringify(e)}}`,
        2004001,
        {
          methodName: `${this.logoutCallback.name}`,
        }
      )
      return res.redirect('/error')
    }
  }

  public getRouter() {
    this.logoutRouter.get('/', this.logoutCallback.bind(this))

    return this.logoutRouter
  }
}
