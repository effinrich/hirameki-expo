# Hira Design System (ADHD-First & Universal)

> **Core Thesis:** Cognitive friction is the enemy of executive function. The design system rejects clutter, moralizing productivity cliches (red overdue badges, shame streaks), and dense unchunked text. Every visual element exists to **lower cognitive initiation barriers** and **deliver immediate dopamine upon physical action**.

---

## 1. Brand Identity & The Hira Emblem

### The Logo Concept: _"From Knot to Vector"_

- **Symbolism**: The logo consists of a continuous, fluid ribbon line that begins as a tangled, dense cognitive loop on the left (the overwhelmed mind) and seamlessly resolves and straightens out into a luminous, linear golden trajectory on the right, punctuated by an action spark (`✦`).
- **Assets**: `assets/icon.png`, `assets/adaptive-icon.png`, `assets/splash-icon.png`, `assets/favicon.png`, plus web `apple-touch-icon.png` / `icon-*.png` / `og-image.png`. The header (`src/web-app/partials/app-header.tsx`) still renders the text wordmark.
- **Wordmark**: `Hira` in `font-bold tracking-tight`, accompanied by the neutral subheading `ADHD Brain Dump & Priority Areas`. Origin note only: Hira comes from _hirameki_ (ひらめき, flash of insight).

---

## 2. Color Architecture: Obsidian & Solar Dopamine

The palette uses a deeply restorative **Obsidian Dark** background to reduce sensory overload and eye fatigue, accented by **Solar Amber** for dopamine triggers.

### Base Canvas (Sensory Soothing)

| Token            | Hex         | Tailwind Class        | Role                             |
| :--------------- | :---------- | :-------------------- | :------------------------------- |
| `surface-canvas` | `#0a0a0a`   | `bg-neutral-950`      | Primary viewport backdrop        |
| `surface-card`   | `#171717`   | `bg-neutral-900/80`   | Card elevation, modals, inputs   |
| `surface-inner`  | `#0f0f0f`   | `bg-neutral-950/90`   | Sub-step containers, code blocks |
| `border-subtle`  | `#262626`   | `border-neutral-800`  | Quiet component separators       |
| `border-accent`  | `#fbbf2433` | `border-amber-400/20` | Active focal borders             |

### Solar Dopamine & Energy Accents

| Token          | Hex       | Tailwind Class                        | Role                                         |
| :------------- | :-------- | :------------------------------------ | :------------------------------------------- |
| `solar-spark`  | `#fbbf24` | `text-amber-400` / `bg-amber-400`     | Primary action triggers, the 1st step spark  |
| `solar-glow`   | `#f59e0b` | `text-amber-500`                      | Hover states, focus rings                    |
| `battery-low`  | `#34d399` | `text-emerald-400` / `bg-emerald-500` | Low Energy (🔋 Near-zero cognitive friction) |
| `battery-med`  | `#fbbf24` | `text-amber-400` / `bg-amber-500`     | Medium Energy (⚡ Standard tasks)            |
| `battery-high` | `#f87171` | `text-rose-400` / `bg-rose-500`       | Hyperfocus (🚀 Complex synthesis)            |

### Priority Areas Palette (Zero-Confusion Color Coding)

Every category has a dedicated hue with subtle 10% opacity backdrops and crisp borders:

- **Work 💼**: Indigo (`#818cf8`, `bg-indigo-500/10`, `border-indigo-500/30`)
- **Personal 🏠**: Amber (`#fbbf24`, `bg-amber-500/10`, `border-amber-500/30`)
- **Health 💚**: Emerald (`#34d399`, `bg-emerald-500/10`, `border-emerald-500/30`)
- **Finance / Admin 📊**: Sky (`#38bdf8`, `bg-sky-500/10`, `border-sky-500/30`)
- **Errands 🛒**: Violet (`#a78bfa`, `bg-violet-500/10`, `border-violet-500/30`)
- **Creative 🎨**: Fuchsia (`#e879f9`, `bg-fuchsia-500/10`, `border-fuchsia-500/30`)

---

## 3. Typographic Hierarchy

- **Font Family**: Inter, system sans-serif font stack with high x-height for scannability.
- **Numbers & Durations**: Always `font-mono tabular-nums` (e.g., `4m`, `15m`, `12/15 steps`) so executive working memory does not strain to compare time blocks.

| Role               | Style                                                                                                   | Use Case                         |
| :----------------- | :------------------------------------------------------------------------------------------------------ | :------------------------------- |
| **Headline 1**     | `text-2xl` to `text-3xl font-bold tracking-tight text-neutral-100`                                      | Hero viewport statement          |
| **Section Header** | `text-base font-semibold text-neutral-200`                                                              | Brain Dump, Step list            |
| **Task Title**     | `text-sm font-semibold text-neutral-100 leading-snug`                                                   | Action step title                |
| **Physical Step**  | `text-xs text-neutral-300 font-normal leading-relaxed`                                                  | Immediate physical micro-action  |
| **Micro-Label**    | `text-micro` (`10px` / `14px` leading). `font-semibold uppercase tracking-wider` stays at the call site | Section categories, battery cues |

---

## 4. Component Standards

### 1. The ADHD Spark Card (`TaskCard`)

- **Checkbox**: 20x20px tactile button with emerald checkmark on click.
- **Physical Action Banner**: Always highlighted in an inner card with a glowing amber lightning bolt (`⚡ Immediate Physical First Step`).
- **Zero-Pill Metadata**: Metadata appears as inline text connected by neutral middle dots (`·`) rather than overwhelming badge pills.

### 2. Mobile Thumb-Friendly Targets

- Minimum touch target: **38px - 44px**.
- Horizontal scroll containers feature `no-scrollbar` with smooth touch inertia.

### 3. Sensory Feedback

- **Sound**: Non-jarring Web Audio clicks and chimes (tick frequency: 784Hz; completion: C5–E5–G5 chord).
- **Brown Noise**: 400Hz filtered Gaussian pink/brown noise to quiet environmental ADHD distractions.
- **Haptics (Mobile)**: `Haptics.notificationAsync(Success)` when claiming dopamine.

## 5. Native Tokens (iOS/Android)

The native app uses semantic tokens from `theme/palettes.js` (light and dark) through NativeWind CSS variables (`bg-surface`, `text-text-secondary`, `border-border-field`, and so on). `theme/colors.js` re-exports the dark palette. The web UI keeps the palette above. Ratios are WCAG 2.2 contrast against the surface each token sits on.

| Token                                     | Hex                                           | Role                                        | Contrast                          |
| :---------------------------------------- | :-------------------------------------------- | :------------------------------------------ | :-------------------------------- |
| `canvas` / `surface` / `field` / `raised` | `#0a0a0a` / `#171717` / `#1f1f1f` / `#262626` | Screen, cards, inputs, secondary buttons    | —                                 |
| `text-primary`                            | `#e5e5e5`                                     | Body and titles                             | 12.6:1 on field, 16.1:1 on canvas |
| `text-secondary`                          | `#c4c4c4`                                     | Supporting text                             | 8.7:1 on raised                   |
| `text-tertiary`                           | `#a3a3a3`                                     | Placeholders, done tasks                    | 6.0:1 on raised                   |
| `border-field`                            | `#8a8a8a`                                     | Input borders                               | 4.8:1 on field (3:1 needed)       |
| `border-control`                          | `#737373`                                     | Pill and control borders                    | 3.2:1 on raised                   |
| `accent` + `on-accent`                    | `#fbbf24` + `#0a0a0a`                         | The one primary action fill per screen      | 11.9:1                            |
| `selected` + `selected-border`            | `#333338` + `#9c9ca6`                         | Chosen chips, radios, segmented options     | 4.6:1 border on fill              |
| `link`                                    | `#e8d5a3`                                     | Inline / text links                         | 10.4:1 on raised                  |
| `emphasis` / `emphasis-text` / muted      | `#c4a35a` / `#e4d09a` / `#241f12`             | Informational highlight (spark, first step) | 10.8:1 text on muted              |
| `focus-ring`                              | `#c4a35a`                                     | Keyboard and caret focus, not a button      | 6.9:1 on field                    |
| `success` + `on-success`                  | `#34d399` + `#0a0a0a`                         | Mark done                                   | 10.3:1                            |
| `danger` + `on-danger`                    | `#fb7185` + `#0a0a0a`                         | Destructive fill (swipe delete)             | 7.3:1                             |
| `danger-text` on `danger-muted`           | `#fda4af` on `#3b0d14`                        | Error banners                               | 8.9:1                             |

- **Type ramp** (iOS text styles, scales with Dynamic Type): `text-footnote` 13, `text-subhead` 15, `text-body` 17, `text-title2` 22, `text-title1` 28. Weights 400 and 600; `font-bold` only for screen titles. `text-title3` remains for rare 20pt needs.
- **Targets**: `min-h-touch` 44pt, `min-h-control` 48pt, `min-h-cta` 56pt; spacing on the 8pt grid.
- **Primitives**: `Button` (primary, success, secondary, ghost; loading and disabled states), `TextField` (visible label, helper or error text, focus border), `OptionRow` (radio or checkbox rows), `Screen`, `StatusBanner`.
