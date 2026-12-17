import React from "react"
import { User } from "firebase/auth"
import { LogIn, LogOut } from "lucide-react"

interface AppAuthStatusProps {
  currentUser: User | null
  authLoading: boolean
  onSignIn: () => void
  onSignOut: () => void
}

export const AppAuthStatus: React.FC<AppAuthStatusProps> = ({
  currentUser,
  authLoading,
  onSignIn,
  onSignOut,
}) => {
  if (!currentUser) {
    return (
      <button
        type="button"
        onClick={onSignIn}
        disabled={authLoading}
        aria-label="Google Sign-In"
        className="min-h-11 min-w-11 px-2 sm:px-2.5 py-1.5 text-xs font-medium rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700/80 text-neutral-200 transition-colors flex items-center justify-center gap-1.5"
        title="Sign in with Google to sync to Firestore"
      >
        <LogIn className="w-3.5 h-3.5 text-neutral-400" aria-hidden="true" />
        <span className="hidden sm:inline">Google Sign-In</span>
      </button>
    )
  }

  return (
    <div className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-lg p-1 pr-2 text-xs">
      {currentUser.photoURL ? (
        <img
          src={currentUser.photoURL}
          alt={currentUser.displayName || "User"}
          className="w-5 h-5 rounded-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="w-5 h-5 rounded-full bg-selected text-neutral-100 flex items-center justify-center text-micro font-bold">
          {currentUser.displayName ? currentUser.displayName[0] : "U"}
        </div>
      )}
      <span className="text-neutral-300 font-medium hidden sm:inline max-w-[100px] truncate">
        {currentUser.displayName || currentUser.email}
      </span>
      <button
        type="button"
        onClick={onSignOut}
        aria-label="Sign out"
        className="min-h-11 min-w-11 text-neutral-500 hover:text-rose-400 transition-colors ml-1 rounded-md flex items-center justify-center"
        title="Sign Out"
      >
        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  )
}
