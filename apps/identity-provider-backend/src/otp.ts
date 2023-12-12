import { Email, OTP, IOTPStorage } from '../src/services/otp/IOtpStorage'

export async function generateOTP(email: Email, storage: IOTPStorage) {
  const otp = Math.floor(Math.random() * 1000000)
    .toString()
    .padStart(6, '0')
  await storage.setOTP(email, otp)
  return otp
}

type VerifyOTP =
  | 'code valid'
  | 'Incorrect code entered'
  | 'Password is no longer valid'

export async function verifyOTP(
  email: Email,
  otp: OTP,
  storage: IOTPStorage,
): Promise<VerifyOTP> {
  if (otp.length !== 6) return 'Incorrect code entered'
  const savedOTP = await storage.getOTP(email)
  if (savedOTP == null) return 'Password is no longer valid'
  if (savedOTP === otp) {
    await storage.removeOTP(email)
    return 'code valid'
  }
  return 'Incorrect code entered'
}
