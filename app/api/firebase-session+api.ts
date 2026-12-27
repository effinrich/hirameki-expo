import { ClerkSigningKeyUnavailableError } from "../../server/clerk-session"
import { mintFirebaseCustomToken } from "../../server/mint-firebase-session"
import { AuthMintMisconfiguredError } from "../../server/secrets"

function jsonError(error: string, status: number): Response {
  return Response.json({ error }, { status })
}

function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization")
  if (!header) return null
  const match = /^Bearer\s+(\S+)/i.exec(header)
  return match?.[1] ?? null
}

export async function handleFirebaseSession(
  request: Request,
  mint: (token: string) => Promise<string> = mintFirebaseCustomToken,
): Promise<Response> {
  const token = bearerToken(request)
  if (!token) {
    return jsonError("Sign in to use AI", 401)
  }

  try {
    const customToken = await mint(token)
    return Response.json({ customToken })
  } catch (error) {
    if (
      error instanceof ClerkSigningKeyUnavailableError ||
      error instanceof AuthMintMisconfiguredError
    ) {
      return jsonError("Authentication service is temporarily unavailable. Please try again.", 503)
    }
    return jsonError("Sign in to use AI", 401)
  }
}

export async function POST(request: Request): Promise<Response> {
  return handleFirebaseSession(request)
}
