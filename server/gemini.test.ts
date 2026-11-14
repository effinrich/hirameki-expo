import { describe, expect, test } from "bun:test"

import { getGeminiApiKey, resetGeminiClient } from "./gemini"

describe("getGeminiApiKey", () => {
  test("reads GEMINI_API_KEY at call time, not module load", () => {
    const previous = process.env.GEMINI_API_KEY
    resetGeminiClient()
    process.env.GEMINI_API_KEY = "lazy-key"
    expect(getGeminiApiKey()).toBe("lazy-key")
    process.env.GEMINI_API_KEY = previous
    resetGeminiClient()
  })
})
