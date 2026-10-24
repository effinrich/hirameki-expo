# Live layout

Read this when a path in an agent doc disagrees with the tree.

## Tree

```text
app/                      Expo Router
  index.tsx               Web: components/web-app; native: screens/main-screen
  focus.tsx               Web: web-app fallback; native: screens/focus
  unstick.tsx             screens/unstick (native); web fallback to web-app
  onboarding.tsx          native onboarding; web fallback to web-app
  api/                    +api.ts routes on the Expo server
server/gemini.ts          Shared Gemini client; GEMINI_API_KEY stays here
src/                      Web React DOM + Tailwind v4
  web-app/app.tsx         Web shell
  features/               braindump, focus, stats, tasks, unstick
  shared/                 New cross-feature web code
  services/               Web Firebase, auth, tasks, parking lot, API
  types/, data/
screens/                  Native screens in like-named folders
components/               Native primitives + web-app.tsx
hooks/                    Native session, data, voice
services/                 Native API client + services/db (TanStack DB)
theme/                    Native tokens and per-icon imports
firestore.rules           Deployed rules; tests in firestore-tests/
```

## Features (web)

| Feature | Main folder |
| --- | --- |
| Brain dump | `src/features/braindump/brain-dump-input/` |
| Task list | `src/features/tasks/task-list/` |
| Focus | `src/features/focus/focus/` |
| Unstick | `src/features/unstick/unstick-me-modal/` |
| Stats | `src/features/stats/dopamine-tracker/` |

Worked layout example: `src/features/tasks/task-list/`.

## Native screens

| Screen | Folder | Route |
| --- | --- | --- |
| Main (dump + list) | `screens/main-screen/` | `app/index.tsx` |
| Focus | `screens/focus/` | `app/focus.tsx` |
| Unstick | `screens/unstick/` | `app/unstick.tsx` |
| Onboarding | `screens/onboarding/` | `app/onboarding.tsx` |

## API routes

| Method | Path | File |
| --- | --- | --- |
| POST | `/api/untangle` | `app/api/untangle+api.ts` |
| POST | `/api/transcribe-audio` | `app/api/transcribe-audio+api.ts` |
| POST | `/api/breakdown-task` | `app/api/breakdown-task+api.ts` |
| POST | `/api/unstick-me` | `app/api/unstick-me+api.ts` |

## Commands that exist

From root `package.json`:

- `bun run web` — web UI + API (Expo; commonly port 8081)
- `bun run start` / `android` / `ios` — native
- `bun run lint` / `bun run lint:fix`
- `bun run fmt` / `bun run fmt:fix`
- `bun run test:firestore` — rules + emulator (needs Java)
- `bunx tsc --noEmit` — root tsconfig, one app
- `node .agents/skills/feature-based-architecture/scripts/validate.mjs`

There is no `bun run dev`, no root Express `server.ts`, and no
`mobile/package.json`.

## Doc drift

Treat these as historical if they disagree with the tree:

- `AGENTS.md` and `.cursor/rules/10-project-context.mdc` describe Vite +
  Express and a `mobile/` app.
- `HANDOFF.md` Phase 2 items may already exist in `services/db/`.
- Port 3000 appears in old notes; Expo web is not that script.

When you move a file, update every doc that names the old path in the same
change, including those stale files if you touched the path they name.
