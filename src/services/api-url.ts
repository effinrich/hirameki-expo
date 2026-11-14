export function resolveWebApiUrl(
  path: string,
  baseUrl: string | undefined = process.env.EXPO_PUBLIC_API_BASE_URL,
): string {
  const prefix = baseUrl?.replace(/\/$/, "") ?? ""
  return `${prefix}${path}`
}
