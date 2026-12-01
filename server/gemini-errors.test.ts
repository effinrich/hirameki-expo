import { describe, expect, test } from "bun:test"

import {
  GEMINI_LOCATION_UNSUPPORTED,
  isGeminiLocationUnsupported,
  responseForGeminiError,
} from "./gemini-errors"

describe("isGeminiLocationUnsupported", () => {
  test("matches Gemini's location rejection", () => {
    expect(isGeminiLocationUnsupported(new Error("User location is not supported"))).toBe(true)
    expect(isGeminiLocationUnsupported("FAILED_PRECONDITION: User location is not supported")).toBe(
      true,
    )
  })

  test("ignores other Gemini failures", () => {
    expect(isGeminiLocationUnsupported(new Error("RESOURCE_EXHAUSTED"))).toBe(false)
    expect(isGeminiLocationUnsupported("quota exceeded")).toBe(false)
  })
})

describe("responseForGeminiError", () => {
  test("returns a logged 503 for a location rejection", async () => {
    const response = responseForGeminiError(new Error("User location is not supported"))
    expect(response).not.toBeNull()
    expect(response?.status).toBe(503)
    expect(await response?.json()).toEqual({ error: GEMINI_LOCATION_UNSUPPORTED })
  })

  test("returns null for other errors so callers keep their fallback", () => {
    expect(responseForGeminiError(new Error("quota"))).toBeNull()
  })
})
