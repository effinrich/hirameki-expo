import { afterEach, describe, expect, mock, test } from "bun:test"

import {
  apiBreakdownTask,
  apiTranscribeAudio,
  apiUnstickMe,
  apiUntangleBrainDump,
} from "./api"
import { resolveWebApiUrl } from "./api-url"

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
    const fetchMock = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("/api/untangle")
      expect(init?.method).toBe("POST")
      const body = JSON.parse(String(init?.body))
      expect(body).toEqual({ rawDump: "buy milk", userEnergyPreference: "low" })
      return new Response(
        JSON.stringify({
          summary: "ok",
          tasks: [{ title: "Buy milk", firstPhysicalStep: "Open notes", estimatedMinutes: 3 }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )
    })
    globalThis.fetch = fetchMock as typeof fetch

    const result = await apiUntangleBrainDump("buy milk", "low")
    expect(result.summary).toBe("ok")
    expect(result.tasks).toHaveLength(1)
    expect(result.tasks[0]?.title).toBe("Buy milk")
    expect(result.tasks[0]?.energyLevel).toBe("medium")
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  test("throws the API error body when the response is not ok", async () => {
    globalThis.fetch = mock(async () =>
      new Response(JSON.stringify({ error: "rate limited" }), {
        status: 429,
        headers: { "Content-Type": "application/json" },
      }),
    ) as typeof fetch

    await expect(apiUntangleBrainDump("x")).rejects.toThrow("rate limited")
  })
})

describe("apiTranscribeAudio", () => {
  afterEach(() => {
    mock.restore()
  })

  test("POSTs relative /api/transcribe-audio", async () => {
    const fetchMock = mock(async (input: RequestInfo | URL) => {
      expect(String(input)).toBe("/api/transcribe-audio")
      return new Response(JSON.stringify({ text: "hello" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    })
    globalThis.fetch = fetchMock as typeof fetch

    await expect(apiTranscribeAudio("abc", "audio/m4a")).resolves.toEqual({ text: "hello" })
  })
})

describe("apiBreakdownTask", () => {
  afterEach(() => {
    mock.restore()
  })

  test("POSTs relative /api/breakdown-task", async () => {
    const fetchMock = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("/api/breakdown-task")
      expect(JSON.parse(String(init?.body))).toEqual({
        taskTitle: "Email",
        currentFirstStep: "Open inbox",
      })
      return new Response(
        JSON.stringify({ easierFirstStep: "Open Gmail", microSteps: ["Click compose"] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      )
    })
    globalThis.fetch = fetchMock as typeof fetch
    await expect(apiBreakdownTask("Email", "Open inbox")).resolves.toEqual({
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
    const fetchMock = mock(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("/api/unstick-me")
      const body = JSON.parse(String(init?.body))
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
    globalThis.fetch = fetchMock as typeof fetch
    await expect(apiUnstickMe([], "tired")).resolves.toMatchObject({
      recommendedTaskId: "t1",
      encouragement: "One tiny step",
    })
  })
})
