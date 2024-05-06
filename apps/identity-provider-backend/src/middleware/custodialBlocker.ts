import { NextFunction, Request, Response } from 'express'
import * as t from 'io-ts'
import { identityProviderBackendLogger } from '../logger'
import { config as C } from '../serverConfig'
import LaunchdarklyService from '../services/launchDarkly/LaunchDarkly'

/**
 * Middleware function to block custodial auth request from un-authorized clients.
 *
 *
 * @param req - The Express request object.
 * @param res - The Express response object.
 * @param next - The next middleware function.
 */
export async function custodialAuthBlocker(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.url.startsWith('/auth')) {
    return next()
  }

  const url = new URL(C.ORIGIN + req.url)
  const loginHint = url.searchParams.get('login_hint')

  if (!loginHint) {
    return next()
  }

  const clientId = url.searchParams.get('client_id')
  if (!clientId) {
    return next()
  }

  const launchdarklyService = await LaunchdarklyService.getInstance()

  if (!launchdarklyService) {
    return next()
  }
  const allowedClientIds = await launchdarklyService.variation(
    'custodial-auth-client-ids',
    t.array(t.string)
  )
  if (allowedClientIds == null || allowedClientIds.length == 0) {
    return next()
  }
  if (allowedClientIds.includes(clientId)) {
    return next()
  }

  identityProviderBackendLogger.error(
    `Custodial auth request blocked for clientId: ${clientId} `,
    4008000,
    JSON.stringify({ loginHint, clientId, allowedClientIds })
  )

  return res.redirect('/error')
}
