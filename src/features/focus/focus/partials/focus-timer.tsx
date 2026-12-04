import { Pause, Play, RotateCcw } from "lucide-react"
import React from "react"

import {
  FOCUS_ADJUST_MINUTES,
  canAdjustFocusMinutes,
} from "../../../../shared/utils/focus-minutes"
import { FOCUS_RING, FOCUS_SECONDARY_BUTTON as SECONDARY_BUTTON } from "../consts"
import { formatTimer, getTimerStatus } from "../utils"

interface FocusTimerProps {
  secondsRemaining: number
  isRunning: boolean
  onToggleRunning: () => void
  onAddMinutes: (mins: number) => void
  onReset: () => void
}

// Cockpit timer: only rendered after Start, below the spark
export const FocusTimer: React.FC<FocusTimerProps> = ({
  secondsRemaining,
  isRunning,
  onToggleRunning,
  onAddMinutes,
  onReset,
}) => {
  return (
    <>
      <div className="mt-6">
        <div
          role="timer"
          className="text-3xl md:text-4xl font-mono tabular-nums font-semibold tracking-tight text-neutral-300"
        >
          {formatTimer(secondsRemaining)}
        </div>
        <div className="text-sm text-neutral-400 mt-1" aria-live="polite">
          {getTimerStatus(secondsRemaining, isRunning)}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-5">
        <button
          type="button"
          data-focus-initial
          onClick={onToggleRunning}
          className={`min-h-11 px-5 rounded-xl bg-amber-400 text-neutral-950 font-semibold text-sm hover:bg-amber-300 transition-colors flex items-center gap-2 motion-safe:active:scale-95 ${FOCUS_RING}`}
        >
          {isRunning ? (
            <Pause className="w-4 h-4 fill-neutral-950" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 fill-neutral-950" aria-hidden="true" />
          )}
          <span>{isRunning ? "Pause" : "Resume"}</span>
        </button>

        <button
          type="button"
          onClick={() => onAddMinutes(-FOCUS_ADJUST_MINUTES)}
          disabled={!canAdjustFocusMinutes(secondsRemaining, -FOCUS_ADJUST_MINUTES)}
          aria-label={`Subtract ${FOCUS_ADJUST_MINUTES} minutes`}
          aria-disabled={!canAdjustFocusMinutes(secondsRemaining, -FOCUS_ADJUST_MINUTES)}
          className={`px-3.5 text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed ${SECONDARY_BUTTON}`}
        >
          -{FOCUS_ADJUST_MINUTES} min
        </button>

        <button
          type="button"
          onClick={() => onAddMinutes(FOCUS_ADJUST_MINUTES)}
          aria-label={`Add ${FOCUS_ADJUST_MINUTES} minutes`}
          className={`px-3.5 text-xs font-medium ${SECONDARY_BUTTON}`}
        >
          +{FOCUS_ADJUST_MINUTES} min
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset timer"
          title="Reset timer"
          className={`w-11 flex items-center justify-center text-neutral-400 hover:text-neutral-100 ${SECONDARY_BUTTON}`}
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </>
  )
}
