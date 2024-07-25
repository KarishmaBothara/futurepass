import { NextFunction, Request, Response } from 'express'
import { ExperienceManager } from '../experienceManager'
import { config as C } from '../serverConfig'

/**
 * Middleware function to find client id from request
 *
 * For the /auth request, there must be a client_id in its payload
 * For other requests, if there is no client_id in the payload, we just skip it
 *
 * @param req - The Express request object.
 * @param res - The Express response object.
 * @param next - The next middleware function.
 */
export function experienceFinder(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.url.startsWith('/auth')) {
    return next()
  }

  const url = new URL(C.ORIGIN + req.url)
  const experienceClientId = url.searchParams.get('client_id')
  const experienceRedirectUri = url.searchParams.get('redirect_uri')
  const experienceOrigin =
    experienceRedirectUri != null ? new URL(experienceRedirectUri).origin : null

  const experienceHost = req.headers.referer ?? experienceOrigin

  ExperienceManager.setExperience(experienceClientId, experienceHost)

  return next()
}
