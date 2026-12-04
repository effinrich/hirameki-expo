import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const root = process.cwd()
const source = readFileSync(join(root, "hooks/use-auth-session.ts"), "utf8")
const firebaseSource = readFileSync(join(root, "services/firebase.ts"), "utf8")
const appDataSource = readFileSync(join(root, "hooks/use-app-data.ts"), "utf8")

describe("useAuthSession", () => {
  test("uses platform OAuth IDs and Hira's native redirect helper", () => {
    expect(source).toContain("Google.useIdTokenAuthRequest(")
    expect(source).toContain("googleNativeRedirectUri()")
    expect(source).toContain("googleSignInBlocker()")
    expect(source).toContain("warnGoogleSignInSetup()")
    expect(source).toContain("googleAndroidClientId")
    expect(source).not.toContain("firebaseConfig.oAuthClientId")
  })

  test("Apple sign-in is iOS-only, hashes a nonce, and signs into Firebase", () => {
    expect(source).toContain('Platform.OS !== "ios"')
    expect(source).toContain("AppleAuthentication.isAvailableAsync()")
    expect(source).toContain("requestAppleIdToken")
    expect(source).toContain("signInWithAppleCredential")
    expect(source).toContain("appleSignInAvailable")
    expect(source).not.toContain("signInWithPopup")
  })

  test("canceled Apple sign-in is a silent no-op; other errors use user copy and logWarn in __DEV__", () => {
    expect(source).toContain("isAppleSignInCanceled(error)")
    expect(source).toContain("APPLE_SIGN_IN_FAILED")
    expect(source).toContain("if (__DEV__) logWarn(")
    expect(source).toContain('"Apple sign-in failed:"')
    expect(source).not.toContain("console.warn")
    expect(source).not.toContain("oxlint-disable")
  })
})

describe("guest migration after Apple sign-in", () => {
  test("Apple uses the same Firebase credential sign-in as Google, which triggers guest copy-up", () => {
    expect(firebaseSource).toContain("signInWithAppleCredential")
    expect(firebaseSource).toContain("appleFirebaseCredential(idToken, rawNonce)")
    expect(firebaseSource).toContain("signInWithCredential(auth, appleFirebaseCredential")
    expect(firebaseSource).toContain("ensureUserProfile")
    expect(appDataSource).toContain("moveGuestToAccount(userId")
    expect(appDataSource).not.toContain("GoogleAuthProvider")
  })
})
