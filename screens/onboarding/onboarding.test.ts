import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(join(process.cwd(), "screens/onboarding/onboarding.tsx"), "utf8")
const consts = readFileSync(join(process.cwd(), "screens/onboarding/consts.ts"), "utf8")

describe("Onboarding Apple sign-in", () => {
  test("shows the native Apple button above Google on iOS when available", () => {
    expect(source).toContain("AppleSignInButton")
    expect(source).toContain("appleSignInAvailable")
    expect(source).toContain("signInWithApple")
    expect(source.indexOf("AppleSignInButton")).toBeLessThan(source.indexOf("Sign in with Google"))
    expect(source).not.toContain("expo-apple-authentication")
  })
})

describe("Onboarding copy", () => {
  test("does not claim how long a step takes", () => {
    expect(consts).not.toMatch(/minute|second|hour|\bmin\b/i)
  })
})

