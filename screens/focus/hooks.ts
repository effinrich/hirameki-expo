import { useCallback, useEffect, useRef, useState } from "react"
import { Platform } from "react-native"
import * as Notifications from "expo-notifications"
import * as Haptics from "../../utils/haptics"
import { UNDO_WINDOW_MS } from "./consts"
import { ClaimCommitReason } from "./types"
import { parseFocusSeconds } from "./utils"

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

// Countdown plus a local push notification scheduled for when the sprint ends.
// Nothing runs (and no notification permission is asked) until an explicit start().
export function useFocusTimer(title: string | undefined, minutes: string | undefined) {
  const notificationIdRef = useRef<string | null>(null)
  const secondsRemainingRef = useRef(parseFocusSeconds(minutes))

  const [secondsRemaining, setSecondsRemaining] = useState(parseFocusSeconds(minutes))
  const [isRunning, setIsRunning] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  useEffect(() => {
    secondsRemainingRef.current = secondsRemaining
  }, [secondsRemaining])

  // The task loads after mount; keep the sprint length in sync until the session starts.
  useEffect(() => {
    if (!hasStarted) setSecondsRemaining(parseFocusSeconds(minutes))
  }, [minutes, hasStarted])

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
      console.error("Failed to update focus notification:", error)
    })

    return () => {
      cancelled = true
    }
  }, [isRunning, title])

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
    let interval: ReturnType<typeof setInterval> | null = null
    if (isRunning && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1)
      }, 1000)
    } else if (secondsRemaining === 0 && isRunning) {
      setIsRunning(false)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, secondsRemaining])

  const start = () => {
    setHasStarted(true)
    setIsRunning(true)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  }

  const toggleRunning = () => {
    setIsRunning(!isRunning)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  }

  return { secondsRemaining, isRunning, setIsRunning, hasStarted, start, toggleRunning }
}

// Soft undo: the claim shows at once; `onCommit` runs once after the window, on leave, or on unmount.
export function useClaimUndo(onCommit: (reason: ClaimCommitReason) => void) {
  const [isPending, setIsPending] = useState(false)
  const pendingRef = useRef(false)
  const committedRef = useRef(false)
  const onCommitRef = useRef(onCommit)

  useEffect(() => {
    onCommitRef.current = onCommit
  })

  const commit = useCallback((reason: ClaimCommitReason) => {
    if (!pendingRef.current || committedRef.current) return
    committedRef.current = true
    pendingRef.current = false
    setIsPending(false)
    onCommitRef.current(reason)
  }, [])

  useEffect(() => {
    if (!isPending) return
    const timeout = setTimeout(() => commit("timeout"), UNDO_WINDOW_MS)
    return () => clearTimeout(timeout)
  }, [isPending, commit])

  useEffect(() => () => commit("unmount"), [commit])

  const claim = () => {
    if (committedRef.current || pendingRef.current) return
    pendingRef.current = true
    setIsPending(true)
  }

  const undo = () => {
    pendingRef.current = false
    setIsPending(false)
  }

  return { isPending, claim, undo, commit }
}
