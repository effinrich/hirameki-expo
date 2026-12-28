export type ClerkGetToken = (options?: { skipCache?: boolean }) => Promise<string | null>

export type ClerkSetActive = (params: { session: string }) => Promise<unknown>

export type SignOutLatch = { current: boolean }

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

export function releaseSignOutLatch(
  signingOut: SignOutLatch,
  clerkLoaded: boolean,
  clerkSignedIn: boolean,
): void {
  if (clerkLoaded && !clerkSignedIn) signingOut.current = false
}

export async function remintIfNeeded(input: {
  clerkLoaded: boolean
  clerkSignedIn: boolean
  hasFirebaseUser: boolean
  signingOut: SignOutLatch
  getToken: ClerkGetToken
  exchange: (token: string) => Promise<void>
}): Promise<boolean> {
  releaseSignOutLatch(input.signingOut, input.clerkLoaded, input.clerkSignedIn)
  if (
    !shouldMintFirebaseSession({
      clerkLoaded: input.clerkLoaded,
      clerkSignedIn: input.clerkSignedIn,
      hasFirebaseUser: input.hasFirebaseUser,
      signingOut: input.signingOut.current,
    })
  ) {
    return false
  }
  const token = await input.getToken({ skipCache: true })
  if (!token || input.signingOut.current) return false
  await input.exchange(token)
  return true
}

export async function activateClerkSessionThenMint(input: {
  createdSessionId: string | null | undefined
  setActive?: ClerkSetActive | unknown
  getToken: ClerkGetToken
  exchange: (token: string) => Promise<void>
  sessionActive?: boolean
  signingOut?: SignOutLatch
}): Promise<boolean> {
  if (input.createdSessionId) {
    if (typeof input.setActive === "function") {
      await input.setActive({ session: input.createdSessionId })
    }
  } else if (!input.sessionActive) {
    return false
  }
  if (input.signingOut) input.signingOut.current = false
  const token = await input.getToken({ skipCache: true })
  if (!token) throw new Error("Clerk session did not return a token")
  await input.exchange(token)
  return true
}

export async function signOutClerkThenFirebase(input: {
  signingOut: SignOutLatch
  clerkSignOut: () => Promise<void>
  firebaseSignOut: () => Promise<void>
}): Promise<void> {
  input.signingOut.current = true
  try {
    await input.clerkSignOut()
  } catch (error) {
    input.signingOut.current = false
    throw error
  }
  await input.firebaseSignOut()
}
