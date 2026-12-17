import React from "react"

import { NAV_ITEMS, SHELL_WIDTH_CLASS } from "../consts"
import { ActiveView } from "../types"

interface AppNavProps {
  activeView: ActiveView
  onChangeView: (view: ActiveView) => void
}

// The nav is its own hairline row, not a third occupant of the wordmark row.
// Tabs wrap on narrow widths so "Momentum Ledger" stays on-screen.
export const AppNav: React.FC<AppNavProps> = ({ activeView, onChangeView }) => {
  return (
    <nav
      aria-label="Views"
      className={`${SHELL_WIDTH_CLASS} min-w-0 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-400`}
    >
      {NAV_ITEMS.map(({ view, label }) => {
        const isActive = activeView === view
        return (
          <button
            key={view}
            type="button"
            onClick={() => onChangeView(view)}
            aria-label={label}
            aria-current={isActive ? "page" : undefined}
            className={`min-h-11 whitespace-nowrap transition-colors hover:text-neutral-100 ${
              isActive
                ? "text-neutral-100 font-medium underline underline-offset-4 decoration-neutral-600"
                : ""
            }`}
          >
            {label}
          </button>
        )
      })}
    </nav>
  )
}
