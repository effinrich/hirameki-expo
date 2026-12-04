import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(join(process.cwd(), "screens/main-screen/main-screen.tsx"), "utf8")
const accountSource = readFileSync(
  join(process.cwd(), "screens/main-screen/partials/main-account-button.tsx"),
  "utf8",
)
const composerSource = readFileSync(
  join(process.cwd(), "screens/main-screen/partials/main-composer.tsx"),
  "utf8",
)

describe("MainScreen sign-in banner", () => {
  test("shows the session sign-in error with a dismiss control", () => {
    expect(source).toContain("app.signInError")
    expect(source).toContain('actionLabel="Dismiss"')
    expect(source).toContain("onAction={app.clearSignInError}")
    expect(source).not.toContain("EXPO_PUBLIC_GOOGLE")
  })

  test("wires Apple sign-in into the header and composer next to Google", () => {
    expect(source).toContain("appleSignInAvailable={app.appleSignInAvailable}")
    expect(source).toContain("onSignInWithApple={app.signInWithApple}")
    expect(accountSource).toContain("AppleSignInButton")
    expect(accountSource).toContain("compact")
    expect(accountSource.indexOf("AppleSignInButton")).toBeLessThan(
      accountSource.indexOf("Sign in with Google"),
    )
    expect(composerSource).toContain("AppleSignInButton")
    expect(composerSource.indexOf("AppleSignInButton")).toBeLessThan(
      composerSource.indexOf("Sign in with Google"),
    )
  })
})
