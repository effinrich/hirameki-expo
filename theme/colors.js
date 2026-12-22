// Default export stays the dark palette so existing tests and any module-level
// reads keep working. Prefer `palettes` + `useThemeColors` for UI that must
// track light/dark.
const { dark } = require("./palettes")

module.exports = dark
