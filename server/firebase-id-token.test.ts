import { describe, expect, test } from "bun:test"

import { type JWTVerifyGetKey, SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from "jose"

import { FirebaseSigningKeyUnavailableError, verifyFirebaseIdToken } from "./firebase-id-token"

const PROJECT = "test-project"

async function testKeys() {
  const { publicKey, privateKey } = await generateKeyPair("RS256", { extractable: true })
  const jwk = await exportJWK(publicKey)
  jwk.kid = "test-key"
  jwk.alg = "RS256"
  jwk.use = "sig"
  return {
    privateKey,
    jwks: createLocalJWKSet({ keys: [jwk] }),
  }
}

async function signToken(
  privateKey: CryptoKey,
  claims: { sub?: string; iss?: string; aud?: string; exp?: string } = {},
) {
  const jwt = new SignJWT({})
    .setProtectedHeader({ alg: "RS256", kid: "test-key" })
    .setIssuer(claims.iss ?? `https://securetoken.google.com/${PROJECT}`)
    .setAudience(claims.aud ?? PROJECT)
    .setExpirationTime(claims.exp ?? "1h")
    .setIssuedAt()
  if (claims.sub !== undefined) jwt.setSubject(claims.sub)
  return jwt.sign(privateKey)
}

function rejection(p: Promise<unknown>) {
  return p.then(
    () => null,
    (e: unknown) => e,
  )
}

describe("verifyFirebaseIdToken", () => {
  test("returns the uid for a valid token", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signToken(privateKey, { sub: "uid-42" })
    expect(await verifyFirebaseIdToken(token, { jwks, projectId: PROJECT })).toBe("uid-42")
  })

  test("rejects a token for another project", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signToken(privateKey, { sub: "uid-42", aud: "other-project" })
    const err = await rejection(verifyFirebaseIdToken(token, { jwks, projectId: PROJECT }))
    expect(err).toBeInstanceOf(Error)
  })

  test("rejects an expired token", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signToken(privateKey, { sub: "uid-42", exp: "0s" })
    const err = await rejection(
      verifyFirebaseIdToken(token, {
        jwks,
        projectId: PROJECT,
        currentDate: new Date(Date.now() + 1000),
      }),
    )
    expect(err).toBeInstanceOf(Error)
  })

  test("distinguishes a signing-key fetch failure from an invalid token", async () => {
    const { privateKey } = await testKeys()
    const token = await signToken(privateKey, { sub: "uid-42" })
    const unavailableJwks = (async () => {
      throw Object.assign(new Error("key service unavailable"), { code: "ERR_JWKS_FETCH" })
    }) as JWTVerifyGetKey

    const err = await rejection(
      verifyFirebaseIdToken(token, { jwks: unavailableJwks, projectId: PROJECT }),
    )
    expect(err).toBeInstanceOf(FirebaseSigningKeyUnavailableError)
  })
})
