# QA report

## Gate

`bun run verify:gates` → `_workspace/gates.json` verdict **pass**. All three commands exit 0.

- `bun run lint` exit 0 (warnings only; no new errors)
- `bunx tsc --noEmit` exit 0
- feature layout: `OK feature-based architecture: src/features/braindump, src/features/focus, src/features/stats, src/features/tasks, src/features/unstick`

`bun test`: **210 pass, 23 skip, 0 fail**

## Contracts

Finish still writes the existing `completed` boolean immediately. Undo sets it false. No API or Firestore shape change.

## Browser (web, localhost:8081)

- Empty dump: Break it down `disabled` + `aria-disabled="true"`. After typing: both false.
- Marking a step done shows `Marked "…" done.` with Undo and Dismiss. No `Undo available · Ns` countdown. Undo restores the open step.
- Focus timer shows `-5 min` next to `+5 min`. After one subtract (~10 → ~5), a second subtract is disabled (`aria-disabled="true"`) because remaining < 5 minutes. Time does not go below zero.
- Claim the win closes the dialog immediately and shows the same undo bar. No pending countdown UI.
- No `border-dashed` nodes. Add-a-step form has no stray `-` fragments.
- Console errors: 0.

Native shake and the RN confetti overlay were not exercised in this web session.
