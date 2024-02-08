import express, { Router, Request, Response } from 'express'
import * as t from 'io-ts'
import Provider from 'oidc-provider'
import * as CO from '../../../common'
import { identityProviderBackendLogger } from '../../../logger'
import * as M from '../../../middleware'
import { OIDCRoutesConfig } from '../../../oidc'
import { config as C } from '../../../serverConfig'
import { EmailOtpService } from '../../../services/otp/EmailOtpService'

import { RouterController } from '../../routerController'
import LoginEmailRouterService from './loginEmailRouterService'

const emailOtpService: EmailOtpService = C.emailOtpService
const RETRY_LIMIT = 5;
const RETRY_EXPIRY_TIME = 86400; // 24hrs

export default class LoginEmailRouterController extends RouterController {
  private readonly loginEmailRouter: Router = express.Router()
  private provider: Provider
  private config: OIDCRoutesConfig

  constructor(provider: Provider, config: OIDCRoutesConfig) {
    super()
    this.provider = provider
    this.config = config
  }

  private async otpCallback(req: Request, res: Response) {
    try {
      const otpCallbackRequest = CO.hush(OtpCallbackRequest.decode(req.body))

      if (otpCallbackRequest != null) {
        const sendOtpResponse = await emailOtpService.sendOtp(
          otpCallbackRequest.email
        )

        if (sendOtpResponse.otp == null) {
          return res.status(200).json({
            isOtpGenerated: false,
            retryRemainingTime: sendOtpResponse.retryRemainingTime,
          })
        }

        await this.config.mailer.sendEmail(
          otpCallbackRequest.email,
          sendOtpResponse.otp
        )

        return res.status(200).json({
          isOtpGenerated: true,
          retryRemainingTime: sendOtpResponse.retryRemainingTime,
        })
      }

      return res.status(500).redirect('/error')
    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `Failed to login with Email, failed to generate otp ${JSON.stringify(
          e
        )}`,
        2003240,
        {
          methodName: `${this.otpCallback.name}`,
        }
      )
      return res.status(500).redirect('/error')
    }
  }

  private async verifyCallback(req: Request, res: Response) {
    try {
      identityProviderBackendLogger.info(`otp verification attempt`, req.body)

      const loginEmailRouterService = new LoginEmailRouterService(
        this.provider,
        this.config,
        )
        
        const verifyCallbackRequest = CO.hush(
          VerifyCallbackRequest.decode(req.body),
          )

        if (!verifyCallbackRequest) {
          return res.status(401).json({ error: 'invalid request' })
        }
        const retryCountKey = `OTP:${verifyCallbackRequest.email}:retryCount`
        
        const retryCount = await emailOtpService.getRetryCount(retryCountKey)
        // count starts with 0
        if (retryCount + 1 >= RETRY_LIMIT) {
          identityProviderBackendLogger.info(`Retry limit exceeded, user - ${verifyCallbackRequest.email} `)

          await emailOtpService.removeOtp(verifyCallbackRequest.email)
          return res.status(401).json({ error: 'Retry limit exceeded. Please try again in 24 hours' })
        }

        const verifyOTPResult = await emailOtpService.verifyOtp(
          verifyCallbackRequest.email,
          verifyCallbackRequest.otp
        )
        
        if (verifyOTPResult == 'Incorrect one-time password entered') {
          await emailOtpService.incrementRetryCount(retryCountKey)
          await emailOtpService.setExpire(retryCountKey, RETRY_EXPIRY_TIME)
        }

        if (verifyOTPResult !== 'code valid') {
          return res.status(401).json({ error: verifyOTPResult })
        }


        const redirectTo = await loginEmailRouterService.checkUserAndRedirect(
          {
            type: 'email',
            email: verifyCallbackRequest.email,
          },
          req,
          res,
        )

        if (!redirectTo.startsWith('/')) {
          // if loginRedirectUri starts with '/', it means login failed because a successful login must redirect user back to the experience
          identityProviderBackendLogger.stream(
            `Successfully Email login ${redirectTo}`,
            2003001,
          )
        }

        return res.status(200).json({
          redirectTo,
        })

    } catch (e: unknown) {
      identityProviderBackendLogger.error(
        `Failed to login with Email, failed to verify otp ${JSON.stringify(e)}`,
        2003241,
        {
          methodName: `${this.verifyCallback.name}`,
        }
      )
      return res.status(500).redirect('/error')
    }
  }

  public override getRouter() {
    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginEmailRouter.all('/otp/verify', M.originVerifier)

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginEmailRouter.post('/otp', this.otpCallback.bind(this))

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.loginEmailRouter.post('/otp/verify', this.verifyCallback.bind(this))

    return this.loginEmailRouter
  }
}

const OtpCallbackRequest = t.type({
  email: t.string,
})

const VerifyCallbackRequest = t.type({
  email: t.string,
  otp: t.string,
})
