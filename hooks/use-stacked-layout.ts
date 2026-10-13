import { useWindowDimensions } from "react-native"

// From the first accessibility text size up, side-by-side layouts stack so text keeps the
// full width instead of wrapping a word per line.
const STACKED_FONT_SCALE = 1.5

export function useStackedLayout(): boolean {
  return useWindowDimensions().fontScale >= STACKED_FONT_SCALE
}
