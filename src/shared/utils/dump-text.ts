// Same rule that used to surface "Type or speak a few thoughts first."
export function hasEnoughDumpText(text: string): boolean {
  return text.trim().length > 0
}
