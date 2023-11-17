/* eslint-disable @typescript-eslint/no-unsafe-argument -- unit test */
/* eslint-disable @typescript-eslint/restrict-template-expressions -- unit test */
/* eslint-disable @typescript-eslint/no-unsafe-return -- unit test */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- unit test */
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- unit test */
/* eslint-disable @typescript-eslint/no-unsafe-call -- unit test */

import * as t from 'io-ts'
import jwt from 'jsonwebtoken'
import * as CO from '../common'

// required fields
const authBaseUrl = 'https://login.futureverse.cloud/auth'
const tokenBaseUrl = 'https://login.futureverse.cloud/token'

const clientId = 'dashboard'
const redirectUri = 'https://identity-dashboard.futureverse.cloud/login'
const responseType = 'code'
const scope = 'openid'
const state = '4ef3e70a851d410894aebbba8bc1de79'

const code_verifier =
  '4e88206bd010496bba39bde1ddda7333ded87c8d29b740bca63a85e7520247b663f40e9a20824b4cb9e5078195d0c9c9'
const code_challenge = 'DdTbDyrqNR84iScJgFAHAXQzekoObgugwx4p_7PRcR0'
const code_challenge_method = 'S256'

// optional fields
const nonce = '86Etej8ERjVIpq7Ov'
const response_mode = 'query'
const prompt = 'login'

const eoa = '0xA5A5A6e97528a6BA1EE04f27582d37E9b612f6C3'
const login_hint = `eoa:nonce=hNraSZYmhj7t8h6Ft&address=${eoa}&issuedAt=2023-11-06T01%3A14%3A24.348Z&domain=identity-dashboard.futureverse.cloud&signature=0x4a19cbdff0b033f6ab34bc022cc4db6f3ed0a7f099f25d19f4af0ca29c74f6975ba15358f8e3af5ec88fa704781a2cbe6102c74aac38f2a390c722e7673773311c`

describe('Authorization Endpoint Tests', () => {
  it('should obtain tokens with valid authorization code', async () => {
    const result = await loginToIdentityProviderBackend()

    expect(result).not.toBeNull()
    expect(result?.serverReturnedCode).not.toBeNull()

    const authorizationCode = result?.serverReturnedCode

    if (authorizationCode) {
      // Perform the operation
      const tokens = await obtainTokens(authorizationCode)

      // Assert that all tokens are present in the response
      expect(tokens).toHaveProperty('id_token')
      expect(tokens).toHaveProperty('access_token')

      const idTokenPayload = CO.hush(
        JWTCodec.decode(jwt.decode(tokens.id_token))
      )

      expect(idTokenPayload).not.toBeNull()

      if (idTokenPayload) {
        expect(idTokenPayload.eoa).toBe(eoa)
        expect(idTokenPayload).toHaveProperty('nonce')
        expect(idTokenPayload.nonce).toBe(nonce)
      }
    }
  }, 50000)

  it('should throw an error with invalid authorization code', async () => {
    // Pass an invalid authorization code
    const authorizationCode = 'invalid-authorization-code'

    // Expect the obtainTokens function to throw an error
    await expect(obtainTokens(authorizationCode)).rejects.toThrow(
      'Token endpoint error:'
    )
  })
})

const loginToIdentityProviderBackend = async () => {
  const response = await fetch(
    `${authBaseUrl}?client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=${responseType}&scope=${scope}&nonce=${nonce}&state=${state}&response_mode=${response_mode}&prompt=${prompt}&login_hint=${encodeURIComponent(
      login_hint
    )}&code_challenge=${code_challenge}&code_challenge_method=${code_challenge_method}`,
    {
      redirect: 'manual', // prevent auto redirection to capture the response
    }
  )

  let cookieHeader = ''
  let setCookieHeader = response.headers.get('set-cookie')
  if (setCookieHeader) {
    cookieHeader = setCookieHeader
      .split(',')
      .map(cookie => cookie.split(';')[0])
      .join('; ')
  }

  const loginLocation = response.headers.get('location')
  // console.log('loginLocation: ', loginLocation)

  if (loginLocation) {
    const loginRedirectResponse = await fetch(
      `https://login.futureverse.cloud${loginLocation}`,
      {
        method: 'GET',
        headers: {
          Cookie: cookieHeader,
        },
        redirect: 'manual',
      }
    )

    cookieHeader = ''
    setCookieHeader = response.headers.get('set-cookie')
    if (setCookieHeader) {
      cookieHeader = setCookieHeader
        .split(',')
        .map(cookie => cookie.split(';')[0])
        .join('; ')
    }

    const authLocation = loginRedirectResponse.headers.get('location')
    // console.log('authLocation:', authLocation)

    if (authLocation) {
      const authRedirectResponse = await fetch(authLocation, {
        method: 'GET',
        headers: {
          Cookie: cookieHeader,
        },
        redirect: 'manual',
      })

      const clientLoginLocation = authRedirectResponse.headers.get('location')
      // console.log('clientLoginLocation: ', clientLoginLocation)

      if (clientLoginLocation) {
        const redirectUrl = new URL(clientLoginLocation)
        const serverReturnedCode = redirectUrl.searchParams.get('code')
        const serverReturnedState = redirectUrl.searchParams.get('state')

        return { serverReturnedCode, serverReturnedState }
      }
    }
  }

  return null
}

const obtainTokens = async (authorizationCode: string) => {
  const params = {
    grant_type: 'authorization_code',
    code: authorizationCode,
    redirect_uri: redirectUri,
    client_id: clientId,
    code_verifier,
  }

  const response = await fetch(tokenBaseUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(params),
  })

  if (!response.ok) {
    // Throw an error if the response from the token endpoint is not successful
    const errorDetail = await response.json()
    throw new Error(`Token endpoint error: ${errorDetail.error}`)
  }

  return await response.json()
}

const JWTCodec = t.type({
  sub: t.string,
  eoa: t.string,
  custodian: t.literal('self'), // use t.literal when the value is a constant
  chainId: t.number,
  auth_time: t.number,
  nonce: t.string,
  at_hash: t.string,
  aud: t.string,
  exp: t.number,
  iat: t.number,
  iss: t.string,
})
export {}

/* eslint-enable @typescript-eslint/no-unsafe-argument -- unit test */
/* eslint-enable @typescript-eslint/restrict-template-expressions -- unit test */
/* eslint-enable @typescript-eslint/no-unsafe-return -- unit test */
/* eslint-enable @typescript-eslint/no-unsafe-member-access -- unit test */
/* eslint-enable @typescript-eslint/no-unsafe-assignment -- unit test */
/* eslint-enable @typescript-eslint/no-unsafe-call -- unit test */
