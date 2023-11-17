import { MailService } from '@sendgrid/mail'
import { Email, OTP } from '../otp/IOtpStorage'

export interface Mailer {
  sendEmail(email: Email, otp: OTP): Promise<void>
}

export function createMailer(config: {
  apiKey: string
  from: string
  templateId: string
}): Mailer {
  return {
    async sendEmail(email: Email, otp: OTP) {
      const mailer = new MailService()
      mailer.setApiKey(config.apiKey)
      await mailer.send({
        to: email,
        from: config.from,
        templateId: config.templateId,
        dynamicTemplateData: {
          otp,
        },
      })
    },
  }
}
