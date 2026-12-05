import { Check } from "lucide-react"
import React from "react"

import { SELECTED_RADIO, SELECTED_ROW } from "../../../../shared/consts/chrome"
import { MOOD_OPTIONS } from "../consts"

interface UnstickMoodListProps {
  mood: string
  onSelect: (mood: string) => void
}

export const UnstickMoodList: React.FC<UnstickMoodListProps> = ({ mood, onSelect }) => {
  return (
    <fieldset>
      <legend className="text-sm text-neutral-500 mb-2">How does your brain feel right now?</legend>
      <div className="space-y-1">
        {MOOD_OPTIONS.map((opt) => {
          const isSelected = mood === opt
          return (
            <label
              key={opt}
              className={`flex items-center gap-3 min-h-11 px-3 rounded-md cursor-pointer transition-colors ${
                isSelected ? SELECTED_ROW : "text-neutral-300"
              }`}
            >
              <input
                type="radio"
                name="mood"
                value={opt}
                checked={isSelected}
                onChange={() => onSelect(opt)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 peer-focus-visible:ring-2 peer-focus-visible:ring-focus-ring ${
                  isSelected ? SELECTED_RADIO : "border-neutral-600 text-transparent"
                }`}
              >
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
              <span className="text-sm">{opt}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
