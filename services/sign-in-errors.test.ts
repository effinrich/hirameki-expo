import { describe, expect, test } from "bun:test"

import {
  APPLE_SIGN_IN_FAILED,
  GOOGLE_SIGN_IN_FAILED,
  SIGN_IN_UNAVAILABLE,
  isSignInCanceled,
} from "../src/shared/utils/sign-in-errors"

describe("isSignInCanceled", () => {
  test("treats request-canceled codes as a silent cancel", () => {
    expect(isSignInCanceled({ code: "ERR_REQUEST_CANCELED" })).toBe(true)
    expect(isSignInCanceled({ code: "SIGN_IN_CANCELLED" })).toBe(true)
    expect(isSignInCanceled({ code: "-5" })).toBe(true)
  })

  test("treats cancel and dismiss types as a silent cancel", () => {
    expect(isSignInCanceled({ type: "cancel" })).toBe(true)
    expect(isSignInCanceled({ type: "dismiss" })).toBe(true)
  })

  test("does not treat other errors as a cancel", () => {
    expect(isSignInCanceled(null)).toBe(false)
    expect(isSignInCanceled(new Error("network"))).toBe(false)
    expect(isSignInCanceled({ code: "oauth_failed" })).toBe(false)
    expect(isSignInCanceled({ type: "error" })).toBe(false)
  })
})

describe("sign-in copy", () => {
  test("user-facing messages do not name env vars", () => {
    expect(GOOGLE_SIGN_IN_FAILED).not.toContain("EXPO_PUBLIC_")
    expect(APPLE_SIGN_IN_FAILED).not.toContain("EXPO_PUBLIC_")
    expect(SIGN_IN_UNAVAILABLE).not.toContain("EXPO_PUBLIC_")
  })
})
