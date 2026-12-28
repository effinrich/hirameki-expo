import { asRecord, optionalString } from "../src/shared/utils/unknown"

import { postClerkBearer } from "./api-client"
import { signInWithFirebaseCustomToken } from "./firebase"

export async function exchangeClerkSession(clerkToken: string): Promise<void> {
  const payload = asRecord(await postClerkBearer("/api/firebase-session", clerkToken))
  const customToken = optionalString(payload.customToken)
  if (!customToken) throw new Error("Firebase session mint did not return a custom token")
  await signInWithFirebaseCustomToken(customToken)
}
