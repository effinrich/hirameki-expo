import { describe, expect, test } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()
const guard = readFileSync(join(root, "server/ai-guard.ts"), "utf8")

describe("AI request auth", () => {
  test("verifies a Clerk session JWT, not a Firebase ID token", () => {
    expect(existsSync(join(root, "server/firebase-id-token.ts"))).toBe(false)
    expect(guard).toContain("verifyClerkSessionToken")
    expect(guard).toContain("ClerkSigningKeyUnavailableError")
    expect(guard).not.toContain("verifyFirebaseIdToken")
    expect(guard).not.toContain("firebase-id-token")
  })
})
