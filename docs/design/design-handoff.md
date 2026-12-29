# Hira — Design Handoff (Philosophy, System & Features)

A single source-of-truth brief for designing new native iOS/Android flows in Figma. Grounded in `PRODUCT.md`, `DESIGN_SYSTEM.md`, `theme/palettes.js`, and the live shipped screens on `main`.

## 1. Product Philosophy

- **Who:** Adults with ADHD facing activation paralysis and working-memory overload.
- **Core job:** Start the **next physical step**, not manage a productivity dashboard.
- **Positioning:** The unit of focus is the **first physical action** (spark), not a timebox or streak. Timers are optional nudges after explicit Start.
- **Principles:**
  1. **Initiation over performance** — show the first body move before clocks, chrome, or settings.
  2. **One loud thing at a time** — progressive disclosure; Focus opens as a cocoon, cockpit tools appear after Start.
  3. **Forgiving exits** — soft Undo on complete and delete; leaving Focus never punishes or surprise-saves.
  4. **Externalize, don't punish** — Thought Parking Lot, gentle timers, haptics; **zero streaks, zero overdue red guilt**.
  5. **Native-first parity** — iOS/Android carry the quality bar; web stays contract-aligned.
- **Brand voice:** Direct, warm, calm, non-shaming. Say **Hira** (store title: `Hira: ADHD Brain Dump`, subtitle: `Tiny Steps, Spoons & Focus`). Never say "Untangle" in user-facing copy.

## 2. Visual System (Native Tokens — `theme/palettes.js`)

Use semantic tokens so Light and Dark adapt automatically (`userInterfaceStyle: "automatic"`). All text meets WCAG 2.2 AA (`>= 4.5:1`); control borders meet `>= 3:1`.

| Token | Dark (default) | Light | Role |
| --- | --- | --- | --- |
| `canvas` | `#0a0a0a` | `#f4f4f5` | Screen backdrop |
| `surface` | `#171717` | `#ffffff` | Cards, sheets, modals |
| `field` | `#1f1f1f` | `#ffffff` | Text inputs |
| `raised` | `#262626` | `#e4e4e7` | Secondary buttons, chips, pills |
| `divider` | `#2e2e2e` | `#d4d4d8` | Decorative hairlines only |
| `text-primary` | `#e5e5e5` | `#18181b` | Titles & body |
| `text-secondary` | `#c4c4c4` | `#3f3f46` | Supporting copy |
| `text-tertiary` | `#a3a3a3` | `#52525b` | Placeholders, completed tasks |
| `border-field` | `#8a8a8a` | `#71717a` | Text input borders |
| `border-control` | `#737373` | `#a1a1aa` | Pills, chips, outlined controls |
| `accent` / `on-accent` | `#fbbf24` / `#0a0a0a` | `#fbbf24` / `#0a0a0a` | **One** primary CTA per screen |
| `selected` / `selected-border` | `#333338` / `#9c9ca6` | `#ffffff` / `#52525b` | Selected chip/radio/segment |
| `emphasis` / `emphasis-text` / `emphasis-muted` | `#c4a35a` / `#e4d09a` / `#241f12` | `#b45309` / `#7c4a03` / `#fef3c7` | Spark cards, first-step cues |
| `success` / `on-success` | `#34d399` / `#0a0a0a` | `#059669` / `#0a0a0a` | Claim win / checked states |
| `danger` / `danger-text` / `danger-muted` | `#fb7185` / `#fda4af` / `#3b0d14` | `#e11d48` / `#9f1239` / `#ffe4e6` | Swipe delete, error banners |

- **Type ramp (iOS Dynamic Type):** `footnote` 13 / 18, `subhead` 15 / 20, `body` 17 / 24, `title3` 20 / 26, `title2` 22 / 28, `title1` 28 / 34. Weights 400 / 600 (`bold` only on screen titles). Numbers always `tabular-nums`.
- **Targets & geometry:** `44pt` min touch target, `48pt` controls, `56pt` primary CTAs; `16px` continuous corners (`rounded-2xl`); `8pt` grid; reference viewport iPhone 17 Pro (`402×874`).
- **Logo:** `assets/icon.png` (black rounded square, amber H-spark mark), `assets/adaptive-icon.png`, `assets/splash-icon.png`.
- **Shared primitives:** `Button` (`primary`, `success`, `secondary`, `ghost`), `IconButton`, `TextField`, `OptionRow`, `SegmentedControl`, `FilterChip`, `StatusBanner`, `SheetFooter`, `AppleSignInButton` (native black in light, white in dark).
- **Accessibility invariants:** VoiceOver labels on every control, iOS `announceForAccessibility` paired with live regions, Reduce Motion respected, no `allowFontScaling={false}`, opaque circular chrome on `headerRight` so iOS 26 Liquid Glass / Reduce Transparency never produces low-contrast icons.

## 3. Current Native Feature Map

1. **Dual-Mode Home (`screens/main-screen/`)**
   - **Empty list:** Inline brain-dump composer (`What's on your mind?`, `Speak`, `Break it down`), `Next steps` + `+` manual add, `Try an example` empty state.
   - **Populated list:** `Stuck?` card promoted above `Next steps (N)` when `openCount > 1`; compact `TaskCardMobile` rows (checkbox, title, 2-line concrete first physical step, tappable `44×32pt` spoon pill opening `SpoonPickerSheet`, chevron to Focus); collapsible `Done (N)`; collapsible `Momentum` footer (`X done` + `By area` percentages); sticky bottom `MainCaptureDock` opening `MainCaptureSheet` (`formSheet`); swipe-to-delete with `MainUndoToast` floating above the dock.
   - **Header:** High-contrast circular account button (`Sign in` when guest, initial avatar when signed in with sign-out confirm).
   - **Sort & Filter (`formSheet`):** Segmented control (`Fewest spoons first` / `Most spoons first`) + life area filter chips.
2. **Focus Modal (`screens/focus/`)**
   - Opens as **cocoon**: spark card (title + `First physical step`), `Start 10-min sprint` CTA, quiet `Already done? Mark it finished`.
   - After Start (**cockpit**): `tabular-nums` timer, GPU `scaleX` progress bar, `Pause/Resume`, `-5 min / +5 min`, primary green `I finished this. Claim the win` (haptic + confetti respecting Reduce Motion).
   - Collapsible **`Micro-steps`** accordion: 44pt checkbox substeps + **`Break down further`** AI button (`/api/breakdown-task`, guest sign-in gate).
   - Collapsible **`Thought Parking Lot`** accordion: capture intrusive thoughts without leaving Focus.
3. **Get Unstuck Modal (`screens/unstick/`)**
   - Pick current mood → `/api/unstick-me` picks the lowest-friction open step → starts 2-minute Focus.
   - Shows sign-in gate if guest.
4. **Onboarding (`screens/onboarding/`)**
   - 3-page swipeable intro with `Skip`; final page offers Guest, Apple, and Google sign-in.
5. **Auth & Sync**
   - **Clerk** (Apple native iOS, Google native iOS/Android) exchanged via `POST /api/firebase-session` for a Firebase custom token (`uid` = Clerk `user_*`).
   - Guest data lives in local SQLite (`expo-sqlite/kv-store`) with seeded sample tasks; guest dumps are discarded on sign-in.
   - Signed-in writes go through TanStack DB + offline outbox to Firestore.
6. **Life Areas & Energy**
   - Energy: `low | medium | high` mapped to **1–3 spoons**.
   - Areas: `Work`, `Personal`, `Health`, `Finance / Admin`, `Errands`, `Creative`.

## 4. What Needs Design Attention Next (Current Auth Pass)

- **Standardized Opening View:** Clean single welcome + auth entry (Hira H-spark mark, concise 1-line tagline, full-width **Sign in with Apple**, full-width **Continue with Google**, **Continue with Email** via 6-digit OTP code with no password, and subtle **Continue as guest**).
- **Email OTP Step:** Email field → `Send code` → 6-digit code input → `Verify` (with calm inline error, resend link, and back action).
- **Reusable `/sign-in` Modal Sheet:** Triggered from Home's top-right account button and from guest AI gates (`MainCaptureSheet`, `Focus` breakdown, `Unstick`) so auth always feels intentional and identical everywhere.
- **Account / Settings Sheet (future):** Signed-in profile, sync status, sign out, and optional preferences (replacing the raw `Alert` dialog).
