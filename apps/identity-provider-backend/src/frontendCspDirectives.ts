import { config as C } from './serverConfig'

export const FRONTEND_CSP_DIRECTIVES = Object.freeze({
  defaultSrc: ["'self'", `${C.ORIGIN}`],
  scriptSrc: [
    "'self'",
    'https://*.hcaptcha.com',
    'https://accounts.google.com/gsi/client',
  ],
  styleSrc: [
    "'self'",
    "'unsafe-inline'",
    'https://*.hcaptcha.com',
    'https://accounts.google.com/gsi/style',
  ],
  imgSrc: [
    "'self'",
    'https://*.hcaptcha.com',
    'https://*.walletconnect.com/',
    'https://xumm.app',
  ],
  frameSrc: [
    "'self'",
    'https://*.hcaptcha.com',
    'https://accounts.google.com/gsi/',
    'https://verify.walletconnect.com/',
  ],
  fontSrc: ["'self'", 'https://fonts.gstatic.com'],
  connectSrc: [
    "'self'",
    'https://*.hcaptcha.com',
    'https://accounts.google.com/gsi/',
    'https://*.launchdarkly.com/',
    'https://*.walletconnect.com/',
    'wss://relay.walletconnect.com',
    'https://oauth2.xumm.app',
    'https://xumm.app',
    'wss://xumm.app',
  ],
})

export const formActionDirectiveDefaultSrcList = [
  "'self'",
  'https://accounts.google.com',
]
