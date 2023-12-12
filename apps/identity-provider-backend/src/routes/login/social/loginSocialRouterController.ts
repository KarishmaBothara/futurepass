import express, { Router } from 'express'
import Provider from 'oidc-provider'

import { OIDCRoutesConfig } from '../../../oidc'
import { RouterController } from '../../routerController'
import LoginGoogleRouterController from './google/loginGoogleRouterController'

export default class LoginSocialRouterController extends RouterController {
  private readonly loginSocialRouter: Router = express.Router()
  private provider: Provider
  private config: OIDCRoutesConfig

  constructor(provider: Provider, config: OIDCRoutesConfig) {
    super()
    this.provider = provider
    this.config = config
  }

  public override getRouter() {
    this.loginSocialRouter.use(
      '/google',
      new LoginGoogleRouterController(this.provider, this.config).getRouter(),
    )

    return this.loginSocialRouter
  }
}

/**
 * The following code is copied from a legacy branch
 * It supposes to be in its own folder but we don't want to enabble instagram login now
 *
 * DO NOT just comment it out to enable instagram login
 * Folloing the strcutrue how Google login works to migrate the code to the right place
 *
 * */

// Instagram Login is not supported in upcoming release, uncomment following when required. TAG:IG_SUPPORT
// app.get(
//   '/login/instagram/callback',
//   passport.authenticate('instagram', {
//     failureRedirect: '/login', // TODO hook this up properly
//   }),
//   async (req, res) => {
//     console.log('/login/instagram/callback')
//     try {
//       // we store the sub as req.user to defer account creation until after
//       // the user has accepted our terms and conditions.
//       const sub = req.user as FVSub // TODO type this properly!
//       const redirectTo = await checkUserAndRedirect(sub, req, res)
//       console.log('instagram auth complete; redirectTo=' + redirectTo)
//     } catch (e: unknown) {
//       console.log('instagram callback failed', e)
//       res.redirect('/')
//     }
//   }
// )

// Instagram Login is not supported in upcoming release, uncomment following when required. TAG:IG_SUPPORT
// app.post('/login/social/instagram', async (req, res) => {
//   try {
//     const { prompt } = await provider.interactionDetails(req, res)

//     if (prompt.name !== 'login') {
//       throw new InvalidStateError('Prompt should be set to "login"')
//     }

//     // TODO: choose provider based on input
//     return passport.authenticate('instagram', { scope: ['user_profile'] })(
//       req,
//       res
//     )
//   } catch (e: unknown) {
//     console.log('social login error: ', e)
//     res.status(500)
//     res.redirect('/error')
//   }
// })
