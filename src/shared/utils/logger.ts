export function logError(...args: Parameters<typeof console.error>): void {
  // oxlint-disable-next-line no-console
  console.error(...args)
}

export function logWarn(...args: Parameters<typeof console.warn>): void {
  // oxlint-disable-next-line no-console
  console.warn(...args)
}
