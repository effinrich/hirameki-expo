import { useEffect, useRef } from "react"
import * as Notifications from "expo-notifications"
import { useRouter } from "expo-router"

import { focusHref } from "../../utils/focus-href"

import { ensureNotificationHandler } from "./handler"
import { reminderTaskIdFromData } from "./utils"

export function useReminderResponse(ready: boolean): void {
  const router = useRouter()
  const last = Notifications.useLastNotificationResponse()
  const handled = useRef<string | null>(null)

  useEffect(() => {
    ensureNotificationHandler()
  }, [])

  useEffect(() => {
    if (!ready || !last) return
    const taskId = reminderTaskIdFromData(last.notification.request.content.data)
    if (!taskId) return
    const identifier = last.notification.request.identifier
    if (handled.current === identifier) return
    handled.current = identifier
    router.push(focusHref(taskId))
    Notifications.clearLastNotificationResponse()
  }, [ready, last, router])
}
