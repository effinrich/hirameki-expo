import { ClerkAPIResponseError } from "@clerk/shared/error"
import { describe, expect, test } from "bun:test"

import { firstClerkError, isNotFoundError } from "./clerk-errors"

function apiError(code: string, message = "Clerk message") {
  return new ClerkAPIResponseError(message, {
    status: 422,
    data: [{ code, message, long_message: `${message} (long)` }],
  })
}

describe("Clerk API errors", () => {
  test("an unknown email is recognised, so sign-up can start", () => {
    expect(isNotFoundError(apiError("form_identifier_not_found"))).toBe(true)
    expect(isNotFoundError(apiError("form_code_incorrect"))).toBe(false)
    expect(isNotFoundError(null)).toBe(false)
  })

  test("known codes get Hira's own wording", () => {
    expect(firstClerkError(apiError("form_code_incorrect"), "x")).toContain("didn't match")
    expect(firstClerkError(apiError("verification_expired"), "x")).toContain("expired")
    expect(firstClerkError(apiError("form_param_format_invalid"), "x")).toContain("valid email")
  })

  test("other errors use Clerk's long message, then the fallback", () => {
    expect(firstClerkError(apiError("other"), "x")).toBe("Clerk message (long)")
    expect(firstClerkError(undefined, "fallback")).toBe("fallback")
  })
})
