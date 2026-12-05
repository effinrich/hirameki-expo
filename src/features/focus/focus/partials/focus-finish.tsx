import { CheckCircle2, Undo2 } from "lucide-react"
import React from "react"

import { FOCUS_RING } from "../consts"

interface FocusFinishProps {
  quiet: boolean
  isPending: boolean
  onClaim: () => void
  onUndo: () => void
}

// Claim the win. The reward plays at once; the task is only saved after the undo window.
export const FocusFinish: React.FC<FocusFinishProps> = ({ quiet, isPending, onClaim, onUndo }) => {
  if (isPending) {
    return (
      <output className="w-full max-w-md mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-left">
        <span className="flex items-center gap-2 text-sm font-medium text-emerald-200">
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          Marked done. Nice work.
        </span>
        <button
          type="button"
          data-focus-initial
          onClick={onUndo}
          className={`min-h-9 px-3 rounded-lg text-sm font-medium text-neutral-100 bg-neutral-800 hover:bg-neutral-700 flex items-center gap-1.5 ${FOCUS_RING}`}
        >
          <Undo2 className="w-4 h-4" aria-hidden="true" />
          Undo
        </button>
      </output>
    )
  }

  if (quiet) {
    return (
      <button
        type="button"
        onClick={onClaim}
        className={`mt-3 min-h-9 px-3 rounded-lg text-sm text-neutral-400 hover:text-emerald-300 underline-offset-4 hover:underline transition-colors ${FOCUS_RING}`}
      >
        Already done? Mark it finished
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onClaim}
      className={`w-full max-w-md mt-4 min-h-12 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2 motion-safe:active:scale-[0.99] ${FOCUS_RING}`}
    >
      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
      <span>I finished this. Claim the win</span>
    </button>
  )
}
