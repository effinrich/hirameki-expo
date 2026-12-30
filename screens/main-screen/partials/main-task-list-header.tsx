import React, { ReactNode } from "react"
import { View } from "react-native"

export function MainTaskListHeader({ children }: { children: ReactNode }) {
  return <View className="gap-5 pb-3">{children}</View>
}
