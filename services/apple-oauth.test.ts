import { describe, expect, test } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { APPLE_SIGN_IN_FAILED, isSignInCanceled } from "./sign-in-errors"

const root = process.cwd()
const session = readFileSync(join(root, "hooks/use-auth-session.ts"), "utf8")

describe("Apple sign-in cancel", () => {
  test("treats ERR_REQUEST_CANCELED as a silent cancel", () => {
    expect(isSignInCanceled({ code: "ERR_REQUEST_CANCELED" })).toBe(true)
    expect(isSignInCanceled({ code: "ERR_REQUEST_UNKNOWN" })).toBe(false)
    expect(isSignInCanceled(null)).toBe(false)
  })

  test("Apple is Clerk on iOS only; Firebase apple.com credentials are gone", () => {
    expect(existsSync(join(root, "services/apple-oauth.ts"))).toBe(false)
    expect(session).toContain("useSignInWithApple")
    expect(session).toContain('Platform.OS !== "ios"')
    expect(session).not.toContain("OAuthProvider")
    expect(APPLE_SIGN_IN_FAILED).toContain("Apple")
    expect(APPLE_SIGN_IN_FAILED).not.toContain("EXPO_PUBLIC_")
  })
})
