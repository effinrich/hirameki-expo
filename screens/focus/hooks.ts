import { useEffect, useRef, useState } from "react"
import * as Notifications from "expo-notifications"
import { Platform } from "react-native"

import { clampFocusSeconds } from "../../src/shared/utils/focus-minutes"
import * as Haptics from "../../utils/haptics"

import { parseFocusSeconds } from "./utils"

// Module-load handler must not run during Expo web SSR (Platform.OS is "web" there).
if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  })
}

// Countdown plus a gentle end-of-sprint nudge. Nothing runs (and no permission ask) until start().
export function useFocusTimer(title: string | undefined, minutes: string | undefined) {
  const notificationIdRef = useRef<string | null>(null)
  const secondsRemainingRef = useRef(parseFocusSeconds(minutes))

  const parsedSeconds = parseFocusSeconds(minutes)
  const [secondsRemaining, setSecondsRemaining] = useState(parsedSeconds)
  const [isRunning, setIsRunning] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [addedMinutes, setAddedMinutes] = useState(0)
  const [sourceMinutes, setSourceMinutes] = useState(minutes)
  if (!hasStarted && sourceMinutes !== minutes) {
    setSourceMinutes(minutes)
    setSecondsRemaining(parsedSeconds)
  }
  useEffect(() => {
    secondsRemainingRef.current = secondsRemaining
  }, [secondsRemaining])

  if (isRunning && secondsRemaining === 0) {
    setIsRunning(false)
  }

  useEffect(() => {
    let cancelled = false

    const updateScheduledNotification = async () => {
      if (Platform.OS === "web") return

      if (!isRunning) {
        if (secondsRemainingRef.current > 0 && notificationIdRef.current) {
          await Notifications.cancelScheduledNotificationAsync(notificationIdRef.current)
        }
        notificationIdRef.current = null
        return
      }

      if (notificationIdRef.current) {
        await Notifications.cancelScheduledNotificationAsync(notificationIdRef.current)
      }
      if (cancelled || secondsRemainingRef.current <= 0) return

      const { status: existingStatus } = await Notifications.getPermissionsAsync()
      const status =
        existingStatus === "granted"
          ? existingStatus
          : (await Notifications.requestPermissionsAsync()).status
      if (cancelled || status !== "granted") return

      // Nudge, not alarm — friendly copy for ADHD time blindness (Gravitywell / dubbii).
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Sprint nudge",
          body: `Time's soft stop for "${title ?? "your next step"}". Finish when you're ready.`,
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: secondsRemainingRef.current,
        },
      })
      if (cancelled) {
        await Notifications.cancelScheduledNotificationAsync(notificationId)
        return
      }
      notificationIdRef.current = notificationId
    }

    updateScheduledNotification().catch((error) => {
      console.error("Failed to update focus notification:", error)
    })

    return () => {
      cancelled = true
    }
  }, [isRunning, title, addedMinutes])

  useEffect(() => {
    return () => {
      if (notificationIdRef.current) {
        Notifications.cancelScheduledNotificationAsync(notificationIdRef.current).catch((error) => {
          console.error("Failed to cancel focus notification:", error)
        })
      }
    }
  }, [])

  useEffect(() => {
    if (!isRunning || secondsRemaining <= 0) return undefined
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(interval)
  }, [isRunning, secondsRemaining])

  useEffect(() => {
    if (!hasStarted || secondsRemaining !== 0) return
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
  }, [hasStarted, secondsRemaining])

  const start = () => {
    setHasStarted(true)
    setIsRunning(true)
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  }

  const toggleRunning = () => {
    setIsRunning(!isRunning)
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  }

  const addMinutes = (mins: number) => {
    setSecondsRemaining((prev) => clampFocusSeconds(prev + mins * 60))
    setAddedMinutes((prev) => prev + mins)
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
  }

  return {
    secondsRemaining,
    isRunning,
    setIsRunning,
    hasStarted,
    start,
    toggleRunning,
    addMinutes,
  }
}
