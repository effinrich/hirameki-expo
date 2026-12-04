import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(join(process.cwd(), "screens/main-screen/main-screen.tsx"), "utf8")

describe("MainScreen sign-in banner", () => {
  test("shows the session sign-in error with a dismiss control", () => {
    expect(source).toContain("app.signInError")
    expect(source).toContain('actionLabel="Dismiss"')
    expect(source).toContain("onAction={app.clearSignInError}")
    expect(source).not.toContain("EXPO_PUBLIC_GOOGLE")
  })
})
