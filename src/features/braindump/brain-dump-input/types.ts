import { BRAIN_DUMP_TEMPLATES } from "../../../data/seed-data"

export interface BrainDumpInputProps {
  onUntangle: (rawDump: string, energyPreference: string) => Promise<void>
  isLoading: boolean
  canUseAi: boolean
  /** Off when the composer is CSS-hidden (Steps/Momentum). Defaults on. */
  composerVisible?: boolean
}

export type BrainDumpTemplate = (typeof BRAIN_DUMP_TEMPLATES)[0]

export type DumpShortcut = "focus" | "submit" | "blur"

export interface EditableTarget {
  tagName?: string
  isContentEditable?: boolean
}

export interface DumpShortcutEvent {
  key: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  isComposing?: boolean
  defaultPrevented?: boolean
  target: EditableTarget | EventTarget | null
}
