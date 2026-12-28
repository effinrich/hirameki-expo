import { verifyClerkSessionToken } from "./clerk-session"
import { signFirebaseCustomToken } from "./firebase-custom-token"
import { firebaseSaClientEmail, firebaseSaPrivateKey } from "./secrets"

export interface MintFirebaseSessionDeps {
  verifyClerk?: (token: string) => Promise<string>
  signCustomToken?: (uid: string) => Promise<string>
}

export async function mintFirebaseCustomToken(
  clerkSessionToken: string,
  deps: MintFirebaseSessionDeps = {},
): Promise<string> {
  const verify = deps.verifyClerk ?? verifyClerkSessionToken
  const uid = await verify(clerkSessionToken)
  if (deps.signCustomToken) return deps.signCustomToken(uid)
  return signFirebaseCustomToken({
    uid,
    clientEmail: firebaseSaClientEmail(),
    privateKeyPem: firebaseSaPrivateKey(),
  })
}
