import useragent from 'express-useragent'
import Provider from 'oidc-provider'
import { getClientIp } from 'request-ip'
import { identityProviderBackendLogger } from './logger'
import { config as C } from './serverConfig'

export const startEventListening = (provider: Provider) => {
  // Events issued from /auth endpoint
  provider.on('authorization.success', () => {
    identityProviderBackendLogger.stream(`Authentication success`, 2001001)
  })

  provider.on('authorization.error', (ctx, err) => {
    identityProviderBackendLogger.stream(
      `Authentication failed: ${err.message}`,
      2001002
    )
  })

  provider.on('interaction.started', (ctx, prompt) => {
    const clientIp = C.isDevelopment
      ? C.LOCALHOST_IP
      : getClientIp(ctx.request) ?? C.LOCALHOST_IP

    identityProviderBackendLogger.stream(
      `Interaction.started with prompt ${prompt.name} from ip: ${clientIp}`,
      2005004
    )
    identityProviderBackendLogger.stream(
      `Interaction.started with user agent ${JSON.stringify(
        useragent.parse(ctx.req.headers['user-agent'] ?? '')
      )}`,
      4003001
    )
  })

  // Events issued from /token endpoint
  provider.on('grant.success', () => {
    identityProviderBackendLogger.stream(`Authorization success`, 2002001)
  })

  provider.on('grant.error', (ctx, err) => {
    identityProviderBackendLogger.stream(
      `Authorization failed: ${err.message}`,
      2002002
    )
  })

  provider.on('backchannel.error', (ctx, err) => {
    identityProviderBackendLogger.error(
      `backchannel.error err: ${err.message}`,
      4006010,
      JSON.stringify(ctx)
    )
  })

  // provider.on('jwks.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('server_error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('userinfo.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('discovery.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('revocation.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('end_session.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('introspection.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('registration_read.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('registration_create.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('registration_delete.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('registration_update.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })

  // provider.on('pushed_authorization_request.error', (ctx, err) => {
  //   console.log('error ctx', ctx)
  //   console.log('error err', err)
  // })
}
