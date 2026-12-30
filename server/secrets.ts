import firebaseConfig from "../firebase-applet-config.json"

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

export function clerkIssuer(): string {
  const issuer = process.env.CLERK_ISSUER?.trim()
  if (issuer) return issuer.replace(/\/$/, "")
  const jwks = process.env.CLERK_JWKS_URL?.trim()
  if (!jwks) throw new AuthMintMisconfiguredError("CLERK_ISSUER or CLERK_JWKS_URL is not set")
  return jwks.replace(/\/\.well-known\/jwks\.json$/i, "").replace(/\/$/, "")
}

export function clerkJwksUrl(): string {
  const explicit = process.env.CLERK_JWKS_URL?.trim()
  if (explicit) return explicit
  return `${clerkIssuer()}/.well-known/jwks.json`
}

export function clerkAuthorizedParties(): string[] {
  const parts = required("CLERK_AUTHORIZED_PARTIES")
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
  if (parts.length === 0) {
    throw new AuthMintMisconfiguredError("CLERK_AUTHORIZED_PARTIES is not set")
  }
  return parts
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
