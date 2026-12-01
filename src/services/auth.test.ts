import { afterEach, describe, expect, mock, test } from "bun:test"

import { friendlySignInError } from "./auth-errors"

const fakeUser = {
  uid: "uid-1",
  email: "ada@test.dev",
  displayName: "Ada",
  photoURL: "",
}

const signInWithPopupMock = mock(() => Promise.resolve({ user: fakeUser }))
const getDocMock = mock(() => Promise.resolve({ exists: () => false }))
const setDocMock = mock(() => Promise.resolve())
const logErrorMock = mock((_message?: string, _err?: unknown) => {})
const logWarnMock = mock((_message?: string, _err?: unknown) => {})

void mock.module("firebase/auth", () => ({
  signInWithPopup: signInWithPopupMock,
  signOut: mock(() => Promise.resolve()),
}))

void mock.module("firebase/firestore", () => ({
  doc: mock(() => ({ path: "users/uid-1" })),
  getDoc: getDocMock,
  setDoc: setDocMock,
}))

void mock.module("./firebase", () => ({
  auth: {},
  db: {},
  googleProvider: {},
}))

void mock.module("../shared/utils/logger", () => ({
  logError: logErrorMock,
  logWarn: logWarnMock,
}))

describe("friendlySignInError", () => {
  test("rewrites auth/unauthorized-domain", () => {
    const message = friendlySignInError({
      code: "auth/unauthorized-domain",
      message: "Firebase: Error (auth/unauthorized-domain).",
    })
    expect(message).toContain("Authorized domains")
    expect(message).not.toContain("auth/unauthorized-domain")
  })

  test("names the current origin in the unauthorized-domain copy when given", () => {
    const message = friendlySignInError(
      { code: "auth/unauthorized-domain" },
      "https://hira-preview.vercel.app",
    )
    expect(message).toContain("https://hira-preview.vercel.app")
    expect(message).not.toContain("localhost and the production domain")
  })

  test("rewrites a cancelled popup", () => {
    expect(friendlySignInError({ code: "auth/popup-closed-by-user" })).toBe(
      "Google sign-in was cancelled.",
    )
  })
})

describe("signInWithGoogle", () => {
  afterEach(() => {
    signInWithPopupMock.mockReset()
    getDocMock.mockReset()
    setDocMock.mockReset()
    logErrorMock.mockReset()
    logWarnMock.mockReset()
    signInWithPopupMock.mockImplementation(() => Promise.resolve({ user: fakeUser }))
    getDocMock.mockImplementation(() => Promise.resolve({ exists: () => false }))
    setDocMock.mockImplementation(() => Promise.resolve())
  })

  test("auth succeeds + profile write throws => no sign-in error state", async () => {
    const { signInWithGoogle } = await import("./auth")
    const profileError = Object.assign(new Error("Missing or insufficient permissions."), {
      code: "permission-denied",
    })
    setDocMock.mockImplementation(() => Promise.reject(profileError))

    // useAuth only sets the sign-in banner when this promise rejects
    let authError: string | null = null
    const user = await signInWithGoogle().catch((err: unknown) => {
      authError = friendlySignInError(err)
      return null
    })

    expect(user?.uid).toBe(fakeUser.uid)
    expect(authError).toBeNull()
    expect(logErrorMock.mock.calls.some((call) => call[0] === "Sign in failed:")).toBe(false)
    expect(logWarnMock.mock.calls.some((call) => call[0]?.includes("profile"))).toBe(true)
  })
})
