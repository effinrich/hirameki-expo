# Firestore PERMISSION_DENIED — root-cause findings

## Summary (answer first)

**Root cause: the repo's `firestore.rules` were never applied to the named database.** The ruleset that is actually **published and released** on the named database `ai-studio-remixtangleadhdb-0e6f0f3e-28a1-4517-8b78-5d76b556f7c7` (project `auth-synth-503906`) is a hardcoded **deny-all** ruleset (`allow read, write: if false`), created `2026-09-25T07:30:54Z` and **never updated since**. Every authenticated write therefore fails with `PERMISSION_DENIED` → the SDK string "Missing or insufficient permissions." The "Deploy complete!" earlier today did **not** rebind this release: there is exactly **one** ruleset in the entire project, and it is the Sept‑25 deny‑all. The deploy wrote to a phantom/other target (most plausibly the non‑existent `(default)` database), not to the named database the app actually uses.

This is a **rules-layer** problem, **not** an IAM/API-layer problem. The Cloud Firestore API and the Firebase Rules API are both `ENABLED`. The `ERR_BLOCKED_BY_CLIENT` line is an independent client-side block (ad-blocker / extension) and is not the source of the permission rejection.

### Exact fix

Deploy the repo rules to the **named** database explicitly. The release binding must point at `cloud.firestore/ai-studio-remixtangleadhdb-...`, which only happens when the deploy targets that database. With firebase-tools@13 and the multi-database `firestore` array already in `firebase.json`, use the `--only` target that names the database:

```
npx -y firebase-tools@13 deploy \
  --only "firestore:ai-studio-remixtangleadhdb-0e6f0f3e-28a1-4517-8b78-5d76b556f7c7" \
  --project auth-synth-503906
```

Then re-verify the release now points at a NEW ruleset whose source is the repo rules (see "How to verify the fix" below). After that, the authenticated seed-task writes will be evaluated by the repo rules, which already accept the exact document shape the web path produces (the emulator suite proves this).

---

## Evidence

### 1. Rules layer — the published/released ruleset is deny-all (PRIMARY EVIDENCE)

Active release on the named database (Firebase Rules REST API, `GET /v1/projects/auth-synth-503906/releases`):

```
name:        projects/auth-synth-503906/releases/cloud.firestore/ai-studio-remixtangleadhdb-0e6f0f3e-28a1-4517-8b78-5d76b556f7c7
rulesetName: projects/auth-synth-503906/rulesets/df6ca887-7819-4989-870c-812ad7f37994
createTime:  2026-09-25T07:30:54.098208Z
updateTime:  2026-09-25T07:30:54.098208Z   <-- never updated since Sept 25
```

Source of the released ruleset `df6ca887-...` (`GET /v1/.../rulesets/df6ca887-...`):

```
===== FILE: deny-all-rules =====
rules_version = '2';
// Deny read/write access to all users under any conditions
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
createTime: 2026-09-25T07:30:53.726388Z
```

**This ruleset denies every read and write unconditionally.** It is not the repo's `firestore.rules` — the repo rules contain `isValidMicroTask`, owner checks, and per-subcollection `allow create` logic, none of which appear here.

Ruleset inventory for the whole project (`GET /v1/.../rulesets?pageSize=50`):

```
projects/auth-synth-503906/rulesets/df6ca887-7819-4989-870c-812ad7f37994  created=2026-09-25T07:30:53Z
```

**Exactly one ruleset exists.** If the "earlier today" `deploy` had succeeded against this project, a second (newer) ruleset would exist and the release would point at it. Neither is true → the deploy did not land on this project/database. With no `.firebaserc` in the repo (confirmed absent) and `firebase.json` using the multi-database `firestore` array, a bare `firebase deploy --only firestore:rules` resolves its target ambiguously; firebase-tools@13 treats `firestore:rules` against a multi-database config by database **target name**, and the named DB's long id was almost certainly not matched — the deploy reported success against a target that is not this release.

Database existence/type confirmed (`firestore:databases:get`):

```
Name:     projects/auth-synth-503906/databases/ai-studio-remixtangleadhdb-0e6f0f3e-28a1-4517-8b78-5d76b556f7c7
Type:     FIRESTORE_NATIVE
Location: us-west1
```

### 2. IAM / API layer — not the cause

Service state (`GET serviceusage.googleapis.com/v1/projects/auth-synth-503906/services/<svc>`):

```
firestore.googleapis.com       => ENABLED
firebaserules.googleapis.com   => ENABLED
```

Both required APIs are enabled, so the denial does not come from a disabled API. The request reaches Firestore and is rejected by the security-rules evaluation (deny-all), which is why the rejection carries the precise rules-layer string "Missing or insufficient permissions." rather than an API-not-enabled or IAM error.

Note on the earlier gcloud 403: querying the Rules REST API with a plain ADC token returned `403 SERVICE_DISABLED` naming consumer `projects/32555940559` (the gcloud SDK's own default project, not ours) — a **quota-project** artifact, not a real permission denial. Adding the header `x-goog-user-project: auth-synth-503906` to the same token resolved it and returned the data above. This is itself a concrete example of the user's warning that Google reuses "permission"/"denied" wording across unrelated layers.

### 3. Transport layer — `ERR_BLOCKED_BY_CLIENT` is a separate, client-side symptom

```
POST https://firestore.googleapis.com/google.firestore.v1.Firestore/Write/channel...&TYPE=terminate... net::ERR_BLOCKED_BY_CLIENT
```

`ERR_BLOCKED_BY_CLIENT` is Chrome's code for a request cancelled by a **browser extension** (ad-blocker, privacy/tracker blocker). `firestore.googleapis.com` is a common block target for these lists. Assessment:

- This is **not** the source of the "Missing or insufficient permissions." rejection. That error is a structured Firestore rules rejection surfaced through `handleFirestoreError` in `src/services/firestore-errors.ts` (the console object's keys `error/authInfo/operationType/path` match `FirestoreErrorInfo` exactly, and the inner message is the Firestore SDK's own "Missing or insufficient permissions."). A rules denial comes back over the WebChannel as a normal response, not as a blocked request.
- The blocked line is on a `TYPE=terminate` channel request — the SDK tearing down its Write stream — which is consistent with an independent extension block, and would at most cause flaky writes/retries, not a deterministic permission error on every seed write.
- **User test to isolate it:** reproduce in an Incognito window with all extensions disabled (or temporarily disable the ad-blocker for the app's origin). If `ERR_BLOCKED_BY_CLIENT` disappears but "Missing or insufficient permissions." persists, that confirms the two are unrelated and the permission error is purely the deny-all ruleset. After the rules fix, the permission error must be gone regardless of the extension state.

### 4. The document shape is already accepted by the repo rules (so deny-all is the only blocker)

The web write path is `saveTaskToFirestore` in `src/services/tasks.ts`. (Note: the brief said it calls `toTaskDoc`, but the live file builds an inline `sanitizedTask` object; `toTaskDoc` in `services/db/doc-shapes.ts` is the native path. Both produce rules-valid shapes.) For `seed-task-5` from `src/data/seed-data.ts` with uid `3F8YY3Lg1KdJVbeFrXvMIdFE8PO2`, the written document is:

```
id:                "seed-task-5"
userId:            "3F8YY3Lg1KdJVbeFrXvMIdFE8PO2"
title:             "Review auto-pay for internet bill"
firstPhysicalStep: "Open browser tab and check payment confirmation email"
estimatedMinutes:  4
energyLevel:       "low"
category:          "Finance / Admin"
priority:          "low"
whyItMatters:      "Avoids unwanted late fees and keeps internet steady"
substeps:          [ {id,text,completed}, {id,text,completed} ]   (list, size 2)
completed:         false
completedAt:       null
createdAt:         <ISO string>
```

Checked against repo `isValidMicroTask`:
- `hasAll([id,userId,title,firstPhysicalStep,category,completed,createdAt])` — present.
- `hasOnly([... estimatedMinutes, energyLevel, priority, whyItMatters, substeps, completedAt ...])` — every key is in the allow-list, including `completedAt`.
- `category` is a non-empty string ≤ 50 chars — `"Finance / Admin"` is 15 chars; the space and slash are irrelevant (no regex constraint on `category`, unlike `isValidId`). So the "only seed category with a space/slash" is a red herring for the rules.
- `completedAt == null` — explicitly allowed by `(!('completedAt' in data) || data.completedAt == null || ...)`.
- `substeps is list && size() <= 50` — a 2-element list passes; element shape is not constrained.

So the repo rules **accept** this document; the emulator suite (`bun test firestore-tests`) already confirms web- and native-shaped creates pass. The exclusive reason the live write fails is that the **released** ruleset is deny-all, not the repo rules.

---

## Conclusions

1. **Root cause (single, high-confidence):** the named database is still serving the Sept‑25 `deny-all-rules` ruleset. The repo's `firestore.rules` were never published to this release; the "earlier today" deploy did not target the named database (no new ruleset was ever created in the project).
2. Not an IAM/API issue — `firestore.googleapis.com` and `firebaserules.googleapis.com` are both `ENABLED`.
3. `ERR_BLOCKED_BY_CLIENT` is an unrelated client-side extension block; it does not produce the permission error and should be isolated via Incognito/extension-disabled testing.

## Recommendations (nothing implemented; read-only investigation)

1. **Deploy repo rules to the named database explicitly** (the fix). Because `firebase.json` uses the multi-database `firestore` array and no `.firebaserc`/target alias exists, target the database id directly:

   ```
   npx -y firebase-tools@13 deploy \
     --only "firestore:ai-studio-remixtangleadhdb-0e6f0f3e-28a1-4517-8b78-5d76b556f7c7" \
     --project auth-synth-503906
   ```

   If firebase-tools rejects targeting by raw database id, create a deploy target alias first, then deploy that target:

   ```
   npx -y firebase-tools@13 target:apply firestore untangle-db ai-studio-remixtangleadhdb-0e6f0f3e-28a1-4517-8b78-5d76b556f7c7 --project auth-synth-503906
   npx -y firebase-tools@13 deploy --only "firestore:untangle-db" --project auth-synth-503906
   ```

2. **How to verify the fix (read-only re-check after deploying):** re-query the release and confirm `rulesetName` is a NEW ruleset id (not `df6ca887-...`) with a fresh `updateTime`, and that its source is the repo rules (contains `isValidMicroTask`), not `deny-all-rules`:

   ```
   $token = gcloud auth print-access-token
   Invoke-RestMethod -Uri "https://firebaserules.googleapis.com/v1/projects/auth-synth-503906/releases" `
     -Headers @{ Authorization = "Bearer $token"; "x-goog-user-project" = "auth-synth-503906" }
   ```

   Then re-attempt a Google sign-in on web: the seed-task writes should succeed and the "Missing or insufficient permissions." errors should be gone.

3. **Independently, for transport:** have the user reproduce in Incognito with extensions disabled to clear `ERR_BLOCKED_BY_CLIENT`; consider documenting that an ad-blocker may block `firestore.googleapis.com`.

## Note on method

The Firebase Rules REST API initially returned `403 SERVICE_DISABLED` for the ADC token because no quota project was set (consumer `projects/32555940559`, the SDK default). Adding `x-goog-user-project: auth-synth-503906` to the same `gcloud auth print-access-token` credential resolved it — so the published rules WERE readable, and the report above is based on the actual live ruleset source, not an inference.
