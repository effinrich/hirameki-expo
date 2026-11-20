---
trigger: always_on
description: Intake, git/PR workflow, lint policy, secrets, spending, and definition of done.
---

# Agent workflow

Full text: `AGENTS.md`. Product briefing: `HANDOFF.md`. Run book: `README.md`.

## Intake

- Autonomous pickup: only GitHub issues labelled `agent-ready`. Do not add that label. Direct chat from Rich is assignment.
- The issue's **Done when** is completion. No scope creep. **Out of scope** is a hard wall.

## Git, branches, and PRs

- Branch: `agent/<issue#>-<slug>`. Never push `main`. Never merge. Rich squash-merges every PR.
- Commit on the issue branch; push it; open a **ready for review** PR unless told draft.
- Title: conventional commit with issue ref (`fix(#12): …`). Body: `Closes #N` and a **Verified** list.
- Format-only changes are their own PR (for `.git-blame-ignore-revs`, created if missing). Do not mix them with behavior.

## Lint and format

- oxlint with type-aware rules (`oxlint-tsgolint`, `.oxlintrc.json` `options.typeAware: true`). Never loosen, disable, or suppress rules; fix the code.
- oxfmt with sorted imports. Do not mass-reformat unrelated files.

## Hard boundaries

- Never commit or print secrets (`.env`, Gemini/OAuth/Cloudflare/EAS tokens; Firebase values beyond what is already public in the repo).
- No spending (`eas build` / `eas submit` / paid deploys).
- Do not change `firestore.rules`, OAuth client config, `app.json` identifiers/bundle IDs/schemes/`extra.eas.projectId`, or `eas.json` without a prominent PR note.

## Definition of done

A green build is not done. Checks must pass **and** any UI change must be rendered (`bun run web`, screenshot on the PR). Native-only changes cannot be visually verified here; say so in **Verified**.
