export type ReminderRecord = {
  fireAt: number
  notificationId: string | null
}

export type ReminderMap = Record<string, ReminderRecord>
