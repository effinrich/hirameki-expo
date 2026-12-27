# Clerk auth (Hira)

Clerk handles Google and Apple sign-in. Firestore still keys documents by `request.auth.uid`. After a Clerk session exists, the app POSTs `/api/firebase-session` and signs into Firebase Auth with a custom token whose `uid` is the Clerk `sub` (`user_*`). AI routes verify the Clerk session JWT, not a Firebase ID token.

Guest dumps on this device are discarded on sign-in. They are not copied to the account.

## Clerk Dashboard

- Enable Native API.
- Production instance for `gethira.app`. Use the DNS records Clerk shows for that instance.
- `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` in EAS env and Worker `worker:assets`.
- Worker secrets: `CLERK_SECRET_KEY`; `CLERK_JWKS_URL` or `CLERK_ISSUER`; `CLERK_AUTHORIZED_PARTIES`.
- Native apps: iOS `app.gethira.ios`, Team `N4J4X997BZ`; Android `app.gethira.android` plus SHA-256 of Play App Signing and the upload keystore.
- Redirect allowlist: `https://app.gethira.app`, `https://untangle.effinrich-e13.workers.dev`, `https://staging-untangle.effinrich-e13.workers.dev`, Worker PR preview hosts, Clerk hosted-callback / Expo auth-session schemes.
- Google and Apple as **custom** credentials (not Clerk’s shared OAuth app).
- Apple is iOS-only native. A Services ID is not required for native Apple.

## Google Cloud OAuth (public client IDs)

- Web client — JS origins + redirects for Clerk + `app.gethira.app` + workers.dev → Clerk Google + `EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID` (native Google also requires this).
- iOS client — bundle `app.gethira.ios` → `EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID` and `EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME` for `@clerk/expo-google-signin`.
- Android client — package `app.gethira.android`, SHA-1 and SHA-256 → `EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID`.

Do not re-enable Google or Apple in Firebase Auth. That would mint different uids.

## Worker secrets (names)

`CLERK_SECRET_KEY`, `CLERK_JWKS_URL` or `CLERK_ISSUER`, `CLERK_AUTHORIZED_PARTIES`, `FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL`, `FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY`, optional `FIREBASE_SERVICE_ACCOUNT_PROJECT_ID`. Keep `GEMINI_API_KEY`.

The Firebase service account must belong to `auth-synth-503906` (the committed `firebase-applet-config.json` `projectId`). A mint against a different project returns 200 and then `signInWithCustomToken` fails.

## EAS

A new native build is required after the Clerk plugins. Expo Go cannot load `@clerk/expo-google-signin`.
