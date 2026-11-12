function originFrom(raw: string | undefined): string | undefined {
  const trimmed = raw?.trim()
  if (!trimmed) return undefined
  try {
    return new URL(trimmed).origin
  } catch {
    return undefined
  }
}

export function resolveWebOrigin(
  envUrl: string | undefined = process.env.EXPO_PUBLIC_APP_URL,
  locationOrigin: string | undefined = typeof window === "undefined"
    ? undefined
    : window.location.origin,
): string | undefined {
  return originFrom(envUrl) ?? originFrom(locationOrigin)
}
