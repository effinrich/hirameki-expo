import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()
const source = readFileSync(join(root, "hooks/use-auth-session.ts"), "utf8")
const firebaseSource = readFileSync(join(root, "services/firebase.ts"), "utf8")
const appDataSource = readFileSync(join(root, "hooks/use-app-data.ts"), "utf8")

describe("useAuthSession", () => {
  test("uses Clerk native Google and Apple, then exchanges for a Firebase custom token", () => {
    expect(source).toContain("useSignInWithGoogle")
    expect(source).toContain("useSignInWithApple")
    expect(source).toContain("exchangeClerkSession")
    expect(source).toContain("startGoogleAuthenticationFlow")
    expect(source).not.toContain("Google.useIdTokenAuthRequest(")
    expect(source).not.toContain("signInWithPopup")
    expect(source).not.toContain("googleSignInBlocker")
  })

  test("Apple sign-in is iOS-only and uses Clerk, not Firebase credentials", () => {
    expect(source).toContain('Platform.OS !== "ios"')
    expect(source).toContain("AppleAuthentication.isAvailableAsync()")
    expect(source).toContain("startAppleAuthenticationFlow")
    expect(source).toContain("appleSignInAvailable")
    expect(source).not.toContain("signInWithAppleCredential")
    expect(firebaseSource).toContain("signInWithCustomToken")
    expect(firebaseSource).not.toContain("signInWithAppleCredential")
  })

  test("canceled sign-in is a silent no-op; other errors use user copy and logWarn in __DEV__", () => {
    expect(source).toContain("isSignInCanceled(error)")
    expect(source).toContain("APPLE_SIGN_IN_FAILED")
    expect(source).toContain("GOOGLE_SIGN_IN_FAILED")
    expect(source).toContain("if (__DEV__) logWarn(")
    expect(source).not.toContain("console.warn")
    expect(source).not.toContain("oxlint-disable")
  })
})

describe("guest data after sign-in", () => {
  test("clears guest collections instead of copying them to the account", () => {
    expect(appDataSource).toContain("clearGuestData()")
    expect(appDataSource).not.toContain("moveGuestToAccount")
    expect(appDataSource).not.toContain("GoogleAuthProvider")
  })
})
