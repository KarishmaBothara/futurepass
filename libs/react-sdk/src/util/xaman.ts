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
    // we know that form the codec the validPublicKey must start with 0x
    // ripple-keypairs expect an hex string without starting '0x'
    return deriveAddress(validPublicKey.substring(2))
  } else {
    return ethers.utils.computeAddress(validPublicKey)
  }
}
