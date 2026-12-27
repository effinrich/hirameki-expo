export interface Palette {
  canvas: string
  surface: string
  field: string
  raised: string
  divider: string
  "text-primary": string
  "text-secondary": string
  "text-tertiary": string
  "border-field": string
  "border-control": string
  accent: string
  "accent-hover": string
  "on-accent": string
  selected: string
  "selected-border": string
  "on-selected": string
  link: string
  "link-hover": string
  emphasis: string
  "emphasis-text": string
  "emphasis-muted": string
  "emphasis-border": string
  "focus-ring": string
  success: string
  "on-success": string
  danger: string
  "on-danger": string
  "danger-text": string
  "danger-muted": string
}

export type PaletteToken = keyof Palette
export type ColorSchemeName = "light" | "dark"

export const palettes: Record<ColorSchemeName, Palette>
export const dark: Palette
export const light: Palette
