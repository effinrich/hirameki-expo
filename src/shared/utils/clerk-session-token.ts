import { getClerkInstance } from "@clerk/expo"

export async function clerkSessionToken(): Promise<string | null> {
  const clerk = getClerkInstance()
  if (!clerk) return null
  return (await clerk.session?.getToken()) ?? null
}
