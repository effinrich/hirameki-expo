import React from "react"
import { User } from "firebase/auth"
import { RotateCcw, Zap } from "lucide-react"

import { SHELL_WIDTH_CLASS } from "../consts"
import { ActiveView } from "../types"

import { AppAuthStatus } from "./app-auth-status"
import { AppNav } from "./app-nav"
import { BrandMark } from "./brand-mark"

interface AppHeaderProps {
  activeView: ActiveView
  onChangeView: (view: ActiveView) => void
  currentUser: User | null
  authLoading: boolean
  onSignIn: () => void
  onSignOut: () => void
  onOpenUnstick: () => void
  onResetToSeed: () => void
}

// Command bar: wordmark and the one amber action on the top row, the view
// switch on its own row below. Narrow widths keep the actions as icon-only
// so the bar fits without a horizontal page scroll.
export const AppHeader: React.FC<AppHeaderProps> = ({
  activeView,
  onChangeView,
  currentUser,
  authLoading,
  onSignIn,
  onSignOut,
  onOpenUnstick,
  onResetToSeed,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-neutral-950 border-b border-neutral-800 max-w-full">
      <div
        className={`${SHELL_WIDTH_CLASS} min-h-14 min-w-0 flex items-center justify-between gap-2 sm:gap-4`}
      >
        <span className="flex items-center gap-2 select-none shrink-0">
          <BrandMark className="w-5 h-5 text-amber-400" />
          <span className="text-lg font-semibold tracking-tight text-neutral-100">Hira</span>
        </span>

        <div className="flex items-center gap-1 sm:gap-4 min-w-0">
          <AppAuthStatus
            currentUser={currentUser}
            authLoading={authLoading}
            onSignIn={onSignIn}
            onSignOut={onSignOut}
          />

          <button
            type="button"
            onClick={onOpenUnstick}
            aria-label="Unstick me"
            title="Unstick me"
            className="min-h-11 min-w-11 px-2 sm:px-4 py-2 text-sm font-semibold rounded-md bg-amber-400 text-neutral-950 hover:bg-amber-300 transition-colors flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 fill-neutral-950" aria-hidden="true" />
            <span className="hidden sm:inline">Unstick me</span>
          </button>

          <button
            type="button"
            onClick={onResetToSeed}
            aria-label="Reset sample tasks"
            title="Reset sample tasks"
            className="min-h-11 min-w-11 p-2 text-neutral-500 hover:text-neutral-200 transition-colors rounded-md flex items-center justify-center"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="border-t border-neutral-800">
        <AppNav activeView={activeView} onChangeView={onChangeView} />
      </div>
    </header>
  )
}
