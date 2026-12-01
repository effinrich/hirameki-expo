import { logError } from "../src/shared/utils/logger"

export const GEMINI_LOCATION_UNSUPPORTED =
  "Untangle's AI isn't available from this region right now. Please try again in a moment."

export function isGeminiLocationUnsupported(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /user location is not supported/i.test(message)
}

export function responseForGeminiError(error: unknown): Response | null {
  if (!isGeminiLocationUnsupported(error)) return null
  logError("Gemini rejected the request: user location is not supported", error)
  return Response.json({ error: GEMINI_LOCATION_UNSUPPORTED }, { status: 503 })
}
