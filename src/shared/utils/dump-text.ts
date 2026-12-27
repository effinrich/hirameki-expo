export const MIN_DUMP_TEXT_LENGTH = 5

export function hasEnoughDumpText(text: string): boolean {
  return text.trim().length >= MIN_DUMP_TEXT_LENGTH
}
