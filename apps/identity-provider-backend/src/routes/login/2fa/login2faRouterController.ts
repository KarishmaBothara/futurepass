import express, { Router, Request, Response } from 'express'

import { either as E } from 'fp-ts'
import * as t from 'io-ts'
import Provider from 'oidc-provider'

import { TwilioSmsOtpService } from '../../../../src/services/otp/TwilioSmsOtpService'
import * as CO from '../../../common'
import { identityProviderBackendLogger } from '../../../logger'
import * as M from '../../../middleware'
import { OIDCRoutesConfig } from '../../../oidc'
import { config as C } from '../../../serverConfig'

import { RouterController } from '../../routerController'
import Login2faRouterService from './login2faRouterService'
import { getClientIp } from 'request-ip'

const twilioSmsOtpService: TwilioSmsOtpService | null = C.twilioService

export default class Login2faRouterController extends RouterController {
  private readonly login2faRouter: Router = express.Router()
  private provider: Provider
  private config: OIDCRoutesConfig

  constructor(provider: Provider, config: OIDCRoutesConfig) {
    super()
    this.provider = provider
    this.config = config
  }

  private async otpSmsCallback(req: Request, res: Response) {
    const otpSmsCallbackRequest = CO.hush(
      OtpSmsCallbackRequest.decode(req.body)
    )

    if (
      twilioSmsOtpService != null &&
      otpSmsCallbackRequest?.phoneNumber != null
    ) {
      try {
        const sendOtpResponse = await twilioSmsOtpService.sendOtp(
          otpSmsCallbackRequest.phoneNumber,
          C.isDevelopment ? C.LOCALHOST_IP : getClientIp(req)
        )
        return res.status(200).json(sendOtpResponse)
      } catch (e: unknown) {
        const error = t.type({ code: t.number }).decode(e)
        if (E.isRight(error)) {
          if (error.right.code === 60203) {
            //https://www.twilio.com/docs/errors/60203
            //Max send attempts reached
            return res.status(429).json({
              // TODO: we need to replace this code with our onw one instead of using the twilio code
              // our code here is 4004103
              code: 60203,
              error:
                'Verification attempts exceeded. Please wait 10 minutes before trying again. ',
            })
          }
        }

        identityProviderBackendLogger.error(
          `failed to send otp with twilio, ${JSON.stringify(e)}`,
          4004103,
          {
            methodName: `${this.otpSmsCallback.name}`,
          }
        )
      }
    }

    res.status(500).json({})
    return
  }

  private async otpSmsVerifyCallback(req: Request, res: Response) {
    try {
      const login2faRouterService = new Login2faRouterService(
        this.provider,
        this.config
      )

      const otpSmsVerifyCallbackRequest = CO.hush(
        OtpSmsVerifyCallbackRequest.decode(req.body)
      )

      if (twilioSmsOtpService != null && otpSmsVerifyCallbackRequest != null) {
        const verifySmsOTPSid = await twilioSmsOtpService.verifyOtp(
          otpSmsVerifyCallbackRequest.phoneNumber,
          otpSmsVerifyCallbackRequest.otp,
          {
            eoa: otpSmsVerifyCallbackRequest.eoa,
          }
        )
        if (verifySmsOTPSid != null) {
          return res.status(200).json({
            redirectTo: await login2faRouterService.checkUserAndRedirect(
              {
                type: 'eoa',
                eoa: otpSmsVerifyCallbackRequest.eoa,
              },
              req,
              res
            ),
          })
        }
      }

      return res.status(429).json({ error: 'invalid code' })
    } catch (e: unknown) {
      const error = t.type({ code: t.number }).decode(e)
      if (E.isRight(error)) {
        if (error.right.code === 60202) {
          //https://www.twilio.com/docs/errors/60202
          //Max check attempts reached
          return res.status(429).json({
            // TODO: we need to replace this code with our onw one instead of using the twilio code
            // our code here is 4004103
            code: 4004104,
            error:
              'Verification attempts exceeded. Please wait 10 minutes before trying again. ',
          })
        }
      }

      identityProviderBackendLogger.error(
        `failed to verify OTP with twilio, ${JSON.stringify(e)}`,
        4004104,
        {
          methodName: `${this.otpSmsCallback.name}`,
        }
      )
      identityProviderBackendLogger.stream(
        `failed to verify OTP with twilio, ${JSON.stringify(e)}`,
        4004104
      )
      res.status(500).json({})
      return
    }
  }

  public override getRouter() {
    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.login2faRouter.all('/otp/sms/verify', M.originVerifier)

    // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
    this.login2faRouter.post('/otp/sms', this.otpSmsCallback.bind(this))

    this.login2faRouter.post(
      '/otp/sms/verify',
      // eslint-disable-next-line @typescript-eslint/no-misused-promises -- expressjs 5 will support this
      this.otpSmsVerifyCallback.bind(this)
    )

    return this.login2faRouter
  }
}

const OtpSmsCallbackRequest = t.type({
  phoneNumber: t.string,
})

const OtpSmsVerifyCallbackRequest = t.type({
  phoneNumber: t.string,
  otp: t.string,
  eoa: t.string,
})
