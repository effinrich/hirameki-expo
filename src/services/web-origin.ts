export function resolveWebOrigin(
  envUrl: string | undefined = process.env.EXPO_PUBLIC_APP_URL,
  locationOrigin: string | undefined = typeof window === "undefined"
    ? undefined
    : window.location.origin,
): string | undefined {
  const fromEnv = envUrl?.trim().replace(/\/$/, "")
  if (fromEnv) return fromEnv
  const fromLocation = locationOrigin?.trim().replace(/\/$/, "")
  return fromLocation || undefined
}
