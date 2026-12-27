import {
  AI_RATE_LIMIT_MAX,
  AI_RATE_LIMIT_WINDOW_MS,
  BODY_TOO_LARGE,
  RATE_LIMITED,
  SIGN_IN_TO_USE_AI,
} from "./consts"
import { ClerkSigningKeyUnavailableError, verifyClerkSessionToken } from "./clerk-session"
import { type RateLimiter, createRateLimiter } from "./rate-limit"

export type GuardedAiRequest = { ok: true; uid: string; bodyText: string }

export type GuardedAiFailure = { ok: false; response: Response }

export type AiGuardResult = GuardedAiRequest | GuardedAiFailure

export interface AiGuardDeps {
  verifyToken?: (token: string) => Promise<string>
  rateLimiter?: RateLimiter
}

const defaultLimiter = createRateLimiter(AI_RATE_LIMIT_MAX, AI_RATE_LIMIT_WINDOW_MS)
let configuredLimiter: RateLimiter | undefined

export function configureAiGuard(deps: AiGuardDeps = {}): void {
  configuredLimiter = deps.rateLimiter
}

export function getAiRateLimiter(): RateLimiter {
  return configuredLimiter ?? defaultLimiter
}

function jsonError(error: string, status: number): Response {
  return Response.json({ error }, { status })
}

function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization")
  if (!header) return null
  const match = /^Bearer\s+(\S+)/i.exec(header)
  return match?.[1] ?? null
}

async function readCappedBody(request: Request, maxBodyBytes: number): Promise<string | Response> {
  const reader = request.body?.getReader()
  if (!reader) return ""

  let buffer = new Uint8Array(Math.min(1024, maxBodyBytes))
  let byteLength = 0

  const readChunk = async (): Promise<string | Response> => {
    const { done, value } = await reader.read()
    if (done) return new TextDecoder().decode(buffer.subarray(0, byteLength))
    const nextLength = byteLength + value.byteLength
    if (nextLength > maxBodyBytes) {
      try {
        await reader.cancel()
      } catch {}
      return jsonError(BODY_TOO_LARGE, 413)
    }
    if (nextLength > buffer.byteLength) {
      const nextBuffer = new Uint8Array(
        Math.min(maxBodyBytes, Math.max(buffer.byteLength * 2, nextLength)),
      )
      nextBuffer.set(buffer.subarray(0, byteLength))
      buffer = nextBuffer
    }
    buffer.set(value, byteLength)
    byteLength = nextLength
    return readChunk()
  }

  try {
    return await readChunk()
  } finally {
    reader.releaseLock()
  }
}

export async function guardAiRequest(
  request: Request,
  maxBodyBytes: number,
  deps: AiGuardDeps = {},
): Promise<AiGuardResult> {
  const declared = request.headers.get("content-length")
  if (declared !== null && Number(declared) > maxBodyBytes) {
    return { ok: false, response: jsonError(BODY_TOO_LARGE, 413) }
  }

  const token = bearerToken(request)
  if (!token) {
    return { ok: false, response: jsonError(SIGN_IN_TO_USE_AI, 401) }
  }

  const verify = deps.verifyToken ?? verifyClerkSessionToken
  let uid: string
  try {
    uid = await verify(token)
  } catch (error) {
    if (error instanceof ClerkSigningKeyUnavailableError) {
      return {
        ok: false,
        response: jsonError(
          "Authentication service is temporarily unavailable. Please try again.",
          503,
        ),
      }
    }
    return { ok: false, response: jsonError(SIGN_IN_TO_USE_AI, 401) }
  }

  const limiter = deps.rateLimiter ?? configuredLimiter ?? defaultLimiter
  if (!(await limiter.allow(uid))) {
    return { ok: false, response: jsonError(RATE_LIMITED, 429) }
  }

  const body = await readCappedBody(request, maxBodyBytes)
  if (body instanceof Response) {
    return { ok: false, response: body }
  }

  return { ok: true, uid, bodyText: body }
}

export function parseJsonBody(bodyText: string): unknown {
  if (!bodyText.trim()) return {}
  try {
    return JSON.parse(bodyText)
  } catch {
    return {}
  }
}
