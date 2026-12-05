import { useEffect, useRef } from "react"

import { FOCUSABLE_SELECTOR } from "./consts"

interface FocusDialogOptions {
  isOpen: boolean
  onEscape: () => void
  // Changing this re-focuses the dialog's last [data-focus-initial] element (e.g. on a phase change).
  initialFocusKey: string
}

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.getClientRects().length > 0,
  )
}

// Keeps Tab inside the dialog instead of escaping to the browser chrome.
function trapTab(e: KeyboardEvent, dialog: HTMLElement) {
  const focusable = getFocusable(dialog)
  if (focusable.length === 0) {
    e.preventDefault()
    return
  }
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement
  const outside = !dialog.contains(active)
  if (e.shiftKey && (active === first || outside)) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && (active === last || outside)) {
    e.preventDefault()
    first.focus()
  }
}

// Native modal <dialog>: showModal() makes the page inert; adds Tab trap, Escape, focus restore.
export function useFocusDialog({ isOpen, onEscape, initialFocusKey }: FocusDialogOptions) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const onEscapeRef = useRef(onEscape)
  const focusedKeyRef = useRef<string | null>(null)

  useEffect(() => {
    onEscapeRef.current = onEscape
  })

  useEffect(() => {
    const dialog = dialogRef.current
    if (!isOpen || !dialog) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    if (!dialog.open) dialog.showModal()

    const onCancel = (e: Event) => {
      e.preventDefault()
      onEscapeRef.current()
    }
    // Escape is handled on keydown (preventDefault suppresses the native cancel); cancel covers
    // other close requests such as the Android back gesture.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault()
        onEscapeRef.current()
      } else if (e.key === "Tab") {
        trapTab(e, dialog)
      }
    }
    dialog.addEventListener("cancel", onCancel)
    dialog.addEventListener("keydown", onKeyDown)

    return () => {
      dialog.removeEventListener("cancel", onCancel)
      dialog.removeEventListener("keydown", onKeyDown)
      if (dialog.open) dialog.close()
      previouslyFocused?.focus?.()
    }
  }, [isOpen])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!isOpen || !dialog) {
      focusedKeyRef.current = null
      return
    }
    if (focusedKeyRef.current === initialFocusKey) return
    focusedKeyRef.current = initialFocusKey
    // The last marked element in DOM order wins (Undo sits below Pause while a claim is pending).
    const marked = dialog.querySelectorAll<HTMLElement>("[data-focus-initial]")
    const target = marked[marked.length - 1] ?? getFocusable(dialog)[0]
    target?.focus()
    return () => {
      focusedKeyRef.current = null
    }
  }, [isOpen, initialFocusKey])

  return dialogRef
}
