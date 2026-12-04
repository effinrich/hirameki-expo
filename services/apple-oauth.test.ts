import { afterEach, describe, expect, mock, test } from "bun:test"

const digestStringAsyncMock = mock(async (_algorithm: string, data: string) => `hashed:${data}`)
const randomUUIDMock = mock(() => "raw-nonce-uuid")
const signInAsyncMock = mock(async (): Promise<{ identityToken: string | null }> => ({
  identityToken: "apple-id-token",
}))

void mock.module("expo-crypto", () => ({
  randomUUID: randomUUIDMock,
  digestStringAsync: digestStringAsyncMock,
  CryptoDigestAlgorithm: { SHA256: "SHA-256" },
  CryptoEncoding: { HEX: "hex" },
}))

void mock.module("expo-apple-authentication", () => ({
  signInAsync: signInAsyncMock,
  AppleAuthenticationScope: { FULL_NAME: 0, EMAIL: 1 },
}))

const {
  APPLE_SIGN_IN_CANCELED,
  APPLE_SIGN_IN_MISSING_TOKEN,
  appleFirebaseCredential,
  createAppleSignInNonce,
  isAppleSignInCanceled,
  requestAppleIdToken,
} = await import("./apple-oauth")

describe("createAppleSignInNonce", () => {
  afterEach(() => {
    digestStringAsyncMock.mockClear()
    randomUUIDMock.mockClear()
  })

  test("hashes a random nonce with SHA-256 hex for Apple", async () => {
    const nonce = await createAppleSignInNonce()
    expect(nonce).toEqual({ rawNonce: "raw-nonce-uuid", hashedNonce: "hashed:raw-nonce-uuid" })
    expect(digestStringAsyncMock).toHaveBeenCalledTimes(1)
    expect(digestStringAsyncMock).toHaveBeenCalledWith("SHA-256", "raw-nonce-uuid", {
      encoding: "hex",
    })
  })
})

describe("appleFirebaseCredential", () => {
  test("builds an apple.com credential from the id token and raw nonce", () => {
    const credential = appleFirebaseCredential("id-token", "raw-nonce")
    expect(credential.providerId).toBe("apple.com")
    expect(credential.idToken).toBe("id-token")
    expect(JSON.stringify(credential.toJSON())).toContain("raw-nonce")
  })
})

describe("isAppleSignInCanceled", () => {
  test("treats ERR_REQUEST_CANCELED as a silent cancel", () => {
    expect(isAppleSignInCanceled({ code: APPLE_SIGN_IN_CANCELED })).toBe(true)
    expect(isAppleSignInCanceled({ code: "ERR_REQUEST_CANCELED" })).toBe(true)
  })

  test("does not treat other failures as cancel", () => {
    expect(isAppleSignInCanceled({ code: "ERR_REQUEST_UNKNOWN" })).toBe(false)
    expect(isAppleSignInCanceled(new Error("nope"))).toBe(false)
    expect(isAppleSignInCanceled("ERR_REQUEST_CANCELED")).toBe(false)
    expect(isAppleSignInCanceled(null)).toBe(false)
  })
})

describe("requestAppleIdToken", () => {
  afterEach(() => {
    signInAsyncMock.mockReset()
    signInAsyncMock.mockImplementation(async () => ({ identityToken: "apple-id-token" }))
    digestStringAsyncMock.mockClear()
    randomUUIDMock.mockClear()
  })

  test("sends FULL_NAME and EMAIL scopes with the hashed nonce", async () => {
    const result = await requestAppleIdToken()
    expect(result).toEqual({ idToken: "apple-id-token", rawNonce: "raw-nonce-uuid" })
    expect(signInAsyncMock).toHaveBeenCalledTimes(1)
    expect(signInAsyncMock).toHaveBeenCalledWith({
      requestedScopes: [0, 1],
      nonce: "hashed:raw-nonce-uuid",
    })
  })

  test("rejects when Apple returns no identity token", async () => {
    signInAsyncMock.mockImplementation(async () => ({ identityToken: null }))
    const error = await requestAppleIdToken().catch((caught: unknown) => caught)
    expect(error instanceof Error && error.message === APPLE_SIGN_IN_MISSING_TOKEN).toBe(true)
  })

  test("lets ERR_REQUEST_CANCELED reject so the caller can no-op", async () => {
    const canceled = Object.assign(new Error("canceled"), { code: "ERR_REQUEST_CANCELED" })
    signInAsyncMock.mockImplementation(() => Promise.reject(canceled))
    const error = await requestAppleIdToken().catch((caught: unknown) => caught)
    expect(isAppleSignInCanceled(error)).toBe(true)
  })
})
