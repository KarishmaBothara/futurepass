import * as t from 'io-ts'
import { IOTPStorage } from './IOtpStorage'

export interface IOtp {
  _otpStorage: IOTPStorage
  sendOtp(sendOtpTo: string): Promise<SendOtpResponse>
  verifyOtp(
    sendOtpTo: string,
    otp: string,
    options?: unknown,
  ): Promise<string | null>
  isOtpVerified(options?: unknown): Promise<boolean>
}

export const SendOtpResponse = t.type(
  {
    isOtpGenerated: t.boolean,
    retryRemainingTime: t.number,
  },
  'SendOtpResponse',
)
export type SendOtpResponse = t.TypeOf<typeof SendOtpResponse>
