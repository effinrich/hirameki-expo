# Maestro Mobile E2E Flows

Bundle IDs from `app.json`:
- **iOS:** `app.gethira.ios`
- **Android:** `app.gethira.android`
- **Deep link scheme:** `hira://`

## Running

```bash
# iOS Simulator (default appId in flows)
maestro test .maestro/smoke-test.yaml

# Android Emulator
maestro test -e APP_ID=app.gethira.android .maestro/

# Tagged CI smoke suite
maestro test --include-tags ci .maestro/
```

## Pre-Flight & `testID` Inventory

Every flow launches the app, performs the iOS XCTest cold-boot no-op swipe, and waits for `auth-loaded` (rendered by `AppProvider` once auth, data, and onboarding flags resolve).

| `testID` | Location | Purpose |
|---|---|---|
| `auth-loaded` | `components/app-provider/app-provider.tsx` | Zero-size marker proving startup hydration completed |
| `main-task-list` | `screens/main-screen/partials/main-task-list.tsx` | Home `FlatList` |
| `main-add-step-button` | `screens/main-screen/partials/main-list-header.tsx` | Opens manual add-step form |
| `add-step-input` | `screens/main-screen/partials/main-add-step.tsx` | Manual step title input |
| `add-step-submit` | `screens/main-screen/partials/main-add-step.tsx` | Submits manual step |
| `main-filter-chip` | `screens/main-screen/partials/main-list-header.tsx` | Opens Sort & Filter sheet |
| `filter-sheet-done` | `screens/main-screen/partials/main-filter-sheet.tsx` | Commits sort/area filter |
| `filter-sheet-close` | `screens/main-screen/partials/main-filter-sheet.tsx` | Discards filter changes |
| `main-done-toggle` | `screens/main-screen/partials/main-task-list.tsx` | Expands/collapses completed tasks |
| `task-card-{id}` | `components/task-card-mobile/task-card-mobile.tsx` | Task card container |
| `task-card-focus-{id}` | `components/task-card-mobile/task-card-mobile.tsx` | Opens Focus modal for task |
| `focus-start-button` | `screens/focus/partials/focus-start-cue.tsx` | Starts sprint timer |
| `focus-claim-quiet` | `screens/focus/partials/focus-finish.tsx` | Completes task before starting timer |
| `focus-claim-win` | `screens/focus/partials/focus-finish.tsx` | Completes task during/after timer |
| `main-capture-dock-trigger` | `screens/main-screen/partials/main-capture-dock.tsx` | Opens Quick Capture sheet on populated home |
| `main-capture-dock-mic` | `screens/main-screen/partials/main-capture-dock.tsx` | Opens Quick Capture sheet and starts recording |
| `capture-sheet-close` | `screens/main-screen/partials/main-capture-sheet.tsx` | Closes Quick Capture sheet |
| `task-card-spoons-{id}` | `components/task-card-mobile/task-card-mobile.tsx` | Opens Energy cost spoon picker sheet |
| `spoon-sheet-done` | `components/task-card-mobile/partials/spoon-picker-sheet.tsx` | Closes spoon picker sheet |
