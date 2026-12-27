import { describe, expect, test } from "bun:test"
import { SignJWT, createLocalJWKSet, exportJWK, exportPKCS8, generateKeyPair, jwtVerify } from "jose"

import { POST, handleFirebaseSession } from "../app/api/firebase-session+api"

import { configureAiGuard, guardAiRequest } from "./ai-guard"
import {
  ClerkSessionInvalidError,
  ClerkSigningKeyUnavailableError,
  verifyClerkSessionToken,
} from "./clerk-session"
import { RATE_LIMITED, SESSION_RATE_LIMITED, SIGN_IN_TO_SYNC } from "./consts"
import { signFirebaseCustomToken } from "./firebase-custom-token"
import { mintFirebaseCustomToken } from "./mint-firebase-session"
import { createRateLimiter } from "./rate-limit"
import { AuthMintMisconfiguredError } from "./secrets"
import { configureFirebaseSessionLimiter } from "./session-rate-limit"

const ISSUER = "https://clerk.example"
const PARTY = "https://app.gethira.app"
const CLIENT_EMAIL = "sa@auth-synth-503906.iam.gserviceaccount.com"

async function clerkKeys() {
  const { publicKey, privateKey } = await generateKeyPair("RS256", { extractable: true })
  const jwk = await exportJWK(publicKey)
  jwk.kid = "clerk-key"
  jwk.alg = "RS256"
  jwk.use = "sig"
  return { privateKey, publicKey, jwks: createLocalJWKSet({ keys: [jwk] }) }
}

function sessionRequest(token?: string) {
  return new Request("https://untangle.example/api/firebase-session", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })
}

describe("POST /api/firebase-session", () => {
  test("returns 401 when the Clerk bearer token is missing", async () => {
    const response = await POST(sessionRequest())
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: SIGN_IN_TO_SYNC })
  })

  test("mints a Firebase custom token whose uid is the Clerk subject", async () => {
    const { privateKey, jwks } = await clerkKeys()
    const clerkToken = await new SignJWT({ azp: PARTY })
      .setProtectedHeader({ alg: "RS256", kid: "clerk-key" })
      .setIssuer(ISSUER)
      .setSubject("user_abc")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(privateKey)
    const sa = await generateKeyPair("RS256", { extractable: true })
    const pem = await exportPKCS8(sa.privateKey)

    const customToken = await mintFirebaseCustomToken(clerkToken, {
      verifyClerk: (token) =>
        verifyClerkSessionToken(token, { jwks, issuer: ISSUER, authorizedParties: [PARTY] }),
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

  test("returns 401 when the Clerk token is invalid", async () => {
    const invalid = await handleFirebaseSession(sessionRequest("not-a-jwt"), {
      verify: async () => {
        throw new ClerkSessionInvalidError()
      },
    })
    expect(invalid.status).toBe(401)
    expect(await invalid.json()).toEqual({ error: SIGN_IN_TO_SYNC })
  })

  test("returns 503 when Clerk signing keys are unavailable", async () => {
    const response = await handleFirebaseSession(sessionRequest("clerk.jwt"), {
      verify: async () => {
        throw new ClerkSigningKeyUnavailableError()
      },
    })
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({
      error: "Authentication service is temporarily unavailable. Please try again.",
    })
  })

  test("returns 503 when JWKS or issuer config is missing", async () => {
    const response = await handleFirebaseSession(sessionRequest("clerk.jwt"), {
      verify: async () => {
        throw new AuthMintMisconfiguredError("CLERK_JWKS_URL or CLERK_ISSUER is not set")
      },
    })
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({
      error: "Authentication service is temporarily unavailable. Please try again.",
    })
  })

  test("rate-limits by verified uid", async () => {
    const limiter = createRateLimiter(1, 60_000)
    const first = await handleFirebaseSession(sessionRequest("clerk.jwt"), {
      verify: async () => "user_abc",
      mint: async () => "custom.jwt",
      rateLimiter: limiter,
    })
    expect(first.status).toBe(200)
    expect(await first.json()).toEqual({ customToken: "custom.jwt" })
    const second = await handleFirebaseSession(sessionRequest("clerk.jwt"), {
      verify: async () => "user_abc",
      mint: async () => "custom.jwt",
      rateLimiter: limiter,
    })
    expect(second.status).toBe(429)
    expect(await second.json()).toEqual({ error: SESSION_RATE_LIMITED })
  })

  test("does not spend AI quota when minting a session", async () => {
    const aiLimiter = createRateLimiter(1, 60_000)
    const sessionLimiter = createRateLimiter(2, 60_000)
    configureAiGuard({ rateLimiter: aiLimiter })
    configureFirebaseSessionLimiter(sessionLimiter)
    try {
      const aiOk = await guardAiRequest(
        new Request("http://localhost/api/untangle", {
          method: "POST",
          headers: { Authorization: "Bearer ok", "Content-Type": "application/json" },
          body: "{}",
        }),
        1024,
        { verifyToken: async () => "user_abc" },
      )
      expect(aiOk.ok).toBe(true)
      const aiBlocked = await guardAiRequest(
        new Request("http://localhost/api/untangle", {
          method: "POST",
          headers: { Authorization: "Bearer ok", "Content-Type": "application/json" },
          body: "{}",
        }),
        1024,
        { verifyToken: async () => "user_abc" },
      )
      expect(aiBlocked.ok).toBe(false)
      if (aiBlocked.ok) throw new Error("expected AI 429")
      expect(aiBlocked.response.status).toBe(429)
      expect(await aiBlocked.response.json()).toEqual({ error: RATE_LIMITED })

      const first = await handleFirebaseSession(sessionRequest("clerk.jwt"), {
        verify: async () => "user_abc",
        mint: async () => "custom.jwt",
      })
      expect(first.status).toBe(200)
      const second = await handleFirebaseSession(sessionRequest("clerk.jwt"), {
        verify: async () => "user_abc",
        mint: async () => "custom.jwt",
      })
      expect(second.status).toBe(200)
    } finally {
      configureAiGuard({})
      configureFirebaseSessionLimiter()
    }
  })
})
