import {
  AI_RATE_LIMIT_MAX,
  AI_RATE_LIMIT_WINDOW_MS,
  BODY_TOO_LARGE,
  RATE_LIMITED,
  SIGN_IN_TO_USE_AI,
} from "./consts"
import { verifyFirebaseIdToken } from "./firebase-id-token"
import { createRateLimiter, type RateLimiter } from "./rate-limit"

export type GuardedAiRequest = { ok: true; uid: string; bodyText: string }

export type GuardedAiFailure = { ok: false; response: Response }

export type AiGuardResult = GuardedAiRequest | GuardedAiFailure

export interface AiGuardDeps {
  verifyToken?: (token: string) => Promise<string>
  rateLimiter?: RateLimiter
}

const defaultLimiter = createRateLimiter(AI_RATE_LIMIT_MAX, AI_RATE_LIMIT_WINDOW_MS)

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
  const declared = request.headers.get("content-length")
  if (declared !== null && Number(declared) > maxBodyBytes) {
    return jsonError(BODY_TOO_LARGE, 413)
  }

  const buffer = await request.arrayBuffer()
  if (buffer.byteLength > maxBodyBytes) {
    return jsonError(BODY_TOO_LARGE, 413)
  }
  return new TextDecoder().decode(buffer)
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

  const verify = deps.verifyToken ?? verifyFirebaseIdToken
  let uid: string
  try {
    uid = await verify(token)
  } catch {
    return { ok: false, response: jsonError(SIGN_IN_TO_USE_AI, 401) }
  }

  const limiter = deps.rateLimiter ?? defaultLimiter
  if (!limiter.allow(uid)) {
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
