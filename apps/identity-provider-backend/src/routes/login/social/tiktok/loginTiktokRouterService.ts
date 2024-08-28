import { Request, Response } from 'express'
import { InvalidStateError } from '../../../../types'
import LoginRouterService from '../../loginRouterService'

export default class LoginTiktokRouterService extends LoginRouterService {
  public async tiktokAuthenticate(
    req: Request,
    res: Response,
    strategyName: string
  ) {
    const { prompt } = await this.provider.interactionDetails(req, res)

    if (prompt.name !== 'login') {
      throw new InvalidStateError('Prompt should be set to "login"')
    }

    const passport = LoginRouterService.getPassport()

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- it is safe since we know this function redirect user to the tiktok login
    return passport.authenticate(strategyName, {
      scope: ['user.info.basic'],
    })(req, res)
  }
}
