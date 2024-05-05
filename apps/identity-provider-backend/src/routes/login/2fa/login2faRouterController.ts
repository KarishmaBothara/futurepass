import express, { Request, Response, Router } from 'express'

import { either as E } from 'fp-ts'
import * as t from 'io-ts'
import Provider from 'oidc-provider'

import { getClientIp } from 'request-ip'
import * as CO from '../../../common'
import { identityProviderBackendLogger } from '../../../logger'
import * as M from '../../../middleware'
import { OIDCRoutesConfig } from '../../../oidc'
import { config as C } from '../../../serverConfig'
import {
  SmsOtpService,
  SmsOtpServiceErrorType,
} from '../../../services/otp/SmsOtpService'

import { RouterController } from '../../routerController'
import Login2faRouterService from './login2faRouterService'

const OtpSmsCallbackRequest = t.type({
  phoneNumber: t.string,
})

const OtpSmsVerifyCallbackRequest = t.type({
  phoneNumber: t.string,
  otp: t.string,
  eoa: t.string,
})

const smsOtpService: SmsOtpService | null = C.smsOtpService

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

    if (smsOtpService != null && otpSmsCallbackRequest?.phoneNumber != null) {
      try {
        const sendOtpResponse = await smsOtpService.sendOtp(
          otpSmsCallbackRequest.phoneNumber,
          C.isDevelopment ? C.LOCALHOST_IP : getClientIp(req)
        )
        console.log('🚀 ~ otpSmsCallback ~ sendOtpResponse:', sendOtpResponse)

        // TODO: instead of sending timestampOfNextRetry as body we could use the HTTP headers
        return res.status(200).json(sendOtpResponse)
      } catch (e: unknown) {
        const error = SmsOtpServiceErrorType.decode(e)
        if (E.isRight(error)) {
          switch (error.right.code) {
            case 400:
              return res.status(400).json({
                error: error.right.message,
              })
            // TODO: these error codes and returns types are inconsistent throughout our services - fix it!
            case 60203:
              // https://www.twilio.com/docs/errors/60203 - Max send attempts reached
              return res.status(429).json({
                code: 4004103,
                error:
                  'Verification attempts maximum exceeded. Please wait 10 minutes before trying again. ',
              })
          }
        }

        identityProviderBackendLogger.error(
          `Failed to send otp with twilio, ${JSON.stringify(e)}`,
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

      if (smsOtpService != null && otpSmsVerifyCallbackRequest != null) {
        const verifySmsOtpSid = await smsOtpService.verifyOtp(
          otpSmsVerifyCallbackRequest.phoneNumber,
          otpSmsVerifyCallbackRequest.otp,
          {
            eoa: otpSmsVerifyCallbackRequest.eoa,
          }
        )
        if (verifySmsOtpSid != null) {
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
        } else {
          // The code is invalid
          return res.status(401).json({})
        }
      }

      res.status(500).json({})
    } catch (e: unknown) {
      const error = t.type({ code: t.number }).decode(e)
      if (E.isRight(error)) {
        if (error.right.code === 60202) {
          // https://www.twilio.com/docs/errors/60202 - Max check attempts reached
          return res.status(429).json({
            code: 4004104,
            error:
              'Verification attempts maximum exceeded. Please wait 10 minutes before trying again. ',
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
