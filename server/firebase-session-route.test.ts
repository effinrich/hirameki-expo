import { describe, expect, test } from "bun:test"
import { SignJWT, createLocalJWKSet, exportJWK, exportPKCS8, generateKeyPair, jwtVerify } from "jose"

import { POST, handleFirebaseSession } from "../app/api/firebase-session+api"

import {
  ClerkSessionInvalidError,
  ClerkSigningKeyUnavailableError,
  verifyClerkSessionToken,
} from "./clerk-session"
import { signFirebaseCustomToken } from "./firebase-custom-token"
import { mintFirebaseCustomToken } from "./mint-firebase-session"

const ISSUER = "https://clerk.example"
const CLIENT_EMAIL = "sa@auth-synth-503906.iam.gserviceaccount.com"

async function clerkKeys() {
  const { publicKey, privateKey } = await generateKeyPair("RS256", { extractable: true })
  const jwk = await exportJWK(publicKey)
  jwk.kid = "clerk-key"
  jwk.alg = "RS256"
  jwk.use = "sig"
  return { privateKey, publicKey, jwks: createLocalJWKSet({ keys: [jwk] }) }
}

describe("POST /api/firebase-session", () => {
  test("returns 401 when the Clerk bearer token is missing", async () => {
    const response = await POST(
      new Request("https://untangle.example/api/firebase-session", { method: "POST" }),
    )
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: "Sign in to use AI" })
  })

  test("mints a Firebase custom token whose uid is the Clerk subject", async () => {
    const { privateKey, jwks } = await clerkKeys()
    const clerkToken = await new SignJWT({})
      .setProtectedHeader({ alg: "RS256", kid: "clerk-key" })
      .setIssuer(ISSUER)
      .setSubject("user_abc")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(privateKey)
    const sa = await generateKeyPair("RS256", { extractable: true })
    const pem = await exportPKCS8(sa.privateKey)

    const customToken = await mintFirebaseCustomToken(clerkToken, {
      verifyClerk: (token) => verifyClerkSessionToken(token, { jwks, issuer: ISSUER }),
      signCustomToken: (uid) =>
        signFirebaseCustomToken({
          uid,
          clientEmail: CLIENT_EMAIL,
          privateKeyPem: pem,
        }),
    })

    const { payload } = await jwtVerify(customToken, sa.publicKey, {
      issuer: CLIENT_EMAIL,
      audience:
        "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
    })
    expect(payload.uid).toBe("user_abc")
  })

  test("returns 401 when the Clerk token is invalid, expired, or from the wrong issuer", async () => {
    const invalid = await handleFirebaseSession(
      new Request("https://untangle.example/api/firebase-session", {
        method: "POST",
        headers: { Authorization: "Bearer not-a-jwt" },
      }),
      async () => {
        throw new ClerkSessionInvalidError()
      },
    )
    expect(invalid.status).toBe(401)

    const { privateKey, jwks } = await clerkKeys()
    const expired = await new SignJWT({})
      .setProtectedHeader({ alg: "RS256", kid: "clerk-key" })
      .setIssuer(ISSUER)
      .setSubject("user_abc")
      .setIssuedAt()
      .setExpirationTime("0s")
      .sign(privateKey)
    await expect(
      mintFirebaseCustomToken(expired, {
        verifyClerk: (token) =>
          verifyClerkSessionToken(token, {
            jwks,
            issuer: ISSUER,
            currentDate: new Date(Date.now() + 1000),
          }),
      }),
    ).rejects.toBeInstanceOf(ClerkSessionInvalidError)

    const valid = await new SignJWT({})
      .setProtectedHeader({ alg: "RS256", kid: "clerk-key" })
      .setIssuer(ISSUER)
      .setSubject("user_abc")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(privateKey)
    await expect(
      mintFirebaseCustomToken(valid, {
        verifyClerk: (token) =>
          verifyClerkSessionToken(token, { jwks, issuer: "https://other.example" }),
      }),
    ).rejects.toBeInstanceOf(ClerkSessionInvalidError)
  })

  test("rejects a token whose azp is not allowed", async () => {
    const { privateKey, jwks } = await clerkKeys()
    const token = await new SignJWT({ azp: "https://evil.example" })
      .setProtectedHeader({ alg: "RS256", kid: "clerk-key" })
      .setIssuer(ISSUER)
      .setSubject("user_abc")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(privateKey)
    await expect(
      mintFirebaseCustomToken(token, {
        verifyClerk: (session) =>
          verifyClerkSessionToken(session, {
            jwks,
            issuer: ISSUER,
            authorizedParties: ["https://app.gethira.app"],
          }),
      }),
    ).rejects.toBeInstanceOf(ClerkSessionInvalidError)
  })

  test("returns 503 when Clerk signing keys are unavailable", async () => {
    const response = await handleFirebaseSession(
      new Request("https://untangle.example/api/firebase-session", {
        method: "POST",
        headers: { Authorization: "Bearer clerk.jwt" },
      }),
      async () => {
        throw new ClerkSigningKeyUnavailableError()
      },
    )
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({
      error: "Authentication service is temporarily unavailable. Please try again.",
    })
  })
})
