import { describe, expect, test } from "bun:test"

import { friendlySignInError } from "./auth-errors"

describe("friendlySignInError", () => {
  test("rewrites auth/unauthorized-domain", () => {
    const message = friendlySignInError({
      code: "auth/unauthorized-domain",
      message: "Firebase: Error (auth/unauthorized-domain).",
    })
    expect(message).toContain("Authorized domains")
    expect(message).not.toContain("auth/unauthorized-domain")
  })

  test("rewrites a cancelled popup", () => {
    expect(friendlySignInError({ code: "auth/popup-closed-by-user" })).toBe(
      "Google sign-in was cancelled.",
    )
  })
})
