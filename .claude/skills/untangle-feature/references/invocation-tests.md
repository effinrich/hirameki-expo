# Invocation tests

Use these to judge whether `untangle-feature` should load. They are
examples of phrasing, not a required suite to execute.

## Must load (10)

1. "Add a parking-lot prompt after the first physical step on web and native."
2. "Ship energy auto-detect for the brain dump, then verify it."
3. "Port the dopamine tracker empty state to the native main screen."
4. "Fix unstick so the 2-minute contract still starts focus on iOS."
5. "Implement guest-to-account copy for parking-lot items if it's missing."
6. "Rerun the last feature, but only the web side again."
7. "Update the previous result: QA said the unstick hook still expects an array."
8. "Complement the breakdown endpoint with the same field the web client already reads."
9. "Based on the last QA report, improve the filter chip so native matches web."
10. "Redo just the API contract for /api/untangle and leave the UI."

## Must not load (10)

Near-misses. Another skill, a direct answer, or a different harness.

1. "What does `src/features/focus/focus/focus.tsx` render?" — question, no change
2. "Explain why Jev picked that model." — `jev-explain`
3. "Could TypeSafe replace the unstick prompt?" — `typesafe-ai` brainstorm, no ship request
4. "Harness retrospective: the implementer kept opening mobile/." — `harness:evolve`
5. "Extract this 400-line task card into partials." — feature-based-architecture alone
6. "Add the feature-based-architecture skill to another repo." — skill install
7. "What's the Firestore path for tasks?" — single fact
8. "Format this one file with oxfmt." — no feature team
9. "Show the last commit that touched `server/gemini.ts`." — git history
10. "Export the task list table to a PNG." — not a product feature; a one-off artifact
