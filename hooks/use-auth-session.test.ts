import { readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, test } from "bun:test"

const root = process.cwd()

describe("useAuthSession", () => {
  test("passes GoogleOAuth.idTokenAuthRequestConfig into useIdTokenAuthRequest", () => {
    const source = readFileSync(join(root, "hooks/use-auth-session.ts"), "utf8")
    expect(source).toContain("Google.useIdTokenAuthRequest({")
    expect(source).toContain("GoogleOAuth.idTokenAuthRequestConfig()")
    expect(source).toContain("redirectUri: GoogleOAuth.nativeRedirectUri()")
    expect(source).not.toContain("firebaseConfig.oAuthClientId")
  })
})
