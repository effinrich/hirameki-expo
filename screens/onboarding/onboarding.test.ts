import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(join(process.cwd(), "screens/onboarding/onboarding.tsx"), "utf8")
const actions = readFileSync(
  join(process.cwd(), "screens/onboarding/partials/onboarding-sign-in-actions.tsx"),
  "utf8",
)
const authOptions = readFileSync(
  join(process.cwd(), "components/auth-options/auth-options.tsx"),
  "utf8",
)
const consts = readFileSync(join(process.cwd(), "screens/onboarding/consts.ts"), "utf8")

describe("Onboarding Apple sign-in", () => {
  test("shows the native Apple button above Google and Email via AuthOptions", () => {
    expect(source).toContain("OnboardingSignInActions")
    expect(source).toContain("appleSignInAvailable")
    expect(source).toContain("signInWithApple")
    expect(actions).toContain("AuthOptions")
    expect(authOptions).toContain("AppleSignInButton")
    expect(authOptions.indexOf("AppleSignInButton")).toBeLessThan(
      authOptions.indexOf("Sign in with Google"),
    )
    expect(authOptions.indexOf("Sign in with Google")).toBeLessThan(
      authOptions.indexOf("Continue with email"),
    )
    expect(source).not.toContain("expo-apple-authentication")
  })
})

describe("Onboarding copy", () => {
  test("does not claim how long a step takes", () => {
    expect(consts).not.toMatch(/minute|second|hour|\bmin\b/i)
  })
})
