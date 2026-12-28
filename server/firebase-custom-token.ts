import { SignJWT, importPKCS8 } from "jose"

const CUSTOM_TOKEN_AUDIENCE =
  "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit"
const CUSTOM_TOKEN_TTL_SECONDS = 55 * 60

export interface SignFirebaseCustomTokenInput {
  uid: string
  clientEmail: string
  privateKeyPem: string
  now?: Date
}

export async function signFirebaseCustomToken(
  input: SignFirebaseCustomTokenInput,
): Promise<string> {
  const issuedAt = Math.floor((input.now ?? new Date()).getTime() / 1000)
  const key = await importPKCS8(input.privateKeyPem, "RS256")
  return new SignJWT({ uid: input.uid })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(input.clientEmail)
    .setSubject(input.clientEmail)
    .setAudience(CUSTOM_TOKEN_AUDIENCE)
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + CUSTOM_TOKEN_TTL_SECONDS)
    .sign(key)
}
