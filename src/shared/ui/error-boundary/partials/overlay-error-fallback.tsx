import React from "react"

import { FOCUS_RING } from "../../../consts/chrome"
import { useModalDialog } from "../../../hooks/use-modal-dialog"

interface OverlayErrorFallbackProps {
  onClose: () => void
}

// Recovery UI for a crashed modal: a real dialog so Escape, focus trap, and
// background inert still work while the page behind stays dimmed.
export function OverlayErrorFallback({ onClose }: OverlayErrorFallbackProps) {
  const dialogRef = useModalDialog<HTMLDialogElement>(true)

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="overlay-error-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="fixed inset-0 z-50 m-0 h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-neutral-950/90 p-4 text-neutral-100 open:flex"
    >
      <div
        role="alert"
        className="w-full max-w-sm rounded-lg border border-neutral-800 bg-neutral-900 p-6 text-center"
      >
        <h2 id="overlay-error-title" className="text-sm font-bold text-neutral-100">
          This view stopped working
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-neutral-400">
          Close it and try again. The rest of the app is fine.
        </p>
        <button
          type="button"
          onClick={onClose}
          className={`mt-4 w-full min-h-11 rounded-xl bg-neutral-800 py-2.5 text-xs font-medium text-neutral-200 hover:bg-neutral-700 ${FOCUS_RING}`}
        >
          Close
        </button>
      </div>
    </dialog>
  )
}
