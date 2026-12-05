import React from "react"
import { Loader2 } from "lucide-react"

import { SIGN_IN_TO_USE_AI } from "../../../../shared/consts/ai"

interface BrainDumpFooterProps {
  wordCount: number
  isRecording: boolean
  isLoading: boolean
  canSubmit: boolean
  canUseAi: boolean
}

export const BrainDumpFooter: React.FC<BrainDumpFooterProps> = ({
  wordCount,
  isRecording,
  isLoading,
  canSubmit,
  canUseAi,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4">
      <p className="text-sm text-neutral-500">
        {isRecording ? (
          <span className="text-rose-400">Recording</span>
        ) : !canUseAi ? (
          <span>{SIGN_IN_TO_USE_AI}</span>
        ) : (
          <>
            <span className="tabular-nums">{wordCount}</span> words
            <span className="hidden lg:inline text-neutral-600">
              {" "}
              · / or Cmd/Ctrl+K to focus · Cmd/Ctrl+Enter to submit
            </span>
          </>
        )}
      </p>

      <button
        type="submit"
        disabled={!canSubmit}
        aria-disabled={!canSubmit}
        className="w-full sm:w-auto min-h-11 px-5 rounded-md bg-amber-400 text-neutral-950 font-semibold text-base hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        <span>Break it down</span>
      </button>
    </div>
  )
}
