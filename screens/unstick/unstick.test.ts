import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(join(process.cwd(), "screens/unstick/unstick.tsx"), "utf8")
const gate = readFileSync(
  join(process.cwd(), "screens/unstick/partials/unstick-sign-in-gate.tsx"),
  "utf8",
)

describe("Unstick Apple sign-in", () => {
  test("places the native Apple button above the Google sign-in action when available", () => {
    expect(source).toContain("UnstickSignInGate")
    expect(source).toContain("appleSignInAvailable")
    expect(source).toContain("signInWithApple")
    expect(gate).toContain("AppleSignInButton")
    expect(gate).toContain("onPress={onSignInWithApple}")
    expect(gate.indexOf("AppleSignInButton")).toBeLessThan(gate.indexOf("Sign in with Google"))
    expect(gate).toContain("Hira's AI needs an account")
    expect(gate).not.toContain("Google account")
  })
})

describe("Unstick copy", () => {
  test("does not label the spark with a duration", () => {
    expect(source).not.toContain("2-minute")
    expect(source).not.toContain("2 minutes")
  })
})

describe("Unstick close control", () => {
  test("uses a system toolbar close item instead of a ghost text button", () => {
    expect(source).toContain("HeaderToolbarButton")
    expect(source).toContain('iosIcon="xmark"')
    expect(source).toContain('accessibilityLabel="Close"')
    expect(source).not.toContain('label="Close"')
  })

  test("routes Close through the 44pt header toolbar hit target", () => {
    const toolbar = readFileSync(
      join(process.cwd(), "components/header-toolbar-button/header-toolbar-button.tsx"),
      "utf8",
    )
    expect(toolbar).toContain("minWidth: TOOLBAR_BUTTON_HIT_TARGET_PT")
    expect(toolbar).toContain("minHeight: TOOLBAR_BUTTON_HIT_TARGET_PT")
    expect(toolbar).not.toContain("hitSlop=")
    expect(toolbar).not.toContain("TOOLBAR_BUTTON_HIT_SLOP")
  })
})
