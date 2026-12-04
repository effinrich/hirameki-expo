import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const source = readFileSync(
  join(process.cwd(), "components/apple-sign-in-button/apple-sign-in-button.tsx"),
  "utf8",
)

describe("AppleSignInButton", () => {
  test("renders Apple's native button, not a custom stand-in", () => {
    expect(source).toContain("AppleAuthentication.AppleAuthenticationButton")
    expect(source).toContain("AppleAuthenticationButtonType.SIGN_IN")
    expect(source).toContain("AppleAuthenticationButtonStyle.WHITE")
    expect(source).not.toContain("Pressable")
    expect(source).not.toContain("label=")
  })
})
