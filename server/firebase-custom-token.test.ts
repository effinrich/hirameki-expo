import { describe, expect, test } from "bun:test"
import { exportPKCS8, generateKeyPair, jwtVerify } from "jose"

import { signFirebaseCustomToken } from "./firebase-custom-token"

const CLIENT_EMAIL = "firebase-adminsdk@auth-synth-503906.iam.gserviceaccount.com"

describe("signFirebaseCustomToken", () => {
  test("signs an RS256 custom token with Identity Toolkit claims", async () => {
    const { publicKey, privateKey } = await generateKeyPair("RS256", { extractable: true })
    const pem = await exportPKCS8(privateKey)
    const token = await signFirebaseCustomToken({
      uid: "user_abc",
      clientEmail: CLIENT_EMAIL,
      privateKeyPem: pem,
      now: new Date("2026-01-01T00:00:00Z"),
    })
    const issued = new Date("2026-01-01T00:00:00Z")
    const { payload, protectedHeader } = await jwtVerify(token, publicKey, {
      issuer: CLIENT_EMAIL,
      audience:
        "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
      currentDate: issued,
    })
    expect(protectedHeader.alg).toBe("RS256")
    expect(payload.sub).toBe(CLIENT_EMAIL)
    expect(payload.uid).toBe("user_abc")
    expect(typeof payload.exp).toBe("number")
    if (typeof payload.iat !== "number" || typeof payload.exp !== "number") {
      throw new Error("expected iat and exp")
    }
    expect(payload.exp - payload.iat).toBeLessThanOrEqual(3600)
    expect(payload.exp - payload.iat).toBeGreaterThan(0)
  })
})
