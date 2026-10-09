export function logError(...args: Parameters<typeof console.error>): void {
  // oxlint-disable-next-line no-console
  console.error(...args)
}

export function logWarn(...args: Parameters<typeof console.warn>): void {
  // oxlint-disable-next-line no-console
  console.warn(...args)
}

export function logInfo(...args: Parameters<typeof console.info>): void {
  // oxlint-disable-next-line no-console
  console.info(...args)
}
