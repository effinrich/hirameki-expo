import * as Notifications from "expo-notifications"
import { Platform } from "react-native"

const FOREGROUND_BEHAVIOR = {
  shouldShowAlert: true,
  shouldPlaySound: true,
  shouldSetBadge: false,
  shouldShowBanner: true,
  shouldShowList: true,
} as const

// Same handler the sprint nudge uses. Set at app start so a reminder can show while Focus is unmounted.
export function ensureNotificationHandler(): void {
  if (Platform.OS === "web") return
  Notifications.setNotificationHandler({
    handleNotification: async () => FOREGROUND_BEHAVIOR,
  })
}
