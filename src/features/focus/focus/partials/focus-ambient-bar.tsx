import React, { useId, useState } from "react"
import { ChevronDown, Volume2 } from "lucide-react"

import { AMBIENT_SOUND_LABELS, AMBIENT_SOUND_TYPES, FOCUS_RING } from "../consts"

import { AmbientSoundType } from "../../../../types"

interface FocusAmbientBarProps {
  ambientSound: AmbientSoundType
  volume: number
  onChangeSound: (type: AmbientSoundType) => void
  onChangeVolume: (e: React.ChangeEvent<HTMLInputElement>) => void
}

// Background sound, collapsed by default so it never competes with the spark
export const FocusAmbientBar: React.FC<FocusAmbientBarProps> = ({
  ambientSound,
  volume,
  onChangeSound,
  onChangeVolume,
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const panelId = useId()

  return (
    <div className="w-full max-w-md mt-5 text-xs">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        className={`mx-auto min-h-11 px-3 rounded-lg flex items-center gap-1.5 text-neutral-400 hover:text-neutral-100 transition-colors ${FOCUS_RING}`}
      >
        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{`Background sound: ${AMBIENT_SOUND_LABELS[ambientSound]}`}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 motion-safe:transition-transform ${isExpanded ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isExpanded && (
        <div
          id={panelId}
          className="mt-2 bg-neutral-950/70 border border-neutral-800/80 rounded-xl p-3 flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {AMBIENT_SOUND_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={ambientSound === type}
                onClick={() => onChangeSound(type)}
                className={`min-h-11 px-2.5 rounded-md transition-colors ${FOCUS_RING} ${
                  ambientSound === type
                    ? "bg-selected text-neutral-100 font-semibold border border-selected-border"
                    : "text-neutral-400 hover:text-neutral-100"
                }`}
              >
                {AMBIENT_SOUND_LABELS[type]}
              </button>
            ))}
          </div>

          {ambientSound !== "none" && (
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={onChangeVolume}
              aria-label="Background sound volume"
              className="w-24 accent-emphasis"
            />
          )}
        </div>
      )}
    </div>
  )
}
