import React from "react"
import { Trash2 } from "lucide-react"

import { FOCUS_RING, PARKING_LOT_LABEL } from "../consts"

import { ParkingLotItem } from "../../../../types"

interface FocusParkingLotProps {
  id: string
  inputRef: React.RefObject<HTMLInputElement | null>
  parkingLot: ParkingLotItem[]
  error?: string | null
  parkingThought: string
  onChangeThought: (value: string) => void
  onAddThought: (e: React.FormEvent) => void
  onDeleteItem: (id: string) => void
}

// Quick capture for stray thoughts; the spark stays pinned above this drawer
export const FocusParkingLot: React.FC<FocusParkingLotProps> = ({
  id,
  inputRef,
  parkingLot,
  error,
  parkingThought,
  onChangeThought,
  onAddThought,
  onDeleteItem,
}) => {
  const headingId = `${id}-heading`

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="w-full mt-6 pt-5 border-t border-neutral-800 text-left"
    >
      <div className="mb-2">
        <h3 id={headingId} className="text-sm font-semibold text-neutral-200">
          {PARKING_LOT_LABEL}
        </h3>
        <p className="text-xs text-neutral-400">
          Park a stray thought here and get back to your step.
        </p>
      </div>

      {error ? (
        <p role="alert" className="mb-3 text-xs text-rose-300">
          {error}
        </p>
      ) : null}

      <form onSubmit={onAddThought} className="flex gap-2 mb-3">
        <input
          ref={inputRef}
          type="text"
          value={parkingThought}
          onChange={(e) => onChangeThought(e.target.value)}
          aria-label="Park a thought"
          placeholder="e.g. Buy milk, reply to mom..."
          className="flex-1 min-w-0 min-h-11 bg-neutral-950 border border-neutral-700 rounded-lg px-3 text-base text-neutral-100 placeholder-neutral-400 focus:outline-none focus:border-focus-ring focus-visible:ring-2 focus-visible:ring-focus-ring"
        />
        <button
          type="submit"
          disabled={!parkingThought.trim()}
          className={`min-h-11 px-3 text-sm font-medium rounded-lg bg-neutral-800 text-neutral-100 hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed ${FOCUS_RING}`}
        >
          Park it
        </button>
      </form>

      <ul className="max-h-36 overflow-y-auto space-y-1.5 no-scrollbar">
        {parkingLot.length === 0 ? (
          <li className="text-xs text-neutral-400 text-center py-2">
            Nothing parked yet. When your mind wanders, type it here.
          </li>
        ) : (
          parkingLot.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-2 pl-3 rounded-md bg-neutral-950/70 border border-neutral-800 text-sm text-neutral-200"
            >
              <span className="py-2 break-words min-w-0">{item.text}</span>
              <button
                type="button"
                onClick={() => onDeleteItem(item.id)}
                aria-label={`Remove "${item.text}"`}
                className={`shrink-0 w-11 h-11 flex items-center justify-center rounded-md text-neutral-400 hover:text-rose-300 ${FOCUS_RING}`}
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </li>
          ))
        )}
      </ul>
    </section>
  )
}
