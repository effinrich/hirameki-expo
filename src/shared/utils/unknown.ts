export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {}
}

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

export function stringOr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.length > 0 ? value : fallback
}

export function optionalString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined
}

export function optionalNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined
}

export function pickLiteral<const T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  if (typeof value !== "string") return fallback
  for (const option of allowed) {
    if (option === value) return option
  }
  return fallback
}

export function matchLiteral<const T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  if (typeof value !== "string") return undefined
  for (const option of allowed) {
    if (option === value) return option
  }
  return undefined
}

export function errorStatus(error: unknown): number | undefined {
  if (!isRecord(error)) return undefined
  return typeof error.status === "number" ? error.status : undefined
}
