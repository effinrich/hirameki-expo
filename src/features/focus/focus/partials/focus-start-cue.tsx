import React from "react"
import { Play } from "lucide-react"

import { FOCUS_RING } from "../consts"

interface FocusStartCueProps {
  sprintMinutes: number
  onStart: () => void
}

// The single obvious action before a session: the timer only appears once this is pressed
export const FocusStartCue: React.FC<FocusStartCueProps> = ({ sprintMinutes, onStart }) => {
  return (
    <div className="w-full max-w-md flex flex-col items-center gap-2 mt-6">
      <button
        type="button"
        data-focus-initial
        onClick={onStart}
        className={`w-full min-h-12 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-base transition-colors flex items-center justify-center gap-2 motion-safe:active:scale-[0.99] ${FOCUS_RING}`}
      >
        <Play className="w-4 h-4 fill-neutral-950" aria-hidden="true" />
        <span>{`Start ${sprintMinutes}-min sprint`}</span>
      </button>
      <p className="text-xs text-neutral-400">The timer is just a nudge. Pause anytime.</p>
    </div>
  )
}
