import { MailService } from '@sendgrid/mail'

export interface Mailer {
  sendEmail(email: string, otp: string): Promise<void>
}

export function createMailer(config: {
  apiKey: string
  from: string
  templateId: string
}): Mailer {
  return {
    async sendEmail(email: string, otp: string) {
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
