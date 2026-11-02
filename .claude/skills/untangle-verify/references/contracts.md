# Contracts to compare

Open both files. Add a pair when you introduce a new endpoint or store.

## API

| Producer | Web consumer | Native consumer |
| --- | --- | --- |
| `app/api/untangle+api.ts` | `src/services/api.ts` (`apiUntangleBrainDump`) | `services/api.ts` (`untangleBrainDump`) |
| `app/api/transcribe-audio+api.ts` | web audio / brain-dump hooks | `hooks/use-voice-recorder.ts` via `services/api.ts` |
| `app/api/breakdown-task+api.ts` | web task breakdown caller | native caller in `services/api.ts` if present |
| `app/api/unstick-me+api.ts` | unstick modal + `src/services/api.ts` | `screens/unstick/` + `services/api.ts` |
| `server/gemini.ts` | (server only) | (server only) |

Shared Gemini client: `server/gemini.ts`. Do not move the key to a
`EXPO_PUBLIC_*` variable.

## Data

| Producer | Web consumer | Native consumer |
| --- | --- | --- |
| `src/services/tasks.ts` | `src/shared/hooks/use-tasks.ts` | — |
| `src/services/parking-lot.ts` | `src/shared/hooks/use-parking-lot.ts` | — |
| `src/services/auth.ts` | `src/web-app/` auth partials | — |
| `services/db/*` collections + `outbox.ts` | — | `hooks/use-app-data.ts`, `hooks/use-live-data.ts` |
| `firestore.rules` | both clients | both clients |

Guest web data can still live in local storage. Native guests use
TanStack DB collections backed by SQLite KV. Do not assume one guest
store.

## Routes

| URL / modal | File | Fallback |
| --- | --- | --- |
| `/` | `app/index.tsx` | web → `components/web-app.tsx` |
| `/focus` | `app/focus.tsx` | web → web-app |
| `/unstick` | `app/unstick.tsx` | web → web-app |
| `/onboarding` | `app/onboarding.tsx` | web → web-app |

Native Focus and Unstick are stack modals (`components/native-stack/`).
A web `href` that works is not proof the native modal still opens.

## Types

Canonical web task shape: `src/types`. Native API types are duplicated in
`services/api.ts`. If you add a field, update both clients and the
Firestore writer that persists it.
