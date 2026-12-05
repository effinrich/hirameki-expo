import { afterEach, describe, expect, mock, spyOn, test } from "bun:test"

import { apiBreakdownTask, apiTranscribeAudio, apiUnstickMe, apiUntangleBrainDump } from "./api"
import { resolveWebApiUrl } from "./api-url"

const FAKE_ID_TOKEN = "test-id-token"

void mock.module("./firebase", () => ({
  auth: { currentUser: { getIdToken: () => Promise.resolve(FAKE_ID_TOKEN) } },
  db: {},
  googleProvider: {},
}))

function requestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input
  if (input instanceof URL) return input.href
  return input.url
}

function requestBody(body: BodyInit | null | undefined): string {
  if (typeof body === "string") return body
  throw new Error("expected string body")
}

/** Bun's mockImplementation wants full `typeof fetch` (incl. preconnect). */
function stubFetch(impl: (...args: Parameters<typeof fetch>) => ReturnType<typeof fetch>) {
  const fakeFetch: typeof fetch = Object.assign(impl, { preconnect: fetch.preconnect })
  return spyOn(globalThis, "fetch").mockImplementation(fakeFetch)
}

async function errorMessage(promise: Promise<unknown>): Promise<string> {
  try {
    await promise
  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }
  throw new Error("expected promise to reject")
}

describe("resolveWebApiUrl", () => {
  test("stays same-origin when no public base URL is set", () => {
    expect(resolveWebApiUrl("/api/untangle")).toBe("/api/untangle")
    expect(resolveWebApiUrl("/api/untangle", undefined)).toBe("/api/untangle")
    expect(resolveWebApiUrl("/api/untangle", "")).toBe("/api/untangle")
  })

  test("prefixes EXPO_PUBLIC_API_BASE_URL when set", () => {
    expect(resolveWebApiUrl("/api/untangle", "https://untangle.workers.dev")).toBe(
      "https://untangle.workers.dev/api/untangle",
    )
    expect(resolveWebApiUrl("/api/untangle", "https://untangle.workers.dev/")).toBe(
      "https://untangle.workers.dev/api/untangle",
    )
  })
})

describe("apiUntangleBrainDump", () => {
  afterEach(() => {
    mock.restore()
  })

  test("POSTs relative /api/untangle and normalizes tasks", async () => {
    const fetchMock = stubFetch(async (input, init) => {
      expect(requestUrl(input)).toBe("/api/untangle")
      expect(init?.method).toBe("POST")
      expect(new Headers(init?.headers).get("Authorization")).toBe(`Bearer ${FAKE_ID_TOKEN}`)
      const body = JSON.parse(requestBody(init?.body))
      expect(body).toEqual({ rawDump: "buy milk", userSpoonsPreference: "1" })
      return new Response(
        JSON.stringify({
          summary: "ok",
          tasks: [{ title: "Buy milk", firstPhysicalStep: "Open notes", estimatedMinutes: 3 }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )
    })

    const result = await apiUntangleBrainDump("buy milk", "1")
    expect(result.summary).toBe("ok")
    expect(result.tasks).toHaveLength(1)
    expect(result.tasks[0]?.title).toBe("Buy milk")
    expect(result.tasks[0]?.spoons).toBe(2)
    expect(result.tasks[0]?.energyLevel).toBe("medium")
    expect(result.tasks[0]).not.toHaveProperty("estimatedMinutes")
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  test("accepts tasks that omit estimatedMinutes", async () => {
    stubFetch(
      async () =>
        new Response(
          JSON.stringify({
            summary: "ok",
            tasks: [{ title: "Buy milk", firstPhysicalStep: "Open notes" }],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    )

    const result = await apiUntangleBrainDump("buy milk")
    expect(result.tasks[0]?.title).toBe("Buy milk")
    expect(result.tasks[0]).not.toHaveProperty("estimatedMinutes")
  })

  test("throws the API error body when the response is not ok", async () => {
    stubFetch(
      async () =>
        new Response(JSON.stringify({ error: "rate limited" }), {
          status: 429,
          headers: { "Content-Type": "application/json" },
        }),
    )

    expect(await errorMessage(apiUntangleBrainDump("x"))).toContain("rate limited")
  })
})

describe("apiTranscribeAudio", () => {
  afterEach(() => {
    mock.restore()
  })

  test("POSTs relative /api/transcribe-audio", async () => {
    stubFetch(async (input) => {
      expect(requestUrl(input)).toBe("/api/transcribe-audio")
      return new Response(JSON.stringify({ text: "hello" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    })

    expect(await apiTranscribeAudio("abc", "audio/m4a")).toEqual({ text: "hello" })
  })
})

describe("apiBreakdownTask", () => {
  afterEach(() => {
    mock.restore()
  })

  test("POSTs relative /api/breakdown-task", async () => {
    stubFetch(async (input, init) => {
      expect(requestUrl(input)).toBe("/api/breakdown-task")
      expect(JSON.parse(requestBody(init?.body))).toEqual({
        taskTitle: "Email",
        currentFirstStep: "Open inbox",
      })
      return new Response(
        JSON.stringify({ easierFirstStep: "Open Gmail", microSteps: ["Click compose"] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )
    })
    expect(await apiBreakdownTask("Email", "Open inbox")).toEqual({
      easierFirstStep: "Open Gmail",
      microSteps: ["Click compose"],
    })
  })
})

describe("apiUnstickMe", () => {
  afterEach(() => {
    mock.restore()
  })

  test("POSTs relative /api/unstick-me", async () => {
    stubFetch(async (input, init) => {
      expect(requestUrl(input)).toBe("/api/unstick-me")
      const body = JSON.parse(requestBody(init?.body))
      expect(body.currentMood).toBe("tired")
      expect(body.tasks).toEqual([])
      return new Response(
        JSON.stringify({
          recommendedTaskId: "t1",
          encouragement: "One tiny step",
          reason: "lowest friction",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )
    })
    expect(await apiUnstickMe([], "tired")).toMatchObject({
      recommendedTaskId: "t1",
      encouragement: "One tiny step",
    })
  })
})
