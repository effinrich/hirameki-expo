import type { RateLimiter } from "../server/rate-limit"
import { asArray, asRecord, optionalNumber } from "../src/shared/utils/unknown"

import type { RateLimitNamespace } from "./types"

export interface DurableObjectStorageLike {
  get(key: string): Promise<unknown>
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

function numberHits(value: unknown): number[] {
  return asArray(value).filter((hit): hit is number => typeof hit === "number")
}

export class RateLimitDurableObject {
  constructor(private readonly ctx: DurableObjectStateLike) {}

  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 })
    }
    const body = asRecord(await request.json().catch(() => ({})))
    const now = optionalNumber(body.now) ?? Date.now()
    const maxHits = optionalNumber(body.maxHits) ?? 30
    const windowMs = optionalNumber(body.windowMs) ?? 10 * 60 * 1000
    const stored = numberHits(await this.ctx.storage.get("hits"))
    const result = nextRateLimitWindow(stored, now, maxHits, windowMs)
    await this.ctx.storage.put("hits", result.hits)
    return Response.json({ allowed: result.allowed })
  }
}

export function createDurableObjectRateLimiter(
  namespace: RateLimitNamespace,
  maxHits: number,
  windowMs: number,
  options: { keyPrefix?: string } = {},
): RateLimiter {
  const prefix = options.keyPrefix ?? ""
  return {
    async allow(uid: string, now = Date.now()) {
      const stub = namespace.get(namespace.idFromName(`${prefix}${uid}`))
      const response = await stub.fetch(
        new Request("https://rate-limit/allow", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ now, maxHits, windowMs }),
        }),
      )
      if (!response.ok) return false
      const data = asRecord(await response.json())
      return data.allowed === true
    },
    reset() {},
  }
}
