import { Accelerometer } from "expo-sensors"
import { useEffect, useRef } from "react"
import { Platform } from "react-native"

import { logWarn } from "../src/shared/utils/logger"
import {
  SHAKE_UPDATE_INTERVAL_MS,
  isShakeSample,
  shouldEmitShake,
} from "../src/shared/utils/shake"

// Native-only. Web is a no-op so the same hook can sit in the app shell.
export function useShakeToUndo(onShake: () => void) {
  const onShakeRef = useRef(onShake)

  useEffect(() => {
    onShakeRef.current = onShake
  }, [onShake])

  useEffect(() => {
    if (Platform.OS === "web") return () => {}

    let cancelled = false
    let subscription: { remove: () => void } | undefined
    let lastShakeAt = 0

    const subscribe = async () => {
      try {
        const available = await Accelerometer.isAvailableAsync()
        if (cancelled || !available) return
        Accelerometer.setUpdateInterval(SHAKE_UPDATE_INTERVAL_MS)
        subscription = Accelerometer.addListener(({ x, y, z }) => {
          const now = Date.now()
          if (
            !shouldEmitShake({
              shaking: isShakeSample(x, y, z),
              lastShakeAt,
              now,
            })
          ) {
            return
          }
          lastShakeAt = now
          onShakeRef.current()
        })
        if (cancelled) {
          subscription.remove()
          subscription = undefined
        }
      } catch (error) {
        logWarn("Accelerometer subscribe failed:", error)
      }
    }

    void subscribe()

    return () => {
      cancelled = true
      subscription?.remove()
    }
  }, [])
}
