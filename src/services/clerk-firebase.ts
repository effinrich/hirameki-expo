import { asRecord, optionalString } from "../shared/utils/unknown"

import { resolveWebApiUrl } from "./api-url"
import { signInWithFirebaseCustomToken } from "./firebase"

export async function exchangeClerkSession(clerkToken: string): Promise<void> {
  const response = await fetch(resolveWebApiUrl("/api/firebase-session"), {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${clerkToken}`,
    },
  })
  if (!response.ok) {
    throw new Error(`Firebase session mint failed (${response.status})`)
  }
  const payload = asRecord(await response.json())
  const customToken = optionalString(payload.customToken)
  if (!customToken) throw new Error("Firebase session mint did not return a custom token")
  await signInWithFirebaseCustomToken(customToken)
}
