export type UndoNoticeKind = "complete" | "delete" | "parking-delete"

export function exclusiveUndo(next: UndoNoticeKind): {
  keepComplete: boolean
  keepDelete: boolean
} {
  switch (next) {
    case "complete":
      return { keepComplete: true, keepDelete: false }
    case "delete":
      return { keepComplete: false, keepDelete: true }
    case "parking-delete":
      return { keepComplete: false, keepDelete: false }
    default: {
      const unhandled: never = next
      throw new Error(unhandled)
    }
  }
}
