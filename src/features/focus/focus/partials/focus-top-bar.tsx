import React from "react"
import { Layers, X, Zap } from "lucide-react"

import { FOCUS_RING, PARKING_LOT_LABEL } from "../consts"

interface FocusTopBarProps {
  showParkingLot: boolean
  parkingLotCount: number
  parkingLotId: string
  onToggleParkingLot: () => void
  onLeave: () => void
}

export const FocusTopBar: React.FC<FocusTopBarProps> = ({
  showParkingLot,
  parkingLotCount,
  parkingLotId,
  onToggleParkingLot,
  onLeave,
}) => {
  return (
    <div className="w-full flex items-center justify-between gap-2 mb-5">
      <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-400">
        <Zap className="w-3.5 h-3.5 text-emphasis-text" aria-hidden="true" />
        <span className="hidden sm:inline">One thing</span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleParkingLot}
          aria-expanded={showParkingLot}
          aria-controls={parkingLotId}
          className={`min-h-11 px-3 text-xs rounded-lg border transition-colors flex items-center gap-1.5 ${FOCUS_RING} ${
            showParkingLot
              ? "bg-selected border-selected-border text-neutral-100"
              : "bg-neutral-800/80 border-neutral-700 text-neutral-300 hover:text-neutral-50"
          }`}
        >
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{`${PARKING_LOT_LABEL} (${parkingLotCount})`}</span>
        </button>

        <button
          type="button"
          onClick={onLeave}
          aria-label="Leave focus"
          title="Leave focus"
          className={`w-11 h-11 flex items-center justify-center rounded-lg text-neutral-400 hover:text-neutral-50 hover:bg-neutral-800 transition-colors ${FOCUS_RING}`}
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
