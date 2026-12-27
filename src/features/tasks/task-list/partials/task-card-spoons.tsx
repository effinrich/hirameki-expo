import React, { useId } from "react"

import { SPOON_COUNTS, SpoonCount, parseSpoons, spoonsLabel } from "../../../../shared/utils/spoons"

interface TaskCardSpoonsProps {
  value: unknown
  energyLevel?: unknown
  onChange: (spoons: SpoonCount) => void
}

export const TaskCardSpoons: React.FC<TaskCardSpoonsProps> = ({ value, energyLevel, onChange }) => {
  const spoons = parseSpoons({ spoons: value, energyLevel })
  const groupName = useId()

  return (
    <fieldset className="inline-flex items-center m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">{spoonsLabel(spoons)}</legend>
      {SPOON_COUNTS.map((count) => {
        const filled = count <= spoons
        const selected = count === spoons
        return (
          <label
            key={count}
            className="min-h-11 min-w-11 flex items-center justify-center rounded-md text-neutral-100 focus-within:ring-2 focus-within:ring-focus-ring"
          >
            <input
              type="radio"
              name={groupName}
              value={count}
              checked={selected}
              onChange={() => onChange(count)}
              aria-label={spoonsLabel(count)}
              className="sr-only"
            />
            <svg
              viewBox="0 0 24 24"
              className={`w-5 h-5 ${filled ? "text-neutral-100" : "text-neutral-500"}`}
              aria-hidden="true"
            >
              <ellipse
                cx="9"
                cy="8"
                rx="5"
                ry="6"
                fill={filled ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M12 12.5 L18.5 21"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </label>
        )
      })}
    </fieldset>
  )
}
