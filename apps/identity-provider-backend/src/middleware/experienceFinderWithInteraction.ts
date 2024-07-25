import { NextFunction, Request, Response } from 'express'
import Provider from 'oidc-provider'
import * as CO from '../common'
import { ExperienceManager } from '../experienceManager'
import { identityProviderBackendLogger } from '../logger'
import { InteractionParams } from '../types'
import { generateErrorRouteUri } from '../utils'

/**
 * Middleware function to find client id from interaction
 *
 * @param req - The Express request object.
 * @param res - The Express response object.
 * @param next - The next middleware function.
 */
export const experienceFinderWithInteraction = (provider: Provider) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const experienceClientId = ExperienceManager.getExperienceClientId()
    let experienceHost = ExperienceManager.getExperienceHost()

    if (experienceClientId == null || experienceHost == null) {
      //Try to get experience from interaction
      try {
        const interaction = await provider.interactionDetails(req, res)

        const interactionParams = CO.hush(
          InteractionParams.decode(interaction.params)
        )

        if (interactionParams == null) {
          // invalid interaction
          identityProviderBackendLogger.error(
            `Invalid custodial login auth response: ${req.url}`,
            4005102
          )
          return res.redirect(generateErrorRouteUri(4005102))
        }

        //Get experience from interaction
        experienceHost = new URL(interactionParams.redirect_uri).origin
        ExperienceManager.setExperience(
          interactionParams.client_id,
          experienceHost
        )
      } catch (e: unknown) {
        identityProviderBackendLogger.error(
          `Failed to get interaction with error: ${JSON.stringify(e)}`,
          4005101,
          {
            methodName: `custodialLoginAuthCheck`,
          }
        )
        return res.redirect(generateErrorRouteUri(4005101))
      }
    }

    next()
  }
}
