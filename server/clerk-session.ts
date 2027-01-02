import { type JWTVerifyGetKey, createRemoteJWKSet, jwtVerify } from "jose"

import { asRecord, optionalString } from "../src/shared/utils/unknown"

import {
  AuthMintMisconfiguredError,
  clerkAuthorizedParties,
  clerkIssuer,
  clerkJwksUrl,
} from "./secrets"

export class ClerkSigningKeyUnavailableError extends Error {
  constructor(cause?: unknown) {
    super("Clerk signing keys are temporarily unavailable", { cause })
    this.name = "ClerkSigningKeyUnavailableError"
  }
}

export class ClerkSessionInvalidError extends Error {
  constructor(message = "Clerk session is invalid") {
    super(message)
    this.name = "ClerkSessionInvalidError"
  }
}

function isSigningKeyAvailabilityError(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) return false
  return error.code === "ERR_JWKS_FETCH" || error.code === "ERR_JWKS_TIMEOUT"
}

let cachedJwks: { url: string; keys: JWTVerifyGetKey } | null = null

function defaultJwks(): JWTVerifyGetKey {
  const url = clerkJwksUrl()
  if (cachedJwks?.url !== url) {
    cachedJwks = { url, keys: createRemoteJWKSet(new URL(url)) }
  }
  return cachedJwks.keys
}

export interface VerifyClerkSessionOptions {
  jwks?: JWTVerifyGetKey
  issuer?: string
  authorizedParties?: string[]
  currentDate?: Date
}

export async function verifyClerkSessionToken(
  token: string,
  options: VerifyClerkSessionOptions = {},
): Promise<string> {
  const issuer = options.issuer ?? clerkIssuer()
  const allowed = options.authorizedParties ?? clerkAuthorizedParties()
  if (allowed.length === 0) {
    throw new AuthMintMisconfiguredError("CLERK_AUTHORIZED_PARTIES is not set")
  }

  let payload
  try {
    payload = (
      await jwtVerify(token, options.jwks ?? defaultJwks(), {
        issuer,
        algorithms: ["RS256"],
        clockTolerance: 5,
        currentDate: options.currentDate,
      })
    ).payload
  } catch (error) {
    if (error instanceof AuthMintMisconfiguredError) throw error
    if (isSigningKeyAvailabilityError(error)) throw new ClerkSigningKeyUnavailableError(error)
    throw new ClerkSessionInvalidError()
  }

  const uid = optionalString(payload.sub)
  if (!uid) throw new ClerkSessionInvalidError("Clerk session is missing a subject")

  // Native API tokens may omit azp when Origin is empty. Clerk:
  // "If the azp claim doesn't exist, you can skip this step."
  // https://clerk.com/docs/guides/sessions/manual-jwt-verification
  const azp = optionalString(asRecord(payload).azp)
  if (azp && !allowed.includes(azp)) {
    throw new ClerkSessionInvalidError("Clerk session authorized party is not allowed")
  }

  return uid
}
