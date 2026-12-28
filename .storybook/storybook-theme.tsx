import React, { type ReactNode } from "react"
import { View } from "react-native"

import { ThemeRoot } from "../components/theme-root/theme-root"

interface StorybookThemeProps {
  children: ReactNode
}

export function StorybookTheme({ children }: StorybookThemeProps) {
  return (
    <ThemeRoot>
      <View className="bg-canvas p-4 min-h-[240px]">{children}</View>
    </ThemeRoot>
  )
}
