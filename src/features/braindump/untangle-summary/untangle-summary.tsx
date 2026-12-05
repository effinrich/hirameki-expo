import { Sparkles } from "lucide-react"
import React from "react"

interface UntangleSummaryProps {
  summary: string
  onDismiss: () => void
}

// AI validation summary shown right after an untangle
export const UntangleSummary: React.FC<UntangleSummaryProps> = ({ summary, onDismiss }) => {
  return (
    <div className="p-4 bg-emphasis-muted border border-emphasis-border rounded-xl text-xs text-emphasis-text flex items-start gap-3">
      <Sparkles className="w-4 h-4 text-emphasis-text shrink-0 mt-0.5" />
      <div className="flex-1">
        <span className="font-semibold block text-emphasis-text">Plan rationale:</span>
        <p className="mt-0.5 leading-relaxed">{summary}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="min-h-11 text-link hover:text-link-hover text-xs shrink-0"
      >
        Dismiss
      </button>
    </div>
  )
}
