import { describe, expect, mock, test } from "bun:test"

import {
  activateClerkSessionThenMint,
  remintIfNeeded,
  shouldMintFirebaseSession,
  signOutClerkThenFirebase,
} from "./clerk-firebase-session"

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

  test("returns false when SSO did not create a session and none is active", async () => {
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

  test("mints when createdSessionId is null but clerk.session is already active", async () => {
    const setActive = mock(async (_params: { session: string }) => {})
    const getToken = mock(async (_options?: { skipCache?: boolean }) => "clerk.jwt")
    const exchange = mock(async (_token: string) => {})
    expect(
      await activateClerkSessionThenMint({
        createdSessionId: null,
        setActive,
        getToken,
        exchange,
        sessionActive: true,
      }),
    ).toBe(true)
    expect(setActive).not.toHaveBeenCalled()
    expect(getToken.mock.calls[0]?.[0]).toEqual({ skipCache: true })
    expect(exchange).toHaveBeenCalledWith("clerk.jwt")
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

  test("keeps the latch set through firebase sign-out while Clerk is still signed in", async () => {
    const signingOut = { current: false }
    const firebaseSignOut = mock(async () => {
      expect(signingOut.current).toBe(true)
    })
    await signOutClerkThenFirebase({
      signingOut,
      clerkSignOut: async () => {},
      firebaseSignOut,
    })
    expect(firebaseSignOut).toHaveBeenCalledTimes(1)
    expect(signingOut.current).toBe(true)
  })

  test("does not remint on the signed-in tick, then releases the latch when Clerk signs out", async () => {
    const signingOut = { current: true }
    const getToken = mock(async (_options?: { skipCache?: boolean }) => "clerk.jwt")
    const exchange = mock(async (_token: string) => {})
    expect(
      await remintIfNeeded({
        clerkLoaded: true,
        clerkSignedIn: true,
        hasFirebaseUser: false,
        signingOut,
        getToken,
        exchange,
      }),
    ).toBe(false)
    expect(signingOut.current).toBe(true)
    expect(getToken).not.toHaveBeenCalled()
    expect(exchange).not.toHaveBeenCalled()

    expect(
      await remintIfNeeded({
        clerkLoaded: true,
        clerkSignedIn: false,
        hasFirebaseUser: false,
        signingOut,
        getToken,
        exchange,
      }),
    ).toBe(false)
    expect(signingOut.current).toBe(false)
    expect(exchange).not.toHaveBeenCalled()
  })

  test("clears the latch when Clerk sign-out throws, before Firebase sign-out", async () => {
    const signingOut = { current: false }
    const firebaseSignOut = mock(async () => {})
    await expect(
      signOutClerkThenFirebase({
        signingOut,
        clerkSignOut: async () => {
          throw new Error("clerk sign-out failed")
        },
        firebaseSignOut,
      }),
    ).rejects.toThrow("clerk sign-out failed")
    expect(signingOut.current).toBe(false)
    expect(firebaseSignOut).not.toHaveBeenCalled()
  })

  test("does not release the latch until Clerk is loaded and signed out", async () => {
    const signingOut = { current: true }
    const getToken = mock(async (_options?: { skipCache?: boolean }) => "clerk.jwt")
    const exchange = mock(async (_token: string) => {})
    expect(
      await remintIfNeeded({
        clerkLoaded: false,
        clerkSignedIn: false,
        hasFirebaseUser: false,
        signingOut,
        getToken,
        exchange,
      }),
    ).toBe(false)
    expect(signingOut.current).toBe(true)
    expect(getToken).not.toHaveBeenCalled()
  })

  test("successful SSO after a stuck latch clears it so remint can run", async () => {
    const signingOut = { current: true }
    const getToken = mock(async (_options?: { skipCache?: boolean }) => "clerk.jwt")
    const exchange = mock(async (_token: string) => {})
    expect(
      await activateClerkSessionThenMint({
        createdSessionId: null,
        setActive: mock(async (_params: { session: string }) => {}),
        getToken,
        exchange,
        sessionActive: true,
        signingOut,
      }),
    ).toBe(true)
    expect(signingOut.current).toBe(false)
    expect(
      await remintIfNeeded({
        clerkLoaded: true,
        clerkSignedIn: true,
        hasFirebaseUser: false,
        signingOut,
        getToken,
        exchange,
      }),
    ).toBe(true)
    expect(exchange).toHaveBeenCalledTimes(2)
  })
})
