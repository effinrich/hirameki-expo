import firebaseConfig from "../firebase-applet-config.json"
import {
  clerkIssuerFromKey,
  clerkSettings,
  hiraEnvironment,
} from "../src/shared/utils/clerk-config"

export class AuthMintMisconfiguredError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "AuthMintMisconfiguredError"
  }
}

function required(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new AuthMintMisconfiguredError(`${name} is not set`)
  return value
}

// Clerk's issuer and origins are public. They come from clerk-public-config.json
// for HIRA_ENV; the CLERK_* variables only fill in what that file leaves blank.
function committedClerkSettings() {
  return clerkSettings(hiraEnvironment(process.env.HIRA_ENV))
}

function committedClerkIssuer(): string | null {
  return clerkIssuerFromKey(committedClerkSettings().publishableKey)
}

export function clerkIssuer(): string {
  const issuer = committedClerkIssuer() ?? process.env.CLERK_ISSUER?.trim()
  if (issuer) return issuer.replace(/\/$/, "")
  const jwks = process.env.CLERK_JWKS_URL?.trim()
  if (!jwks) throw new AuthMintMisconfiguredError("CLERK_ISSUER or CLERK_JWKS_URL is not set")
  return jwks.replace(/\/\.well-known\/jwks\.json$/i, "").replace(/\/$/, "")
}

export function clerkJwksUrl(): string {
  const explicit = committedClerkIssuer() ? undefined : process.env.CLERK_JWKS_URL?.trim()
  if (explicit) return explicit
  return `${clerkIssuer()}/.well-known/jwks.json`
}

export function clerkAuthorizedParties(): string[] {
  const committed = committedClerkSettings().authorizedParties
  if (committed.length > 0) return committed
  const parts = required("CLERK_AUTHORIZED_PARTIES")
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
  if (parts.length === 0) {
    throw new AuthMintMisconfiguredError("CLERK_AUTHORIZED_PARTIES is not set")
  }
  return parts
}

export function assertFirebaseMintConfigured(): void {
  firebaseSaClientEmail()
  firebaseSaPrivateKey()
}

export function firebaseSaClientEmail(): string {
  return required("FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL")
}

export function firebaseSaPrivateKey(): string {
  return required("FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY")
    .replace(/^["']|["']$/g, "")
    .replaceAll("\\n", "\n")
}

export function firebaseProjectId(): string {
  return process.env.FIREBASE_SERVICE_ACCOUNT_PROJECT_ID?.trim() || firebaseConfig.projectId
}
