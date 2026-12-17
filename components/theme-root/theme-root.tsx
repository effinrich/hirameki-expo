import React, { ReactNode } from "react"
import { useColorScheme, View } from "react-native"

import { colorSchemeName } from "../../theme/color-scheme"
import { paletteVars } from "../../theme/css-vars"
import { palettes } from "../../theme/palettes"

interface ThemeRootProps {
  children: ReactNode
}

// Sets NativeWind CSS variables from the active scheme so `bg-canvas` / `text-primary`
// follow light and dark. JS color reads go through `useThemeColors`.
export function ThemeRoot({ children }: ThemeRootProps) {
  const palette = palettes[colorSchemeName(useColorScheme())]

  return (
    <View style={paletteVars(palette)} className="flex-1">
      {children}
    </View>
  )
}
