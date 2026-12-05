import { describe, expect, test } from "bun:test"

import { asRecord, optionalString } from "../src/shared/utils/unknown"

import { guardAiRequest } from "./ai-guard"
import { BODY_TOO_LARGE, RATE_LIMITED, SIGN_IN_TO_USE_AI } from "./consts"
import { FirebaseSigningKeyUnavailableError } from "./firebase-id-token"
import { createRateLimiter } from "./rate-limit"

function request(init: { auth?: string; body?: string; contentLength?: string }): Request {
  const headers = new Headers({ "Content-Type": "application/json" })
  if (init.auth) headers.set("Authorization", init.auth)
  if (init.contentLength !== undefined) headers.set("Content-Length", init.contentLength)
  return new Request("http://localhost/api/untangle", {
    method: "POST",
    headers,
    body: init.body ?? "{}",
  })
}

async function readError(result: Awaited<ReturnType<typeof guardAiRequest>>) {
  expect(result.ok).toBe(false)
  if (result.ok) throw new Error("expected failure")
  const body = asRecord(await result.response.json())
  return { status: result.response.status, error: optionalString(body.error) ?? "" }
}

describe("guardAiRequest", () => {
  test("returns 401 when the bearer token is missing", async () => {
    const result = await guardAiRequest(request({}), 1024, {
      verifyToken: async () => "uid",
    })
    expect(await readError(result)).toEqual({ status: 401, error: SIGN_IN_TO_USE_AI })
  })

  test("returns 401 when the token is invalid", async () => {
    const result = await guardAiRequest(request({ auth: "Bearer nope" }), 1024, {
      verifyToken: async () => {
        throw new Error("bad token")
      },
    })
    expect(await readError(result)).toEqual({ status: 401, error: SIGN_IN_TO_USE_AI })
  })

  test("returns 413 when Content-Length is over the cap, even without a token", async () => {
    const result = await guardAiRequest(request({ contentLength: "50" }), 20)
    expect(await readError(result)).toEqual({ status: 413, error: BODY_TOO_LARGE })
  })

  test("returns 413 when the body is over the cap", async () => {
    const result = await guardAiRequest(request({ auth: "Bearer ok", body: "x".repeat(30) }), 20, {
      verifyToken: async () => "uid",
    })
    expect(await readError(result)).toEqual({ status: 413, error: BODY_TOO_LARGE })
  })

  test("cancels an oversized streamed body without a Content-Length", async () => {
    let cancelled = false
    let index = 0
    const chunks = [new Uint8Array(15), new Uint8Array(15)]
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          if (index < chunks.length) controller.enqueue(chunks[index++])
        },
        cancel() {
          cancelled = true
        },
      },
      { highWaterMark: 0 },
    )
    const streamedRequest = new Request("http://localhost/api/untangle", {
      method: "POST",
      headers: { Authorization: ["Bearer", "unit-test"].join(" ") },
      body,
    })

    const result = await guardAiRequest(streamedRequest, 20, {
      verifyToken: async () => "uid",
    })

    expect(await readError(result)).toEqual({ status: 413, error: BODY_TOO_LARGE })
    expect(cancelled).toBe(true)
  })

  test("returns 503 when Firebase signing keys are unavailable", async () => {
    const result = await guardAiRequest(
      request({ auth: ["Bearer", "unit-test"].join(" ") }),
      1024,
      {
        verifyToken: async () => {
          throw new FirebaseSigningKeyUnavailableError()
        },
      },
    )
    expect(result.ok).toBe(false)
    if (result.ok) throw new Error("expected failure")
    expect(result.response.status).toBe(503)
  })

  test("awaits an async RateLimiter used by the Worker Durable Object", async () => {
    const rateLimiter = {
      allow: async () => false,
      reset() {},
    }
    const result = await guardAiRequest(request({ auth: "Bearer ok", body: "{}" }), 1024, {
      verifyToken: async () => "uid-do",
      rateLimiter,
    })
    expect(await readError(result)).toEqual({ status: 429, error: RATE_LIMITED })
  })

  test("returns 429 after the per-uid limit", async () => {
    const rateLimiter = createRateLimiter(1, 60_000)
    const deps = { verifyToken: async () => "uid-1", rateLimiter }
    const first = await guardAiRequest(request({ auth: "Bearer ok", body: "{}" }), 1024, deps)
    expect(first.ok).toBe(true)

    const second = await guardAiRequest(request({ auth: "Bearer ok", body: "{}" }), 1024, deps)
    expect(await readError(second)).toEqual({ status: 429, error: RATE_LIMITED })
  })

  test("returns the uid and body for a valid request", async () => {
    const result = await guardAiRequest(
      request({ auth: "Bearer good", body: '{"rawDump":"hi"}' }),
      1024,
      { verifyToken: async () => "uid-9" },
    )
    expect(result).toEqual({ ok: true, uid: "uid-9", bodyText: '{"rawDump":"hi"}' })
  })
})
