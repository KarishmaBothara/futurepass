import { Request, Response } from 'express'

import LoginRouterService from '../../loginRouterService'

export default class LoginGoogleRouterService extends LoginRouterService {
  public async googleAuthenticate(req: Request, res: Response) {
    const { prompt } = await this.provider.interactionDetails(req, res)

    if (prompt.name !== 'login') {
      throw new InvalidStateError('Prompt should be set to "login"')
    }

    // TODO: choose provider based on input
    const passport = LoginRouterService.getPassport()

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- it is safe since we know this function redirect user to the google login
    return passport.authenticate('google', { scope: ['email'] })(req, res)
  }
}

// TODO: move the following code to a proper place
class InvalidStateError extends Error {
  constructor(message: string) {
    super('Invalid State: ' + message)
    this.name = 'InvalidStateError'
  }
}
