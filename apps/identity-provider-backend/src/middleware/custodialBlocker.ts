import { NextFunction, Request, Response } from 'express'
import * as t from 'io-ts'
import { identityProviderBackendLogger } from '../logger'
import { config as C } from '../serverConfig'
import LaunchdarklyService from '../services/launchDarkly/LaunchDarkly'
import { generateErrorRouteUri } from '../utils'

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
  if (!req.url.startsWith('/auth?')) {
    return next()
  }

  const url = new URL(C.ORIGIN + req.url)
  const clientId = url.searchParams.get('client_id')
  const loginHint = url.searchParams.get('login_hint')

  if (loginHint == null) {
    // If loginHint is missing, then we can't block the request
    // because TNL and Raicers are not sending login_hint.
    return next()
  }

  if (!clientId) {
    // We better show an error than let the app go to custodial
    // by simply removing client_id from URL
    identityProviderBackendLogger.error(
      `Custodial auth request blocked because clientId=${clientId} or loginHint=${loginHint} are missing `,
      4008000
    )
    return res.redirect(generateErrorRouteUri(4008000))
  }

  if (
    loginHint.includes('eoa') ||
    loginHint.includes('xrpl')
    // || loginHint.toLowerCase().startsWith('0x')
  ) {
    return next()
  }

  const launchdarklyService = await LaunchdarklyService.getInstance()

  if (!launchdarklyService) {
    // Same here, in case this is unavailable, then we should error rather than show
    // custodial to the users too early
    identityProviderBackendLogger.error(
      `Custodial auth request blocked because launchDarkly service is unitialised `,
      4005005
    )
    return res.redirect(generateErrorRouteUri(4005005))
  }

  // this is the new logic to control custodial auth login, we should remove the legacy logic
  const isLoginEnabled = await isCustodialAuthLoginEnabled(
    clientId,
    loginHint,
    launchdarklyService
  )
  if (!isLoginEnabled) {
    return res.redirect(generateErrorRouteUri(4005005))
  }
  // TODO: refactor the following logic

  const CustodialAuthEnabledClientIds = t.type({
    production: t.array(t.string),
    staging: t.array(t.string),
    development: t.array(t.string),
    neptune: t.array(t.string),
    audit: t.array(t.string),
  })

  const allowedClientIds = await launchdarklyService.variation(
    'custodial-auth-client-ids',
    CustodialAuthEnabledClientIds
  )

  const stage =
    C.ORIGIN.includes('futureverse.app') ||
    C.ORIGIN.includes('login.pass.online')
      ? 'production'
      : C.ORIGIN.includes('futureverse.cloud') ||
        C.ORIGIN.includes('login.passonline.cloud')
      ? 'staging'
      : C.ORIGIN.includes('futureverse.red') ||
        C.ORIGIN.includes('login.passonline.red')
      ? 'neptune'
      : C.ORIGIN.includes('futureverse.dev') ||
        C.ORIGIN.includes('login.passonline.dev') ||
        C.ORIGIN.includes('localhost')
      ? 'development'
      : C.ORIGIN.includes('futureverse.kiwi')
      ? 'audit'
      : null

  identityProviderBackendLogger.info(
    `custodial blocker allowedClientIds=${JSON.stringify(
      allowedClientIds,
      null,
      2
    )} loginHint=${loginHint} clientId=${clientId} stage=${stage} allowedClientIds[stage]=${JSON.stringify(
      allowedClientIds != null && stage != null && allowedClientIds[stage]
    )}`
  )
  if (!stage) {
    // Same here, in case we can't get the stage from origin, then we should error rather than show
    // custodial to the users too early
    identityProviderBackendLogger.error(
      `Custodial auth request blocked because we cannot decode stage from origin `,
      4005005
    )
    return res.redirect(generateErrorRouteUri(4005005))
  }

  // If none are configured, then all are allowed
  if (allowedClientIds == null || allowedClientIds[stage].length === 0) {
    return next()
  }

  if (allowedClientIds[stage].includes(clientId)) {
    return next()
  }

  identityProviderBackendLogger.error(
    `Custodial auth request blocked for clientId: ${clientId}, loginHint=${loginHint}, allowedClientIds=${JSON.stringify(
      allowedClientIds
    )} `,
    4005005
  )

  return res.redirect(generateErrorRouteUri(4005005))
}

const isCustodialAuthLoginEnabled = async (
  clientId: string,
  loginHint: string,
  launchdarklyService: LaunchdarklyService
) => {
  const allowedTwitterLoginClientIds = await launchdarklyService.variation(
    'custodial-auth-login-client-id-config',
    CustodialAuthLoginClientIdConfig
  )

  if (allowedTwitterLoginClientIds == null) {
    // there is no config, allow all
    return true
  }

  if (loginHint.includes('google')) {
    return isCustodialAuthLoginEnabledForTarget(
      allowedTwitterLoginClientIds.google,
      clientId
    )
  } else if (loginHint.includes('facebook')) {
    return isCustodialAuthLoginEnabledForTarget(
      allowedTwitterLoginClientIds.facebook,
      clientId
    )
  } else if (loginHint.includes('twitter')) {
    return isCustodialAuthLoginEnabledForTarget(
      allowedTwitterLoginClientIds.twitter,
      clientId
    )
  } else if (loginHint.includes('tiktok')) {
    return isCustodialAuthLoginEnabledForTarget(
      allowedTwitterLoginClientIds.tiktok,
      clientId
    )
  }

  return true
}

const isCustodialAuthLoginEnabledForTarget = (
  config: LoginClientIdConfig,
  clientId: string
) => {
  if (config.enableAll) {
    return true
  } else if (
    config.enableSelected != null &&
    config.enableSelected.length != 0 &&
    config.enableSelected.includes(clientId)
  ) {
    return true
  } else {
    return false
  }
}

const LoginClientIdConfig = t.type({
  enableAll: t.boolean,
  enableSelected: t.union([t.undefined, t.array(t.string)]),
})

type LoginClientIdConfig = t.TypeOf<typeof LoginClientIdConfig>

const CustodialAuthLoginClientIdConfig = t.type({
  google: LoginClientIdConfig,
  facebook: LoginClientIdConfig,
  twitter: LoginClientIdConfig,
  tiktok: LoginClientIdConfig,
})
