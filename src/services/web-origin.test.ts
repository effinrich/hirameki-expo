import { describe, expect, test } from "bun:test"

import { resolveWebOrigin } from "./web-origin"

describe("resolveWebOrigin", () => {
  test("prefers EXPO_PUBLIC_APP_URL and strips a trailing slash", () => {
    expect(resolveWebOrigin("https://preview.example/", "https://localhost:8081")).toBe(
      "https://preview.example",
    )
  })

  test("falls back to the current window origin when env is unset", () => {
    expect(resolveWebOrigin(undefined, "http://localhost:8081/")).toBe("http://localhost:8081")
    expect(resolveWebOrigin("  ", "http://localhost:8081")).toBe("http://localhost:8081")
  })

  test("returns undefined when neither env nor location is set", () => {
    expect(resolveWebOrigin(undefined, undefined)).toBeUndefined()
    expect(resolveWebOrigin("", "")).toBeUndefined()
  })

  test("falls back when EXPO_PUBLIC_APP_URL is not a URL", () => {
    expect(resolveWebOrigin("///", "http://localhost:8081")).toBe("http://localhost:8081")
    expect(resolveWebOrigin("hira.example", "http://localhost:8081")).toBe("http://localhost:8081")
  })

  test("does not hard-code a production hostname", () => {
    expect(resolveWebOrigin()).toBeUndefined()
  })
})
