import { NextFunction, Request, Response } from 'express';
import * as jwt from 'jsonwebtoken';
import * as pemJwk from 'pem-jwk';

import * as CO from '../common';
import { config as C } from '../serverConfig';
import * as T from '../types';

export function verifyAuthToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).send({ error: 'No auth token provided' });
  }

  const token = authHeader.split(' ')[1];

  if (token) {
    // Extract the public key from the keystore
    const publicKeyJwk = C.KEYSTORE.keys[0];
    const publicKeyPem = pemJwk.jwk2pem(publicKeyJwk);

    try {
      // Verify JWT signature using the public key
      const decodedToken = jwt.verify(token, publicKeyPem, {
        algorithms: ['RS256'],
        ignoreExpiration: true,
      });

      // If the signature is valid, the decodedToken will contain the decoded payload
      const decoded = CO.hush(T.JwtPayload.decode(decodedToken));

      if (
        decoded != null &&
        (decoded.iss === 'https://login.futureverse.app' ||
          decoded.iss === 'https://login.futureverse.cloud' ||
          decoded.iss === 'https://login.futureverse.dev' ||
          decoded.iss === 'https://login.futureverse.kiwi')
      ) {
        // todo: put it into the req header instead of body ?
        // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- we need to add verifiedEoa to the request body
        req.body.verifiedEoa = decoded.eoa;
        next();
        return;
      }
    } catch (error) {
      return res.status(401).send({ error: 'invalid auth token provided' });
    }
  }

  return res.status(401).send({ error: 'invalid auth token provided' });
}
