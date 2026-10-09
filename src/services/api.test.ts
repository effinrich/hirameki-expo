import { describe, expect, test } from "bun:test"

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
