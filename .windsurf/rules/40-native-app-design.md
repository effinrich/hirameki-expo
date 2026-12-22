---
trigger: glob
globs: screens/**/*.tsx,components/**/*.tsx,theme/**/*.ts,app/**/*.tsx
description: Native iOS/Android UI — Appllama HIG bar plus Callstack RN performance.
---

# Native app design

When designing, implementing, or polishing native screens, read and follow:

1. `.agents/skills/appllama-app-design-skill/SKILL.md`
2. `.agents/skills/react-native-best-practices/SKILL.md` for evidence-backed RN performance. Do not add `useMemo`/`useCallback` without a measured cause.

Same copies: `.cursor/skills/`, `.claude/skills/`.

Tap targets ≥ 44pt on the control. Light and dark via `theme/palettes.js` + `ThemeRoot`. Growing lists use `FlatList`. Pair live regions with `useAccessibleAnnouncement`.
