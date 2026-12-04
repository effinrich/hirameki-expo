import { logWarn } from "./logger"
import { isReduceMotionPreferred } from "./reduce-motion"

export async function celebrateIfAllowed(fire: () => unknown): Promise<void> {
  try {
    if (isReduceMotionPreferred()) return
    await Promise.resolve(fire())
  } catch (error) {
    logWarn("Confetti failed:", error)
  }
}
