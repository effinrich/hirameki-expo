import { describe, expect, test } from "bun:test"

import { friendlySignInError } from "./auth-errors"

describe("friendlySignInError", () => {
  test("rewrites a cancelled Clerk or Google flow", () => {
    expect(friendlySignInError({ code: "ERR_REQUEST_CANCELED" })).toBe(
      "Google sign-in was cancelled.",
    )
    expect(friendlySignInError({ type: "cancel" })).toBe("Google sign-in was cancelled.")
    expect(friendlySignInError({ code: "SIGN_IN_CANCELLED" })).toBe("Google sign-in was cancelled.")
  })

  test("uses a generic message for other failures", () => {
    expect(friendlySignInError(new Error("network"))).toBe(
      "Google sign-in was cancelled or failed.",
    )
  })
})
