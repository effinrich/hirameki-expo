import { ALL_AREAS } from "./consts"
import type { DumpShortcut, DumpShortcutEvent, EditableTarget } from "./types"

export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

export function buildUntanglePayload(text: string, focusCategory: string): string {
  if (focusCategory === ALL_AREAS) return text
  return `[Priority Area: ${focusCategory}] ${text}`
}

export function isEditableTarget(target: EditableTarget | EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false
  const el = target as EditableTarget
  if (el.isContentEditable) return true
  const tag = el.tagName
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT"
}

export function hasOpenDialog(
  root: { querySelector: (selector: string) => Element | null } | undefined = globalThis.document,
): boolean {
  return root?.querySelector("dialog[open]") != null
}

export function matchDumpShortcut(
  event: DumpShortcutEvent,
  options: {
    dialogOpen?: boolean
    composerVisible?: boolean
    dumpTarget?: DumpShortcutEvent["target"]
  } = {},
): DumpShortcut | null {
  if (event.defaultPrevented || event.isComposing || options.dialogOpen) return null
  if (options.composerVisible === false) return null

  const key = event.key
  const mod = event.metaKey || event.ctrlKey

  if (key === "Escape") return "blur"
  if (mod && !event.altKey && key === "Enter") return "submit"
  if (mod && !event.altKey && (key === "k" || key === "K")) {
    if (isEditableTarget(event.target) && event.target !== options.dumpTarget) return null
    return "focus"
  }
  if (key === "/" && !mod && !event.altKey && !isEditableTarget(event.target)) return "focus"
  return null
}
