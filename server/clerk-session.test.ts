import { describe, expect, test } from "bun:test"
import {
  type JWTVerifyGetKey,
  SignJWT,
  createLocalJWKSet,
  exportJWK,
  generateKeyPair,
  generateSecret,
} from "jose"

import {
  ClerkSessionInvalidError,
  ClerkSigningKeyUnavailableError,
  verifyClerkSessionToken,
} from "./clerk-session"
import { AuthMintMisconfiguredError } from "./secrets"

const ISSUER = "https://clerk.example"
const PARTY = "https://app.gethira.app"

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
  claims: { sub?: string; azp?: string | null; exp?: string; nbf?: number } = {},
) {
  const payload: Record<string, string> = {}
  if (claims.azp !== null) payload.azp = claims.azp ?? PARTY
  const jwt = new SignJWT(payload)
    .setProtectedHeader({ alg: "RS256", kid: "clerk-key" })
    .setIssuer(ISSUER)
    .setExpirationTime(claims.exp ?? "1h")
    .setIssuedAt()
  if (claims.sub !== undefined) jwt.setSubject(claims.sub)
  if (claims.nbf !== undefined) jwt.setNotBefore(claims.nbf)
  return jwt.sign(privateKey)
}

function opts(
  jwks: JWTVerifyGetKey,
  extra: { issuer?: string; authorizedParties?: string[]; currentDate?: Date } = {},
) {
  return {
    jwks,
    issuer: extra.issuer ?? ISSUER,
    authorizedParties: extra.authorizedParties ?? [PARTY],
    currentDate: extra.currentDate,
  }
}

function rejection(promise: Promise<unknown>) {
  return promise.then(
    () => null,
    (error: unknown) => error,
  )
}

function encodeJwtPart(value: object) {
  return Buffer.from(JSON.stringify(value)).toString("base64url")
}

function unsignedNoneToken() {
  const now = Math.floor(Date.now() / 1000)
  return `${encodeJwtPart({ alg: "none", typ: "JWT" })}.${encodeJwtPart({
    sub: "user_abc",
    iss: ISSUER,
    azp: PARTY,
    iat: now,
    exp: now + 3600,
  })}.`
}

describe("verifyClerkSessionToken", () => {
  test("accepts a token whose azp is in CLERK_AUTHORIZED_PARTIES", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc" })
    expect(await verifyClerkSessionToken(token, opts(jwks))).toBe("user_abc")
  })

  test("accepts a token with no azp", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc", azp: null })
    expect(await verifyClerkSessionToken(token, opts(jwks))).toBe("user_abc")
  })

  test("rejects an expired Clerk JWT beyond clock tolerance", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc", exp: "0s" })
    const error = await rejection(
      verifyClerkSessionToken(
        token,
        opts(jwks, { currentDate: new Date(Date.now() + 10_000) }),
      ),
    )
    expect(error).toBeInstanceOf(ClerkSessionInvalidError)
  })

  test("rejects HS256 and none algorithms", async () => {
    const { jwks } = await testKeys()
    const secret = await generateSecret("HS256")
    const hs256 = await new SignJWT({ azp: PARTY })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuer(ISSUER)
      .setSubject("user_abc")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(secret)
    expect(await rejection(verifyClerkSessionToken(hs256, opts(jwks)))).toBeInstanceOf(
      ClerkSessionInvalidError,
    )
    expect(await rejection(verifyClerkSessionToken(unsignedNoneToken(), opts(jwks)))).toBeInstanceOf(
      ClerkSessionInvalidError,
    )
  })

  test("rejects a token with no sub or a future nbf", async () => {
    const { privateKey, jwks } = await testKeys()
    const noSub = await signClerkToken(privateKey, {})
    const futureNbf = await signClerkToken(privateKey, {
      sub: "user_abc",
      nbf: Math.floor(Date.now() / 1000) + 30,
    })
    expect(await rejection(verifyClerkSessionToken(noSub, opts(jwks)))).toBeInstanceOf(
      ClerkSessionInvalidError,
    )
    expect(await rejection(verifyClerkSessionToken(futureNbf, opts(jwks)))).toBeInstanceOf(
      ClerkSessionInvalidError,
    )
  })

  test("distinguishes a signing-key fetch failure from an invalid token", async () => {
    const { privateKey } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc" })
    const unavailableJwks = (async () => {
      throw Object.assign(new Error("key service unavailable"), { code: "ERR_JWKS_FETCH" })
    }) as JWTVerifyGetKey
    const error = await rejection(verifyClerkSessionToken(token, opts(unavailableJwks)))
    expect(error).toBeInstanceOf(ClerkSigningKeyUnavailableError)
  })

  test("rejects a token that is not a JWT", async () => {
    const { jwks } = await testKeys()
    expect(await rejection(verifyClerkSessionToken("not-a-jwt", opts(jwks)))).toBeInstanceOf(
      ClerkSessionInvalidError,
    )
  })

  test("rejects a token with the wrong issuer", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc" })
    const error = await rejection(
      verifyClerkSessionToken(token, opts(jwks, { issuer: "https://other.example" })),
    )
    expect(error).toBeInstanceOf(ClerkSessionInvalidError)
  })

  test("rejects a token whose azp is not in CLERK_AUTHORIZED_PARTIES", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc", azp: "https://evil.example" })
    const error = await rejection(verifyClerkSessionToken(token, opts(jwks)))
    expect(error).toBeInstanceOf(ClerkSessionInvalidError)
  })

  test("fails closed when issuer, JWKS, or authorized parties are missing", async () => {
    const { privateKey, jwks } = await testKeys()
    const token = await signClerkToken(privateKey, { sub: "user_abc" })
    expect(
      await rejection(verifyClerkSessionToken(token, { jwks, authorizedParties: [PARTY] })),
    ).toBeInstanceOf(AuthMintMisconfiguredError)
    expect(
      await rejection(
        verifyClerkSessionToken(token, { issuer: ISSUER, authorizedParties: [PARTY] }),
      ),
    ).toBeInstanceOf(AuthMintMisconfiguredError)
    expect(
      await rejection(
        verifyClerkSessionToken(token, opts(jwks, { authorizedParties: [] })),
      ),
    ).toBeInstanceOf(AuthMintMisconfiguredError)
  })
})
