import { MailService } from '@sendgrid/mail'
import * as t from 'io-ts'
import LaunchdarklyService from '../launchDarkly/LaunchDarkly'

export interface Mailer {
  sendEmail(email: string, otp: string, clientId: string): Promise<void>
}

export function createMailer(config: {
  apiKey: string
  from: string
  defaultTemplateId: string
}): Mailer {
  return {
    async sendEmail(email: string, otp: string, clientId: string) {
      const mailer = new MailService()
      mailer.setApiKey(config.apiKey)

      const templateId = await getTemplateId(clientId, config.defaultTemplateId)
      await mailer.send({
        to: email,
        from: config.from,
        templateId,
        dynamicTemplateData: {
          otp,
        },
      })
    },
  }
}

async function getTemplateId(clientId: string, defaultTemplateId: string) {
  const launchdarklyService = await LaunchdarklyService.getInstance()
  if (!launchdarklyService) {
    return defaultTemplateId
  }

  const clientIdMap = await launchdarklyService.variation(
    'custom-otp-email-templates',
    t.record(t.string, t.string)
  )

  if (!clientIdMap) {
    return defaultTemplateId
  }
  const customTemplateId = clientIdMap[clientId]
  if (!customTemplateId) {
    return defaultTemplateId
  }

  return customTemplateId
}
