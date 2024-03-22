import { deriveAddress } from 'ripple-keypairs'

export const isJwtFormat = (token: string): boolean => {
  // Regular expression to match JWT format
  const jwtRegex = /^[A-Za-z0-9-_]+?\.[A-Za-z0-9-_]+?\.?[A-Za-z0-9-_+/]*$/

  // Check if the token matches the JWT format
  return jwtRegex.test(token)
}

export const deriveRAddress = (publicKey: string): string => {
  return deriveAddress(
    publicKey.toLowerCase().startsWith('0x') ? publicKey.slice(2) : publicKey
  )
}
