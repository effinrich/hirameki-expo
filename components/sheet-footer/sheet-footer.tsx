import React, { ReactNode } from "react"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

interface SheetFooterProps {
  children: ReactNode
}

// Pins the sheet's primary action above the home indicator so Done is never
// above the scroll, back at the X.
export function SheetFooter({ children }: SheetFooterProps) {
  const insets = useSafeAreaInsets()

  return (
    <View
      className="px-4 pt-3 gap-3 border-t border-divider bg-canvas"
      style={{ paddingBottom: Math.max(insets.bottom, 16) }}
    >
      {children}
    </View>
  )
}
