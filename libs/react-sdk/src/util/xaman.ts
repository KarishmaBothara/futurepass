import { PublicKey, hush } from '@futureverse/experience-sdk'
import * as ethers from 'ethers'
import { deriveAddress } from 'ripple-keypairs'

export const deriveAddressFromPublicKey = (
  publicKey: string,
  targetAddressType: 'xrpl' | 'ethereum'
): string => {
  const validPublicKey = hush(PublicKey.decode(publicKey))

  if (validPublicKey == null) {
    throw new Error('Invalid public key format.')
  }

  if (targetAddressType === 'xrpl') {
    // we know that form the codec the validPublicKey could start with '0x' or 'ed'
    if (validPublicKey.startsWith('0x')) {
      // ripple-keypairs expect an hex string without starting '0x'
      return deriveAddress(validPublicKey.substring(2))
    } else {
      return deriveAddress(validPublicKey)
    }
  } else {
    return ethers.utils.computeAddress(validPublicKey)
  }
}
