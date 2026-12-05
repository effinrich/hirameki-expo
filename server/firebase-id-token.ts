import { type JWTVerifyGetKey, createRemoteJWKSet, jwtVerify } from "jose"

import firebaseConfig from "../firebase-applet-config.json"

// Google's public JWKS for Firebase Auth ID tokens. No service-account secret.
const FIREBASE_JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"

let remoteJwks: JWTVerifyGetKey | null = null

export class FirebaseSigningKeyUnavailableError extends Error {
  constructor(cause?: unknown) {
    super("Firebase signing keys are temporarily unavailable", { cause })
    this.name = "FirebaseSigningKeyUnavailableError"
  }
}

function isSigningKeyAvailabilityError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) return false
  return error.code === "ERR_JWKS_FETCH" || error.code === "ERR_JWKS_TIMEOUT"
}

function defaultJwks(): JWTVerifyGetKey {
  if (!remoteJwks) {
    remoteJwks = createRemoteJWKSet(new URL(FIREBASE_JWKS_URL))
  }
  return remoteJwks
}

export interface VerifyFirebaseIdTokenOptions {
  jwks?: JWTVerifyGetKey
  projectId?: string
  currentDate?: Date
}

export async function verifyFirebaseIdToken(
  token: string,
  options: VerifyFirebaseIdTokenOptions = {},
): Promise<string> {
  const projectId = options.projectId ?? firebaseConfig.projectId
  let uid: string | undefined
  try {
    uid = (
      await jwtVerify(token, options.jwks ?? defaultJwks(), {
        issuer: `https://securetoken.google.com/${projectId}`,
        audience: projectId,
        currentDate: options.currentDate,
      })
    ).payload.sub
  } catch (error) {
    if (isSigningKeyAvailabilityError(error)) throw new FirebaseSigningKeyUnavailableError(error)
    throw error
  }
  if (!uid) {
    throw new Error("Firebase ID token is missing a subject")
  }
  return uid
}
