import { keyframes } from './stitches.config'

export * from './stitches.config'
export * from './globals'

export const fadeInUp = keyframes({
  '0%': { transform: 'translateY(50px)', opacity: 0 },
  '100%': { transform: 'translateY(0)', opacity: 1 },
})
