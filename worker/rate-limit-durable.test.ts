import { describe, expect, test } from "bun:test"

import { asRecord, optionalNumber } from "../src/shared/utils/unknown"

import {
  RateLimitDurableObject,
  createDurableObjectRateLimiter,
  nextRateLimitWindow,
} from "./rate-limit-durable"
import type { RateLimitNamespace } from "./types"

describe("nextRateLimitWindow", () => {
  test("allows up to the max hits in the window", () => {
    let hits: number[] = []
    const first = nextRateLimitWindow(hits, 0, 2, 100)
    expect(first.allowed).toBe(true)
    const second = nextRateLimitWindow(first.hits, 1, 2, 100)
    expect(second.allowed).toBe(true)
    const third = nextRateLimitWindow(second.hits, 2, 2, 100)
    expect(third.allowed).toBe(false)
    expect(third.hits).toEqual([0, 1])
  })

  test("forgets hits that fall outside the window", () => {
    const result = nextRateLimitWindow([0], 100, 1, 100)
    expect(result.allowed).toBe(true)
    expect(result.hits).toEqual([100])
  })
})

describe("RateLimitDurableObject", () => {
  test("persists hits in SQLite-backed storage", async () => {
    const store = new Map<string, unknown>()
    const object = new RateLimitDurableObject({
      storage: {
        get: async (key: string) => store.get(key),
        put: async (key, value) => {
          store.set(key, value)
        },
      },
    })

    const body = JSON.stringify({ now: 1_000, maxHits: 1, windowMs: 10_000 })
    const first = await object.fetch(
      new Request("https://rate-limit/allow", { method: "POST", body }),
    )
    const second = await object.fetch(
      new Request("https://rate-limit/allow", {
        method: "POST",
        body: JSON.stringify({ now: 1_001, maxHits: 1, windowMs: 10_000 }),
      }),
    )

    expect(await first.json()).toEqual({ allowed: true })
    expect(await second.json()).toEqual({ allowed: false })
    expect(store.get("hits")).toEqual([1_000])
  })
})

describe("createDurableObjectRateLimiter", () => {
  test("keys the Durable Object by uid and honors the shared RateLimiter shape", async () => {
    const hitsByUid = new Map<string, number[]>()
    const namespace: RateLimitNamespace = {
      idFromName: (name) => name,
      get: (id) => ({
        fetch: async (request) => {
          const body = asRecord(await request.json())
          const uid = String(id)
          const result = nextRateLimitWindow(
            hitsByUid.get(uid) ?? [],
            optionalNumber(body.now) ?? 0,
            optionalNumber(body.maxHits) ?? 0,
            optionalNumber(body.windowMs) ?? 0,
          )
          hitsByUid.set(uid, result.hits)
          return Response.json({ allowed: result.allowed })
        },
      }),
    }

    const limiter = createDurableObjectRateLimiter(namespace, 1, 10_000)
    expect(await limiter.allow("uid-a", 0)).toBe(true)
    expect(await limiter.allow("uid-b", 0)).toBe(true)
    expect(await limiter.allow("uid-a", 1)).toBe(false)
  })

  test("prefixes Durable Object ids so session mint does not share AI quota", async () => {
    const hitsByUid = new Map<string, number[]>()
    const namespace: RateLimitNamespace = {
      idFromName: (name) => name,
      get: (id) => ({
        fetch: async (request) => {
          const body = asRecord(await request.json())
          const uid = String(id)
          const result = nextRateLimitWindow(
            hitsByUid.get(uid) ?? [],
            optionalNumber(body.now) ?? 0,
            optionalNumber(body.maxHits) ?? 0,
            optionalNumber(body.windowMs) ?? 0,
          )
          hitsByUid.set(uid, result.hits)
          return Response.json({ allowed: result.allowed })
        },
      }),
    }

    const ai = createDurableObjectRateLimiter(namespace, 1, 10_000)
    const session = createDurableObjectRateLimiter(namespace, 1, 10_000, {
      keyPrefix: "firebase-session:",
    })
    expect(await ai.allow("uid-a", 0)).toBe(true)
    expect(await session.allow("uid-a", 0)).toBe(true)
    expect(await ai.allow("uid-a", 1)).toBe(false)
    expect(await session.allow("uid-a", 1)).toBe(false)
  })
})
