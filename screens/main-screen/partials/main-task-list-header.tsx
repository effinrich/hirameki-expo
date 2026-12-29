import React, { ReactNode } from "react"
import { View } from "react-native"

export function MainTaskListHeader({ children }: { children: ReactNode }) {
  return <View className="gap-8 pb-4">{children}</View>
}
