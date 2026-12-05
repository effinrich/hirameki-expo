import React from "react"

import { MicroTask } from "../../../../types"

interface FocusTaskSparkProps {
  task: MicroTask
  compact: boolean
  titleId: string
  sparkId: string
}

// Task title plus the first physical step: the spark. Hero before Start, compact after.
export const FocusTaskSpark: React.FC<FocusTaskSparkProps> = ({
  task,
  compact,
  titleId,
  sparkId,
}) => {
  return (
    <div
      className={`w-full text-left rounded-xl border border-emphasis-border bg-emphasis-muted ${
        compact ? "p-3.5" : "p-5 md:p-6"
      }`}
    >
      <h2
        id={titleId}
        className={`font-medium text-neutral-400 ${compact ? "text-xs" : "text-sm"} leading-snug`}
      >
        {task.title}
      </h2>
      <span className="block mt-2 text-xs font-medium text-emphasis-text">First physical step</span>
      <p
        id={sparkId}
        className={`mt-1 font-semibold text-neutral-50 leading-snug text-pretty ${
          compact ? "text-base md:text-lg" : "text-2xl md:text-3xl"
        }`}
      >
        {task.firstPhysicalStep}
      </p>
    </div>
  )
}
