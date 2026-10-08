import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose"
import firebaseConfig from "../firebase-applet-config.json"

// Google's public JWKS for Firebase Auth ID tokens. No service-account secret.
const FIREBASE_JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"

let remoteJwks: JWTVerifyGetKey | null = null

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
  const { payload } = await jwtVerify(token, options.jwks ?? defaultJwks(), {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
    currentDate: options.currentDate,
  })
  if (!payload.sub) {
    throw new Error("Firebase ID token is missing a subject")
  }
  return payload.sub
}
