import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()

describe("useAuthSession", () => {
  test("uses platform OAuth IDs and Hira's native redirect helper", () => {
    const source = readFileSync(join(root, "hooks/use-auth-session.ts"), "utf8")
    expect(source).toContain("Google.useIdTokenAuthRequest(")
    expect(source).toContain("googleNativeRedirectUri()")
    expect(source).toContain("googleSignInBlocker()")
    expect(source).toContain("warnGoogleSignInSetup()")
    expect(source).toContain("googleAndroidClientId")
    expect(source).not.toContain("firebaseConfig.oAuthClientId")
  })
})
