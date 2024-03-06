import * as t from 'io-ts'
import { IOTPStorage } from './IOtpStorage'

export interface IOtp {
  _otpStorage: IOTPStorage
  sendOtp(
    sendOtpTo: string,
    clientIp: string | null
  ): Promise<SendOtpResponse | GenerateOtpResponse>
  verifyOtp(
    sendOtpTo: string,
    otp: string,
    options?: unknown
  ): Promise<string | null | VerifyOtpResponse>
  isOtpVerified(options?: unknown): Promise<boolean>
}

export const SendOtpResponse = t.type(
  {
    isOtpGenerated: t.boolean,
    retryRemainingTime: t.number,
  },
  'SendOtpResponse'
)
export type SendOtpResponse = t.TypeOf<typeof SendOtpResponse>

export const GenerateOtpResponse = t.type(
  {
    otp: t.union([t.string, t.null]),
    retryRemainingTime: t.number,
  },
  'GenerateOtpResponse'
)
export type GenerateOtpResponse = t.TypeOf<typeof GenerateOtpResponse>

export const VerifyOtpResponse = t.type(
  {
    isVerified: t.boolean,
    message: t.string,
  },
  'VerifyOtpResponse'
)
export type VerifyOtpResponse = t.TypeOf<typeof VerifyOtpResponse>
