import { describe, expect, mock, test } from "bun:test"

import { isAppleSignInPlatform } from "../src/shared/utils/clerk-firebase-session"
import { isSignInCanceled } from "../src/shared/utils/sign-in-errors"

describe("canceled sign-in", () => {
  test("is a silent no-op; session exchange is not invoked", async () => {
    const exchange = mock(async (_token: string) => {})
    const error = { code: "ERR_REQUEST_CANCELED" }
    expect(isSignInCanceled(error)).toBe(true)
    if (!isSignInCanceled(error)) await exchange("clerk.jwt")
    expect(exchange).not.toHaveBeenCalled()
  })
})

describe("Apple sign-in platform", () => {
  test("is iOS-only", () => {
    expect(isAppleSignInPlatform("ios")).toBe(true)
    expect(isAppleSignInPlatform("android")).toBe(false)
    expect(isAppleSignInPlatform("web")).toBe(false)
  })
})
