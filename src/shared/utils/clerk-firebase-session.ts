export type ClerkGetToken = (options?: { skipCache?: boolean }) => Promise<string | null>

export type ClerkSetActive = (params: { session: string }) => Promise<unknown>

export function isAppleSignInPlatform(os: string): boolean {
  return os === "ios"
}

export function shouldMintFirebaseSession(input: {
  clerkLoaded: boolean
  clerkSignedIn: boolean
  hasFirebaseUser: boolean
  signingOut: boolean
}): boolean {
  return (
    input.clerkLoaded && input.clerkSignedIn && !input.hasFirebaseUser && !input.signingOut
  )
}

export async function activateClerkSessionThenMint(input: {
  createdSessionId: string | null | undefined
  setActive?: ClerkSetActive | unknown
  getToken: ClerkGetToken
  exchange: (token: string) => Promise<void>
}): Promise<boolean> {
  if (!input.createdSessionId) return false
  if (typeof input.setActive === "function") {
    await input.setActive({ session: input.createdSessionId })
  }
  const token = await input.getToken({ skipCache: true })
  if (!token) throw new Error("Clerk session did not return a token")
  await input.exchange(token)
  return true
}

export async function signOutClerkThenFirebase(input: {
  signingOut: { current: boolean }
  clerkSignOut: () => Promise<void>
  firebaseSignOut: () => Promise<void>
}): Promise<void> {
  input.signingOut.current = true
  try {
    await input.clerkSignOut()
    await input.firebaseSignOut()
  } finally {
    input.signingOut.current = false
  }
}
