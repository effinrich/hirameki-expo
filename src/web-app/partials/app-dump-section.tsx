import React from "react"

import { BrainDumpInput } from "../../features/braindump/brain-dump-input/brain-dump-input"
import { ErrorBoundary } from "../../shared/ui/error-boundary/error-boundary"

interface AppDumpSectionProps {
  untangleError: string | null
  onUntangle: (rawDump: string, spoonsPreference: string) => Promise<void>
  isUntangling: boolean
  canUseAi: boolean
  composerVisible: boolean
}

export const AppDumpSection: React.FC<AppDumpSectionProps> = ({
  untangleError,
  onUntangle,
  isUntangling,
  canUseAi,
  composerVisible,
}) => {
  return (
    <section id="braindump-section" className="space-y-4">
      {untangleError && (
        <p
          role="alert"
          className="rounded-md border border-rose-500/40 bg-rose-950/40 p-3 text-sm text-rose-300"
        >
          {untangleError}
        </p>
      )}
      <ErrorBoundary resetKeys={[composerVisible]}>
        <BrainDumpInput
          onUntangle={onUntangle}
          isLoading={isUntangling}
          canUseAi={canUseAi}
          composerVisible={composerVisible}
        />
      </ErrorBoundary>
    </section>
  )
}
