// Light and dark semantic palettes. Same token names; NativeWind reads them as
// CSS variables (`--color-<token>`), JS reads them through `useThemeColors`.
// Contrast is WCAG 2.2 vs the surface each token sits on: text >= 4.5:1,
// UI borders/shapes >= 3:1.
//
// Roles (one job each):
//   accent        — the single primary action fill on a screen
//   selected      — chosen chips, radios, segmented options (lifted fill, not gold)
//   link          — inline/text links
//   emphasis      — informational highlight (spark cards, first-step labels)
//   focus-ring    — keyboard/caret focus, not a button fill

const dark = {
  canvas: "#0a0a0a",
  surface: "#171717",
  field: "#1f1f1f",
  raised: "#262626",
  divider: "#2e2e2e", // decorative separators only, never the sole boundary of a control

  "text-primary": "#e5e5e5", // 12.6:1 on field
  "text-secondary": "#c4c4c4", // 8.7:1 on raised
  "text-tertiary": "#a3a3a3", // 6.0:1 on raised; placeholders

  "border-field": "#8a8a8a", // 4.8:1 on field
  "border-control": "#737373", // 3.2:1 on raised

  accent: "#fbbf24", // primary action fill; 11.9:1 vs canvas
  "accent-hover": "#fcd34d", // 13.7:1 vs canvas
  "on-accent": "#0a0a0a", // 11.9:1 on accent

  selected: "#333338", // selected row/chip fill; text-primary on it 10.0:1
  "selected-border": "#9c9ca6", // 4.6:1 on selected
  "on-selected": "#0a0a0a", // check on selected-border fill; 7.3:1

  link: "#e8d5a3", // 10.4:1 on raised
  "link-hover": "#f3e6c0",

  emphasis: "#c4a35a", // 8.2:1 on canvas
  "emphasis-text": "#e4d09a", // 9.9:1 on raised; 10.8:1 on emphasis-muted
  "emphasis-muted": "#241f12",
  "emphasis-border": "#5c4d28",

  "focus-ring": "#c4a35a", // 6.9:1 on field

  success: "#34d399", // 7.9:1 on raised
  "on-success": "#0a0a0a", // 10.3:1 on success
  danger: "#fb7185", // 5.6:1 on raised
  "on-danger": "#0a0a0a", // 7.3:1 on danger; swipe-to-delete label
  "danger-text": "#fda4af", // 8.9:1 on danger-muted
  "danger-muted": "#3b0d14",
}

// Cool greys, same family as dark. Accent stays solar amber.
const light = {
  canvas: "#f4f4f5",
  surface: "#ffffff",
  field: "#ffffff",
  raised: "#e4e4e7",
  divider: "#d4d4d8",

  "text-primary": "#18181b",
  "text-secondary": "#3f3f46",
  "text-tertiary": "#52525b",

  "border-field": "#71717a",
  "border-control": "#a1a1aa",

  accent: "#fbbf24",
  "accent-hover": "#d97706",
  "on-accent": "#0a0a0a",

  selected: "#ffffff",
  "selected-border": "#52525b",
  "on-selected": "#fafafa",

  link: "#854d0e",
  "link-hover": "#713f12",

  emphasis: "#b45309",
  "emphasis-text": "#7c4a03",
  "emphasis-muted": "#fef3c7",
  "emphasis-border": "#d97706",

  "focus-ring": "#b45309",

  success: "#059669",
  "on-success": "#0a0a0a",
  danger: "#e11d48",
  "on-danger": "#ffffff", // 4.7:1 on danger; swipe-to-delete label
  "danger-text": "#9f1239",
  "danger-muted": "#ffe4e6",
}

const palettes = { light, dark }

module.exports = { palettes, dark, light }
