import { signOutFirebase } from "./firebase"

export { friendlySignInError } from "./auth-errors"

export async function signOutUser(): Promise<void> {
  await signOutFirebase()
}
