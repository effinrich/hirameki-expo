import { describe, expect, test } from "bun:test"
import { type JWTVerifyGetKey, SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from "jose"

import {
  ClerkSessionInvalidError,
  ClerkSigningKeyUnavailableError,
  verifyClerkSessionToken,
} from "./clerk-session"

const ISSUER = "https://clerk.example"

async function testKeys() {
  const { publicKey, privateKey } = await generateKeyPair("RS256", { extractable: true })
  const jwk = await exportJWK(publicKey)
  jwk.kid = "clerk-key"
  jwk.alg = "RS256"
  jwk.use = "sig"
  return {
    privateKey,
    jwks: createLocalJWKSet({ keys: [jwk] }),
  }
}

async function signClerkToken(
  privateKey: CryptoKey,
  claims: { sub?: string; azp?: string; exp?: string } = {},
) {
  const jwt = new SignJWT(claims.azp ? { azp: claims.azp } : {})
    .setProtectedHeader({ alg: "RS256", kid: "clerk-key" })
    .setIssuer(ISSUER)
    .setExpirationTime(claims.exp ?? "1h")
    .setIssuedAt()
  if (claims.sub !== undefined) jwt.setSubject(claims.sub)
  return jwt.sign(privateKey)
}

function rejection(promise: Promise<unknown>) {
  return promise.then(
    () => null,
    (error: unknown) => error,
  )
}

describe("verifyClerkSessionToken", () => {
  test("returns the Clerk user id for a valid session JWT", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc" })
    expect(await verifyClerkSessionToken(token, { jwks, issuer: ISSUER })).toBe("user_abc")
  })

  test("rejects an expired Clerk JWT", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc", exp: "0s" })
    const error = await rejection(
      verifyClerkSessionToken(token, {
        jwks,
        issuer: ISSUER,
        currentDate: new Date(Date.now() + 1000),
      }),
    )
    expect(error).toBeInstanceOf(ClerkSessionInvalidError)
  })

  test("distinguishes a signing-key fetch failure from an invalid token", async () => {
    const { privateKey } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc" })
    const unavailableJwks = (async () => {
      throw Object.assign(new Error("key service unavailable"), { code: "ERR_JWKS_FETCH" })
    }) as JWTVerifyGetKey
    const error = await rejection(
      verifyClerkSessionToken(token, { jwks: unavailableJwks, issuer: ISSUER }),
    )
    expect(error).toBeInstanceOf(ClerkSigningKeyUnavailableError)
  })

  test("rejects a token that is not a JWT", async () => {
    const { jwks } = await testKeys()
    const error = await rejection(verifyClerkSessionToken("not-a-jwt", { jwks, issuer: ISSUER }))
    expect(error).toBeInstanceOf(ClerkSessionInvalidError)
  })

  test("rejects a token with the wrong issuer", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc" })
    const error = await rejection(
      verifyClerkSessionToken(token, { jwks, issuer: "https://other.example" }),
    )
    expect(error).toBeInstanceOf(ClerkSessionInvalidError)
  })

  test("rejects a token whose azp is not in CLERK_AUTHORIZED_PARTIES", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc", azp: "https://evil.example" })
    const error = await rejection(
      verifyClerkSessionToken(token, {
        jwks,
        issuer: ISSUER,
        authorizedParties: ["https://app.gethira.app"],
      }),
    )
    expect(error).toBeInstanceOf(ClerkSessionInvalidError)
  })
})
