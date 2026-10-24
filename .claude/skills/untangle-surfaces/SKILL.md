---
name: untangle-surfaces
description: >
  Maps an Untangle change onto the live Expo surfaces: web UI in src/,
  native screens, Expo Router API routes, and Firebase / TanStack DB.
  Use when scoping or implementing a feature, deciding web vs native
  vs API vs data, or reconciling stale AGENTS.md / HANDOFF.md paths.
  Do not use for a question about one file, for jev-explain, or for
  installing TypeSafe. Do not invent a Vite app or a mobile/ package.
---

# Untangle surfaces

The live repo is one Expo Router app. Agents that follow stale docs create
files no runtime will load. Read the tree first, then this map.

## When to read more

- Path list, route table, and doc-drift notes: [references/layout.md](references/layout.md)
- Architecture rules for new or moved React files: `.agents/skills/feature-based-architecture/SKILL.md`
- Gemini prompt-and-parse that could become a typed judgment: `.agents/skills/typesafe-ai/SKILL.md`

## Surfaces

| Surface | Live home | Change it when |
| --- | --- | --- |
| Web UI | `src/features/`, `src/web-app/`, `src/shared/`, `src/services/` | The browser UI or a web-only hook changes |
| Native UI | `screens/`, `components/` (except `web-app.tsx`), `hooks/`, `theme/` | The iOS/Android screen or a native primitive changes |
| API | `app/api/*+api.ts`, `server/gemini.ts` | Untangle, transcribe, breakdown, or unstick behavior changes |
| Data | `src/services/{firebase,auth,tasks,parking-lot}.ts`, `services/firebase.ts`, `services/db/` | Auth, sync, guest cache, or Firestore shape changes |
| Routes | `app/*.tsx` | A URL or native modal target changes |

Web entry is `components/web-app.tsx` (`'use dom'`), which mounts
`src/web-app/app.tsx`. Native routes in `app/` re-export screens. Do not
add a `mobile/` app or a root `server.ts` Express stack.

## How to pick surfaces

1. Name the user-visible behavior.
2. Find the current producer (API or DB write) and the current consumers
   (web hook, native hook).
3. Mark a surface yes only if that behavior is wrong or missing there.
4. If web and native share the behavior, both UI surfaces are in play
   unless the user limited the request to one platform.
5. Platform-only work (haptics, notifications, brown noise, DOM voice
   input) stays on that platform.

## Shared vs split code

Web and native already have parallel clients (`src/services/api.ts` and
`services/api.ts`) and parallel data layers. Do not merge them in a feature
change. Keep the JSON contracts aligned instead.

New cross-feature web code goes in `src/shared/{ui,hooks,types,consts,utils}`.
Existing app-level web files stay in `src/services/`, `src/types/`, `src/data/`.

## Product constraints that affect placement

Untangle lowers initiation friction for ADHD. A new control that asks the
user to classify, prioritize, or configure before they can dump or start
belongs behind an existing action, not in front of it.
