import type { RateLimiter } from "../server/rate-limit"
import type { RateLimitNamespace } from "./types"

export interface DurableObjectStorageLike {
  get<T>(key: string): Promise<T | undefined>
  put(key: string, value: unknown): Promise<void>
}

export interface DurableObjectStateLike {
  storage: DurableObjectStorageLike
}

export function nextRateLimitWindow(
  hits: number[],
  now: number,
  maxHits: number,
  windowMs: number,
): { allowed: boolean; hits: number[] } {
  const recent = hits.filter((stamp) => now - stamp < windowMs)
  if (recent.length >= maxHits) {
    return { allowed: false, hits: recent }
  }
  return { allowed: true, hits: [...recent, now] }
}

export class RateLimitDurableObject {
  constructor(private readonly ctx: DurableObjectStateLike) {}

  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 })
    }
    const body = (await request.json().catch(() => ({}))) as {
      now?: number
      maxHits?: number
      windowMs?: number
    }
    const now = typeof body.now === "number" ? body.now : Date.now()
    const maxHits = typeof body.maxHits === "number" ? body.maxHits : 30
    const windowMs = typeof body.windowMs === "number" ? body.windowMs : 10 * 60 * 1000
    const stored = (await this.ctx.storage.get<number[]>("hits")) ?? []
    const result = nextRateLimitWindow(stored, now, maxHits, windowMs)
    await this.ctx.storage.put("hits", result.hits)
    return Response.json({ allowed: result.allowed })
  }
}

export function createDurableObjectRateLimiter(
  namespace: RateLimitNamespace,
  maxHits: number,
  windowMs: number,
): RateLimiter {
  return {
    async allow(uid: string, now = Date.now()) {
      const stub = namespace.get(namespace.idFromName(uid))
      const response = await stub.fetch(
        new Request("https://rate-limit/allow", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ now, maxHits, windowMs }),
        }),
      )
      if (!response.ok) return false
      const data = (await response.json()) as { allowed?: boolean }
      return data.allowed === true
    },
    reset() {},
  }
}
