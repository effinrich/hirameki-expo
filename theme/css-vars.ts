import { vars } from "nativewind"

import type { Palette } from "./palettes"

export function paletteVars(palette: Palette) {
  const tokens: Record<string, string> = {}
  for (const [key, value] of Object.entries(palette)) {
    tokens[`--color-${key}`] = value
  }
  return vars(tokens)
}
