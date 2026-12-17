// Shared web chrome classes. Accent fill is only for the one primary action.

export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"

export const CONTROL = `min-h-11 rounded-md border border-neutral-800 bg-neutral-950 px-3 text-base text-neutral-200 ${FOCUS_RING}`

export const PRIMARY_BUTTON = `min-h-11 rounded-md bg-accent text-on-accent font-semibold hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 ${FOCUS_RING}`

export const PRIMARY_BUTTON_LG = `min-h-12 rounded-xl bg-accent text-on-accent font-semibold hover:bg-accent-hover transition-colors flex items-center justify-center gap-2 ${FOCUS_RING}`

export const SECONDARY_BUTTON = `min-h-11 rounded-md border border-neutral-700 bg-transparent text-neutral-200 font-semibold hover:bg-neutral-800 hover:text-neutral-50 transition-colors flex items-center justify-center gap-2 ${FOCUS_RING}`

export const LINK = "text-link underline underline-offset-4 hover:text-link-hover"

export const SELECTED_ROW = "bg-selected text-neutral-100"

export const SELECTED_RADIO = "border-selected-border bg-selected-border text-on-selected"

export const EMPHASIS_CARD = "bg-emphasis-muted border border-emphasis-border"

export const EMPHASIS_LABEL = "font-medium text-emphasis-text"

export const DIALOG_CLOSE = `shrink-0 w-11 h-11 flex items-center justify-center rounded-md text-neutral-400 hover:text-neutral-100 transition-colors ${FOCUS_RING}`

export const SHEET_FOOTER =
  "shrink-0 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] px-5 border-t border-neutral-800 bg-neutral-900"
