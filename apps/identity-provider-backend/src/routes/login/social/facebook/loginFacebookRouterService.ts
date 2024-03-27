import { Request, Response } from 'express'

import LoginRouterService from '../../loginRouterService'

export default class LoginFacebookRouterService extends LoginRouterService {
  public async facebookAuthenticate(req: Request, res: Response) {
    const { prompt } = await this.provider.interactionDetails(req, res)

    if (prompt.name !== 'login') {
      throw new InvalidStateError('Prompt should be set to "login"')
    }

    const passport = LoginRouterService.getPassport()

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- it is safe since we know this function redirect user to the facebook login
    return passport.authenticate('facebook', {
      scope: ['email', 'public_profile'],
    })(req, res)
  }
}

class InvalidStateError extends Error {
  constructor(message: string) {
    super('Invalid State: ' + message)
    this.name = 'InvalidStateError'
  }
}
