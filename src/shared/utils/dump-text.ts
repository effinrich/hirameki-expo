// Same rule that disables Break it down until there is something to sort.
export function hasEnoughDumpText(text: string): boolean {
  return text.trim().length > 0
}
