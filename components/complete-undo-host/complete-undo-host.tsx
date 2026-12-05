import React from "react"

import { ConfettiBurst } from "../confetti-burst/confetti-burst"
import { UndoToast } from "../undo-toast/undo-toast"

import { useAppState } from "../../hooks/app-context"

export function CompleteUndoHost() {
  const { completePending, undoComplete, dismissComplete } = useAppState()

  return (
    <>
      <ConfettiBurst />
      {completePending ? (
        <UndoToast
          message={`Marked “${completePending.title}” done`}
          onUndo={undoComplete}
          onDismiss={dismissComplete}
          undoAccessibilityLabel="Undo mark done"
          undoAccessibilityHint={`Marks ${completePending.title} not done`}
        />
      ) : null}
    </>
  )
}
