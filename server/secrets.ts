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

export function clerkSecretKey(): string {
  return required("CLERK_SECRET_KEY")
}

export function clerkIssuer(): string | undefined {
  const issuer = process.env.CLERK_ISSUER?.trim()
  if (issuer) return issuer.replace(/\/$/, "")
  const jwks = process.env.CLERK_JWKS_URL?.trim()
  if (!jwks) return undefined
  return jwks.replace(/\/\.well-known\/jwks\.json$/i, "").replace(/\/$/, "")
}

export function clerkJwksUrl(): string {
  const explicit = process.env.CLERK_JWKS_URL?.trim()
  if (explicit) return explicit
  const issuer = clerkIssuer()
  if (!issuer) throw new AuthMintMisconfiguredError("CLERK_JWKS_URL or CLERK_ISSUER is not set")
  return `${issuer}/.well-known/jwks.json`
}

export function clerkAuthorizedParties(): string[] {
  const raw = process.env.CLERK_AUTHORIZED_PARTIES?.trim()
  if (!raw) return []
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
}

export function firebaseSaClientEmail(): string {
  return required("FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL")
}

export function firebaseSaPrivateKey(): string {
  return required("FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY").replaceAll("\\n", "\n")
}

export function firebaseProjectId(): string {
  return process.env.FIREBASE_SERVICE_ACCOUNT_PROJECT_ID?.trim() || firebaseConfig.projectId
}
