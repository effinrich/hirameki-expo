import React from "react"

interface AppAuthErrorBannerProps {
  message: string
  onDismiss: () => void
}

export const AppAuthErrorBanner: React.FC<AppAuthErrorBannerProps> = ({ message, onDismiss }) => {
  return (
    <div
      role="alert"
      className="bg-neutral-900 border-b border-neutral-700 px-4 py-2 text-xs text-neutral-300 flex items-center justify-between"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="min-h-11 px-2 text-neutral-200 underline"
      >
        Dismiss
      </button>
    </div>
  )
}
