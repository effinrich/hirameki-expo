import { useColorScheme } from "react-native"

import { colorSchemeName } from "../theme/color-scheme"
import { palettes, type Palette } from "../theme/palettes"

export function useThemeColors(): Palette {
  return palettes[colorSchemeName(useColorScheme())]
}
