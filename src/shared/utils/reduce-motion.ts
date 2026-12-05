export function isReduceMotionPreferred(
  media: { matchMedia?: (query: string) => { matches: boolean } } | undefined = globalThis,
): boolean {
  if (!media?.matchMedia) return false
  return media.matchMedia("(prefers-reduced-motion: reduce)").matches
}
