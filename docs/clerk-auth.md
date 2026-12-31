# Clerk auth checklist (Hira)

Clerk handles Google (all platforms) and Apple (iOS native). Firestore still keys documents by `request.auth.uid`. After a Clerk session exists, the app POSTs `/api/firebase-session` and signs into Firebase Auth with a custom token whose `uid` is the Clerk `sub` (`user_*`). AI routes verify the Clerk session JWT, not a Firebase ID token.

Guest dumps on this device are discarded on sign-in. They are not copied to the account.

Production Clerk keys (`pk_live_` / production JWKS) work only on `gethira.app` and its subdomains. `*.workers.dev` previews must use the **development** instance keys (`pk_test_` / development JWKS). Do not put workers.dev hosts on a production Clerk redirect allowlist.

## Where the values live

`clerk-public-config.json` is the source of truth for every public Clerk value: publishable key, authorized parties, and Google client IDs, with one block per environment. The Worker derives the Clerk issuer and JWKS URL from the publishable key. None of these are secrets; a publishable key is the base64 of the Frontend API host.

- **Web** picks the block from the hostname: `gethira.app` and its subdomains use `production`, everything else uses `development`. Staging and production serve the same bundle, so this cannot be a build variable.
- **Native** picks it from `EXPO_PUBLIC_HIRA_ENV` (set per profile in `eas.json`, and in `release-please.yml` for OTA updates).
- **Worker** picks it from `HIRA_ENV` (`vars` and `previews.vars` in `wrangler.jsonc`).

A blank value falls back to the matching `EXPO_PUBLIC_CLERK_*` or `CLERK_*` variable described below. Once a value is in the file, delete the copies in GitHub, EAS and Cloudflare. Only `FIREBASE_SERVICE_ACCOUNT_*` and the AI keys need to be Worker secrets.

---

## (a) Clerk Dashboard

Cites: [Deploy to production](https://clerk.com/docs/guides/development/deployment/production), [Instances](https://clerk.com/docs/guides/development/managing-environments), [Satellite domains](https://clerk.com/docs/guides/dashboard/dns-domains/satellite-domains), [Pricing](https://clerk.com/pricing), [Expo production](https://clerk.com/docs/guides/development/deployment/expo), [Expo Google](https://clerk.com/docs/expo/guides/configure/auth-strategies/sign-in-with-google), [Expo Apple](https://clerk.com/docs/expo/guides/configure/auth-strategies/sign-in-with-apple), [Manual JWT verification](https://clerk.com/docs/guides/sessions/manual-jwt-verification), [Session tokens](https://clerk.com/docs/guides/sessions/session-tokens).

### Production instance + primary domain

1. Open the Clerk Dashboard. At the top, select **Development** to open the instance dropdown. Select **Create production instance**.
2. When prompted, set the primary domain to `gethira.app` (root, not `app.gethira.app`). Hobby includes one custom domain. Satellite domains are Pro — do **not** add `app.gethira.app` as a satellite. Sessions already work across subdomains of the root domain (`app.gethira.app` is a subdomain of `gethira.app`).
3. SSO connections, Integrations, and Paths do not copy from Development. Set them again on Production. Users do not copy either.

### DNS (Clerk → Cloudflare)

1. Dashboard → **Domains**. Copy the DNS records Clerk shows for this production instance.
2. Add them in Cloudflare on zone `gethira.app`. Set each Clerk CNAME to **DNS only** (grey cloud), not proxied. Clerk's DNS check fails if the record is reverse-proxied.
3. Propagation can take up to 48 hours. When the Dashboard home page shows **Deploy certificates**, press it.

### Native applications

1. Instance dropdown: Production selected.
2. Dashboard → **Native applications**. Enable **Native API**. Production requests fail with `native_api_disabled` if this is off.
3. **iOS:** **Add iOS app**. App ID Prefix `N4J4X997BZ`. Bundle ID `app.gethira.ios`. Copy the App ID Prefix from Apple Developer → Identifiers (label **App ID Prefix**).
4. **Android:** **Add Android app**. Package `app.gethira.android`. SHA-256 fingerprints for both the Play app-signing key and the upload keystore (Clerk's Android form asks for SHA-256, not SHA-1).
5. Scroll to **Allowlist for mobile SSO redirect**. Add custom redirect URLs used when SSO finishes in a native browser or webview. Clerk's default is `{bundleIdentifier}://callback` (`app.gethira.ios://callback`). Do not add `*.workers.dev` hosts here.

### SSO connections

1. Dashboard → **SSO connections**.
2. **Google:** **Add connection** → **For all users** → Google. Toggle **Enable for sign-up and sign-in** and **Use custom credentials**. Copy **Authorized Redirect URI** (carry it to the Google Cloud Web client). After you have the Web Client ID and Client Secret from Google, paste them into this connection and **Save**.
3. **Apple:** **Add connection** → **For all users** → Apple. Toggle **Enable for sign-up and sign-in**. At the top of the page, **Enable connection**. Native-only Apple does **not** need an Apple Services ID or key; Clerk uses the iOS app on **Native applications** instead. A Services ID is only for hosted / Account Portal (browser) Apple.

### API keys (publishable key, JWKS, issuer)

Dashboard → **API keys**.

- **Publishable Key** is on this page (`pk_live_` on Production, `pk_test_` on Development). Carry it to `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` for that environment.
- **Frontend API URL** (FAPI) is on this same **API keys** page. Production looks like `https://clerk.gethira.app`; development looks like `https://<slug>.clerk.accounts.dev`.
- **JWKS URL** is the Frontend API URL plus `/.well-known/jwks.json`. Clerk also lists the JWKS URL / JWKS Public Key on **API keys**. Prefer the JWKS URL over a copied PEM. Carry it to Worker secret `CLERK_JWKS_URL` (or set `CLERK_ISSUER` to the Frontend API URL and the Worker derives JWKS as `{issuer}/.well-known/jwks.json`).
- `iss` on session tokens is that Frontend API URL. The Worker does not use `CLERK_SECRET_KEY`.

### `CLERK_AUTHORIZED_PARTIES`

Web session tokens include `azp` = the browser `Origin` (typically `https://app.gethira.app`). Native API tokens may omit `azp` when `Origin` is empty. The Worker accepts a missing `azp` and still checks signature, `iss`, `exp`/`nbf`. If `azp` is present it must be in this comma-separated allowlist. Put `https://app.gethira.app` here. Do not put workers.dev origins on the production allowlist.

---

## (b) Google Cloud Console

Cite: [Expo Sign in with Google](https://clerk.com/docs/expo/guides/configure/auth-strategies/sign-in-with-google).

Create **three** OAuth 2.0 clients (iOS, Android, and Web). Even a native app needs the Web client for Clerk's token verification. Clerk accepts the native Google ID token only if `aud` is the **Web** Client ID set on the Clerk Google connection.

1. APIs & Services → **Credentials** → **Create Credentials** → **OAuth client ID**. Configure the consent screen if asked.
2. **Web application:** under **Authorized redirect URIs**, **Add URI** and paste Clerk's **Authorized Redirect URI** from the production Google SSO connection. Carry **Client ID** + **Client Secret** back to that Clerk connection (**Use custom credentials**). Carry the Web Client ID to `EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID`.
3. **iOS:** Bundle ID `app.gethira.ios`. Carry **Client ID** to `EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID`. `EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME` is `com.googleusercontent.apps.` plus the iOS Client ID prefix (the part before `.apps.googleusercontent.com`).
4. **Android:** Package `app.gethira.android`. Google's Android client form asks for **SHA-1**. Use SHA-1 of both Play app-signing and upload keys. Carry **Client ID** to `EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID`. (Clerk **Native applications** still wants SHA-256 for the Android app.)

Development instance / workers.dev previews: create a **separate** development Web client whose redirect URI is the development Clerk **Authorized Redirect URI**, and use development Clerk + Google env vars. Do not reuse production Google credentials on workers.dev.

---

## (c) Apple Developer

Cites: [Expo Sign in with Apple](https://clerk.com/docs/expo/guides/configure/auth-strategies/sign-in-with-apple), [Deploy to production — OAuth credentials](https://clerk.com/docs/guides/development/deployment/production).

Native-only (this app):

1. Identifiers → App ID `app.gethira.ios`: enable **Sign in with Apple**.
2. Copy **App ID Prefix** (`N4J4X997BZ`) into Clerk **Native applications** with Bundle ID `app.gethira.ios`.
3. Clerk **SSO connections** → Apple, **Enable for sign-up and sign-in**, **Enable connection**.
4. Do **not** create a Services ID or Apple private key for this native-only flow. Clerk: "A native-only Apple flow uses your app's registration on the Native applications page instead of an Apple Services ID and key." A Services ID is required only if Account Portal / hosted auth runs Apple in a browser.

---

## (d) Firebase

Mint target is the committed `firebase-applet-config.json` `projectId` (`auth-synth-503906`).

1. Google Cloud / Firebase console for `auth-synth-503906` → service account key.
2. Carry `FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL`, `FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY`, optional `FIREBASE_SERVICE_ACCOUNT_PROJECT_ID` into Worker secrets.
3. Do **not** re-enable Google or Apple in Firebase Auth. That would mint different uids.

---

## (e) Expo EAS

Cites: [Expo Sign in with Google](https://clerk.com/docs/expo/guides/configure/auth-strategies/sign-in-with-google) (EAS inlines `EXPO_PUBLIC_*` only into app source; `@clerk/expo` reads `extra` in the app config for production bundles).

Set these by **EAS environment** (`preview` vs `production` in `eas.json`). Names only:

| Name | Production | Preview / simulator / workers.dev |
| --- | --- | --- |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Production `pk_live_` | Development `pk_test_` |
| `EXPO_PUBLIC_CLERK_GOOGLE_WEB_CLIENT_ID` | Production Web client | Development Web client |
| `EXPO_PUBLIC_CLERK_GOOGLE_IOS_CLIENT_ID` | iOS client | same or development iOS client |
| `EXPO_PUBLIC_CLERK_GOOGLE_IOS_URL_SCHEME` | reversed iOS client prefix | matching scheme |
| `EXPO_PUBLIC_CLERK_GOOGLE_ANDROID_CLIENT_ID` | Android client | matching Android client |

Then cut a **new native build**. Expo Go cannot load `@clerk/expo-google-signin`.

---

## (f) Cloudflare

Cites: [Manual JWT verification](https://clerk.com/docs/guides/sessions/manual-jwt-verification), [Deploy to production — DNS / Cloudflare](https://clerk.com/docs/guides/development/deployment/production).

**Worker secrets** (`wrangler secret put <NAME>` on production; preview/staging via `scripts/write-worker-secrets-file.mjs`):

- `CLERK_JWKS_URL` **or** `CLERK_ISSUER` (Frontend API URL). Production values on the production Worker; development values on workers.dev previews.
- `CLERK_AUTHORIZED_PARTIES` — comma-separated origins; production includes `https://app.gethira.app`.
- `FIREBASE_SERVICE_ACCOUNT_CLIENT_EMAIL`
- `FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY`
- optional `FIREBASE_SERVICE_ACCOUNT_PROJECT_ID`
- Keep `GEMINI_API_KEY`.

**DNS:** Clerk **Domains** records on zone `gethira.app`, DNS-only (not proxied).

---

## App wiring (already in this repo)

Web Google SSO uses `useSSO` from `@clerk/expo/experimental`. Keep `expo-auth-session` and `expo-web-browser`. After SSO, `clerk.setActive` when `createdSessionId` is present (or mint if `clerk.session` is already active), then `getToken({ skipCache: true })`, then POST `/api/firebase-session`. Native Google/Apple use `useSignInWithGoogle` / `useSignInWithApple`.
