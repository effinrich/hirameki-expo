import { AccessibilityInfo } from "react-native"

import { logWarn } from "../src/shared/utils/logger"

import { notifyNativeConfetti } from "./confetti-bus"

export async function celebrateIfAllowed(): Promise<void> {
  try {
    if (await AccessibilityInfo.isReduceMotionEnabled()) return
    notifyNativeConfetti()
  } catch (error) {
    logWarn("Confetti failed:", error)
  }
}
