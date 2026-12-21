import { ReminderPreset } from "./types"

export const PARKING_LOT_LABEL = "Thought Parking Lot"

export const REMINDER_PRESET_OPTIONS: {
  id: ReminderPreset
  label: string
  description?: string
}[] = [
  { id: "in-1-hour", label: "In 1 hour" },
  { id: "this-evening", label: "This evening", description: "6:00 PM" },
  { id: "tomorrow-morning", label: "Tomorrow morning", description: "9:00 AM" },
]
