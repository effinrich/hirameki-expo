import * as Notifications from "expo-notifications"
import { useCallback, useEffect, useRef, useState } from "react"
import { Platform } from "react-native"

import * as Haptics from "../../utils/haptics"
import { UNDO_WINDOW_MS } from "./consts"
import { ClaimCommitReason } from "./types"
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

  const [secondsRemaining, setSecondsRemaining] = useState(parseFocusSeconds(minutes))
  const [isRunning, setIsRunning] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const [addedMinutes, setAddedMinutes] = useState(0)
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
    let interval: ReturnType<typeof setInterval> | null = null
    if (isRunning && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1)
      }, 1000)
    } else if (secondsRemaining === 0 && isRunning) {
      setIsRunning(false)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, secondsRemaining])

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
    setSecondsRemaining((prev) => prev + mins * 60)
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

// Soft undo: reward now; write once after the window. Leave/unmount cancels (never surprise-saves).
export function useClaimUndo(onCommit: (reason: ClaimCommitReason) => void) {
  const [isPending, setIsPending] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const pendingRef = useRef(false)
  const committedRef = useRef(false)
  const onCommitRef = useRef(onCommit)
  const deadlineRef = useRef(0)

  useEffect(() => {
    onCommitRef.current = onCommit
  })

  const commit = useCallback((reason: ClaimCommitReason) => {
    if (!pendingRef.current || committedRef.current) return
    committedRef.current = true
    pendingRef.current = false
    setIsPending(false)
    setSecondsLeft(0)
    onCommitRef.current(reason)
  }, [])

  useEffect(() => {
    if (!isPending) return
    deadlineRef.current = Date.now() + UNDO_WINDOW_MS
    setSecondsLeft(Math.ceil(UNDO_WINDOW_MS / 1000))

    const tick = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000))
      setSecondsLeft(left)
    }, 250)

    const timeout = setTimeout(() => commit("timeout"), UNDO_WINDOW_MS)
    return () => {
      clearInterval(tick)
      clearTimeout(timeout)
    }
  }, [isPending, commit])

  // Swipe-away while pending cancels the win — accidental exits must not save (ADHD forgiveness).
  useEffect(
    () => () => {
      if (pendingRef.current && !committedRef.current) {
        pendingRef.current = false
      }
    },
    [],
  )

  const claim = () => {
    if (committedRef.current || pendingRef.current) return
    pendingRef.current = true
    setIsPending(true)
  }

  const undo = () => {
    pendingRef.current = false
    setIsPending(false)
    setSecondsLeft(0)
  }

  return { isPending, secondsLeft, claim, undo, commit }
}
