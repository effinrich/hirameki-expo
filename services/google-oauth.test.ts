import { describe, expect, test } from "bun:test"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()
const envExample = readFileSync(join(root, ".env.example"), "utf8")
const appConfig = readFileSync(join(root, "app.config.js"), "utf8")
const session = readFileSync(join(root, "hooks/use-auth-session.ts"), "utf8")

describe("Clerk Google client IDs", () => {
  test("names the Clerk Google client IDs, not Firebase Auth OAuth helpers", () => {
    expect(existsSync(join(root, "services/google-oauth.ts"))).toBe(false)
    expect(envExample).toContain("EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID")
    expect(envExample).toContain("EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID")
    expect(envExample).toContain("EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID")
    expect(envExample).not.toContain("EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=")
  })

  test("native config registers Clerk Google IDs; session uses Clerk Google, not expo-auth-session", () => {
    expect(appConfig).toContain("EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID")
    expect(appConfig).toContain("EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID")
    expect(session).toContain("useSignInWithGoogle")
    expect(session).not.toContain("Google.useIdTokenAuthRequest")
    expect(session).not.toContain("from \"./google-oauth\"")
  })
})
