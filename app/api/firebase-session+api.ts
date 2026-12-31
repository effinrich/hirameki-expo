import {
  ClerkSigningKeyUnavailableError,
  verifyClerkSessionToken,
} from "../../server/clerk-session"
import { SESSION_RATE_LIMITED, SIGN_IN_TO_SYNC } from "../../server/consts"
import { mintFirebaseCustomToken } from "../../server/mint-firebase-session"
import type { RateLimiter } from "../../server/rate-limit"
import { AuthMintMisconfiguredError, assertFirebaseMintConfigured } from "../../server/secrets"
import { getFirebaseSessionRateLimiter } from "../../server/session-rate-limit"
import { logError } from "../../src/shared/utils/logger"

function jsonError(error: string, status: number): Response {
  return Response.json({ error }, { status })
}

function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization")
  if (!header) return null
  const match = /^Bearer\s+(\S+)/i.exec(header)
  return match?.[1] ?? null
}

export interface FirebaseSessionDeps {
  mint?: (token: string) => Promise<string>
  verify?: (token: string) => Promise<string>
  rateLimiter?: RateLimiter
  assertReady?: () => void
}

export async function handleFirebaseSession(
  request: Request,
  deps: FirebaseSessionDeps = {},
): Promise<Response> {
  const token = bearerToken(request)
  if (!token) {
    return jsonError(SIGN_IN_TO_SYNC, 401)
  }

  const verify = deps.verify ?? verifyClerkSessionToken
  const limiter = deps.rateLimiter ?? getFirebaseSessionRateLimiter()

  try {
    deps.assertReady?.()
    const uid = await verify(token)
    if (!(await limiter.allow(uid))) {
      return jsonError(SESSION_RATE_LIMITED, 429)
    }
    const customToken = deps.mint
      ? await deps.mint(token)
      : await mintFirebaseCustomToken(token, { verifyClerk: async () => uid })
    return Response.json({ customToken })
  } catch (error) {
    if (
      error instanceof ClerkSigningKeyUnavailableError ||
      error instanceof AuthMintMisconfiguredError
    ) {
      logError("Session mint unavailable:", error.message)
      return jsonError("Authentication service is temporarily unavailable. Please try again.", 503)
    }
    return jsonError(SIGN_IN_TO_SYNC, 401)
  }
}

export async function POST(request: Request): Promise<Response> {
  return handleFirebaseSession(request, { assertReady: assertFirebaseMintConfigured })
}
