import { NextFunction, Request, Response } from 'express'
import * as njose from 'node-jose'

import * as CO from '../common'
import { config as C } from '../serverConfig'
import { RedirectionPayload } from '../types'

export async function originVerifier(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authHeader = req.headers.authorization

  if (!authHeader) {
    return res.status(401).send({ error: 'No auth token provided' })
  }

  const token = authHeader.split(' ')[1]

  if (token) {
    try {
      const keystore = await njose.JWK.asKeyStore(C.KEYSTORE)
      const verifiedToken = await njose.JWS.createVerify(keystore).verify(token)
      const verifiedPayload = CO.hush(
        RedirectionPayload.decode(JSON.parse(verifiedToken.payload.toString())),
      )

      if (verifiedPayload != null) {
        const savedAccount = await C.redisClient?.get(verifiedPayload.nonce)

        if (savedAccount === verifiedPayload.account) {
          next()
          return
        }
      }
    } catch (error) {
      return res.status(401).send({ error: 'invalid auth token provided' })
    }
  }

  return res.status(401).send({ error: 'invalid auth token provided' })
}
