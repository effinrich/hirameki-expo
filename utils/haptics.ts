import * as ExpoHaptics from "expo-haptics"
import { Platform } from "react-native"

import { logWarn } from "../src/shared/utils/logger"

export { ImpactFeedbackStyle, NotificationFeedbackType } from "expo-haptics"

export const impactAsync = async (
  style: ExpoHaptics.ImpactFeedbackStyle = ExpoHaptics.ImpactFeedbackStyle.Medium,
): Promise<void> => {
  if (Platform.OS === "web") return
  try {
    await ExpoHaptics.impactAsync(style)
  } catch (error) {
    logWarn("Haptics impactAsync error:", error)
  }
}

export const notificationAsync = async (
  type: ExpoHaptics.NotificationFeedbackType = ExpoHaptics.NotificationFeedbackType.Success,
): Promise<void> => {
  if (Platform.OS === "web") return
  try {
    await ExpoHaptics.notificationAsync(type)
  } catch (error) {
    logWarn("Haptics notificationAsync error:", error)
  }
}

export const selectionAsync = async (): Promise<void> => {
  if (Platform.OS === "web") return
  try {
    await ExpoHaptics.selectionAsync()
  } catch (error) {
    logWarn("Haptics selectionAsync error:", error)
  }
}
