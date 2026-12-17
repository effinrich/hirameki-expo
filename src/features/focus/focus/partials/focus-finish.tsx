import React from "react"
import { CheckCircle2 } from "lucide-react"

import { FOCUS_RING } from "../consts"

interface FocusFinishProps {
  quiet: boolean
  onClaim: () => void
}

export const FocusFinish: React.FC<FocusFinishProps> = ({ quiet, onClaim }) => {
  if (quiet) {
    return (
      <button
        type="button"
        onClick={onClaim}
        className={`mt-3 min-h-11 px-3 rounded-lg text-sm text-neutral-400 hover:text-emerald-300 underline-offset-4 hover:underline transition-colors ${FOCUS_RING}`}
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
