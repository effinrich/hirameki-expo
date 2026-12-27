import { describe, expect, mock, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import {
  activateClerkSessionThenMint,
  isAppleSignInPlatform,
  shouldMintFirebaseSession,
  signOutClerkThenFirebase,
} from "../src/shared/utils/clerk-firebase-session"
import { isSignInCanceled } from "../src/shared/utils/sign-in-errors"

const root = process.cwd()
const appDataSource = readFileSync(join(root, "hooks/use-app-data.ts"), "utf8")

describe("activateClerkSessionThenMint", () => {
  test("activates the Clerk session, fetches a fresh token, then exchanges it", async () => {
    let sessionActive = false
    const setActive = mock(async (_params: { session: string }) => {
      sessionActive = true
    })
    const getToken = mock(async (_options?: { skipCache?: boolean }) => {
      expect(sessionActive).toBe(true)
      return "clerk.jwt"
    })
    const exchange = mock(async (_token: string) => {})
    expect(
      await activateClerkSessionThenMint({
        createdSessionId: "sess_1",
        setActive,
        getToken,
        exchange,
      }),
    ).toBe(true)
    expect(setActive.mock.calls[0]?.[0]).toEqual({ session: "sess_1" })
    expect(getToken.mock.calls[0]?.[0]).toEqual({ skipCache: true })
    expect(exchange).toHaveBeenCalledWith("clerk.jwt")
  })

  test("returns false when SSO did not create a session", async () => {
    const getToken = mock(async (_options?: { skipCache?: boolean }) => "clerk.jwt")
    const exchange = mock(async (_token: string) => {})
    expect(
      await activateClerkSessionThenMint({
        createdSessionId: null,
        setActive: mock(() => Promise.resolve()),
        getToken,
        exchange,
      }),
    ).toBe(false)
    expect(getToken).not.toHaveBeenCalled()
    expect(exchange).not.toHaveBeenCalled()
  })
})

describe("canceled sign-in", () => {
  test("is a silent no-op; session exchange is not invoked", async () => {
    const exchange = mock(async (_token: string) => {})
    const error = { code: "ERR_REQUEST_CANCELED" }
    expect(isSignInCanceled(error)).toBe(true)
    if (!isSignInCanceled(error)) await exchange("clerk.jwt")
    expect(exchange).not.toHaveBeenCalled()
  })
})

describe("Apple sign-in platform", () => {
  test("is iOS-only", () => {
    expect(isAppleSignInPlatform("ios")).toBe(true)
    expect(isAppleSignInPlatform("android")).toBe(false)
    expect(isAppleSignInPlatform("web")).toBe(false)
  })
})

describe("sign-out remint latch", () => {
  test("skips a remint while signing out, even if Clerk still looks signed in", () => {
    expect(
      shouldMintFirebaseSession({
        clerkLoaded: true,
        clerkSignedIn: true,
        hasFirebaseUser: false,
        signingOut: true,
      }),
    ).toBe(false)
    expect(
      shouldMintFirebaseSession({
        clerkLoaded: true,
        clerkSignedIn: true,
        hasFirebaseUser: false,
        signingOut: false,
      }),
    ).toBe(true)
  })

  test("sets the latch before sign-out and always clears it", async () => {
    const signingOut = { current: false }
    const clerkSignOut = mock(() => Promise.reject(new Error("clerk down")))
    const firebaseSignOut = mock(() => Promise.resolve())
    await expect(
      signOutClerkThenFirebase({ signingOut, clerkSignOut, firebaseSignOut }),
    ).rejects.toThrow("clerk down")
    expect(clerkSignOut).toHaveBeenCalledTimes(1)
    expect(firebaseSignOut).not.toHaveBeenCalled()
    expect(signingOut.current).toBe(false)
  })
})

describe("guest data after sign-in", () => {
  test("clears guest collections instead of copying them to the account", () => {
    expect(appDataSource).toContain("clearGuestData()")
    expect(appDataSource).not.toContain("moveGuestToAccount")
    expect(appDataSource).not.toContain("GoogleAuthProvider")
  })
})
