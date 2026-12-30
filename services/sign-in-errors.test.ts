import { describe, expect, test } from "bun:test"

import {
  APPLE_SIGN_IN_FAILED,
  GOOGLE_SIGN_IN_FAILED,
  SIGN_IN_UNAVAILABLE,
  formatSignInError,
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

  test("formatSignInError appends short error code without leaking env vars", () => {
    expect(
      formatSignInError(APPLE_SIGN_IN_FAILED, { errors: [{ code: "oauth_token_invalid" }] }),
    ).toBe(`${APPLE_SIGN_IN_FAILED} [oauth_token_invalid]`)
    expect(formatSignInError(GOOGLE_SIGN_IN_FAILED, { kind: "server", status: 503 })).toBe(
      `${GOOGLE_SIGN_IN_FAILED} [server:503]`,
    )
    expect(formatSignInError(SIGN_IN_UNAVAILABLE, { code: "auth/invalid-custom-token" })).toBe(
      `${SIGN_IN_UNAVAILABLE} [auth/invalid-custom-token]`,
    )
    expect(
      formatSignInError(GOOGLE_SIGN_IN_FAILED, new Error("Missing EXPO_PUBLIC_CLERK_KEY")),
    ).toBe(GOOGLE_SIGN_IN_FAILED)
  })
})
