import React from "react"

import { SPOON_COUNTS, SpoonCount } from "../../../../shared/utils/spoons"

interface BrainDumpSpoonsControlProps {
  spoonsPreference: SpoonCount
  onChange: (spoons: SpoonCount) => void
}

const SPOON_LABELS: Record<SpoonCount, string> = {
  1: "1 spoon",
  2: "2 spoons",
  3: "3 spoons",
}

export const BrainDumpSpoonsControl: React.FC<BrainDumpSpoonsControlProps> = ({
  spoonsPreference,
  onChange,
}) => {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="dump-spoons" className="text-sm text-neutral-500">
        Spoons
      </label>
      <select
        id="dump-spoons"
        value={spoonsPreference}
        onChange={(e) => {
          const next = Number(e.target.value)
          if (next === 1 || next === 2 || next === 3) onChange(next)
        }}
        className="min-h-11 rounded-md border border-neutral-800 bg-neutral-950 px-3 text-base text-neutral-200 focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        {SPOON_COUNTS.map((count) => (
          <option key={count} value={count}>
            {SPOON_LABELS[count]}
          </option>
        ))}
      </select>
    </div>
  )
}
