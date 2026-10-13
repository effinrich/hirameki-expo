import * as Notifications from "expo-notifications"
import { useEffect, useRef, useState } from "react"
import { Platform } from "react-native"

import { logError } from "../../src/shared/utils/logger"
import * as Haptics from "../../utils/haptics"
import { NotificationPermissionState } from "./types"
import { focusStartMode, parseFocusSeconds, permissionStateFrom } from "./utils"

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

// Reads the permission without prompting; only `request` shows the system alert.
function useNotificationPermission() {
  const [state, setState] = useState<NotificationPermissionState>(
    Platform.OS === "web" ? "denied" : "checking",
  )

  useEffect(() => {
    if (Platform.OS === "web") return undefined
    let cancelled = false
    Notifications.getPermissionsAsync()
      .then((response) => {
        if (!cancelled) setState(permissionStateFrom(response))
      })
      .catch((error) => {
        logError("Failed to read notification permission:", error)
        if (!cancelled) setState("denied")
      })
    return () => {
      cancelled = true
    }
  }, [])

  const request = async () => {
    try {
      setState(permissionStateFrom(await Notifications.requestPermissionsAsync()))
    } catch (error) {
      logError("Failed to request notification permission:", error)
      setState("denied")
    }
  }

  return { state, request }
}

// Countdown plus a local push notification scheduled for when the sprint ends
export function useFocusTimer(
  title: string | undefined,
  minutes: string | undefined,
  hasTask: boolean,
) {
  const permission = useNotificationPermission()
  const startMode = focusStartMode(permission.state, hasTask)
  const notificationIdRef = useRef<string | null>(null)
  const secondsRemainingRef = useRef(parseFocusSeconds(minutes))

  const [secondsRemaining, setSecondsRemaining] = useState(parseFocusSeconds(minutes))
  const [hasStarted, setHasStarted] = useState(false)
  const [isRunning, setIsRunning] = useState(false)
  useEffect(() => {
    secondsRemainingRef.current = secondsRemaining
  }, [secondsRemaining])

  useEffect(() => {
    if (hasStarted || startMode !== "auto") return
    setSecondsRemaining(parseFocusSeconds(minutes))
    setHasStarted(true)
    setIsRunning(true)
  }, [hasStarted, startMode, minutes])

  // A step deleted mid-sprint stops its countdown, which also cancels the notification.
  useEffect(() => {
    if (!hasTask) setIsRunning(false)
  }, [hasTask])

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
      if (cancelled || secondsRemainingRef.current <= 0 || permission.state !== "granted") return

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Time is up! ⚡",
          body: `Your focus sprint "${title ?? "your next step"}" is complete. Claim your dopamine!`,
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
      logError("Failed to update focus notification:", error)
    })

    return () => {
      cancelled = true
    }
  }, [isRunning, title, permission.state])

  useEffect(() => {
    return () => {
      if (notificationIdRef.current) {
        Notifications.cancelScheduledNotificationAsync(notificationIdRef.current).catch((error) => {
          logError("Failed to cancel focus notification:", error)
        })
      }
    }
  }, [])

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null
    if (isRunning && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1)
      }, 1000)
    } else if (secondsRemaining === 0) {
      setIsRunning(false)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, secondsRemaining])

  // Before the first run, Start asks for permission; the answer flips startMode to "auto".
  const toggleRunning = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    if (hasStarted) setIsRunning(!isRunning)
    else if (startMode === "ask-first") void permission.request()
  }

  return {
    secondsRemaining,
    isRunning,
    hasStarted,
    needsPermission: startMode === "ask-first",
    toggleRunning,
  }
}
