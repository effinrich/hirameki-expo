# Hira branding migration spec (2026-11-02)

For coding agents working on the codebase formerly called "Untangle". **This is a spec. It doesn't change any code.** Work in PRs that follow the engineering rules below.

## 1. Name rules

- **Hira** goes in every product, UI, store, legal and system string.
- **Hirameki** (ひらめき, "flash of insight") is allowed only in origin-story copy, for example an About page or a press blurb: "Hira comes from _hirameki_…". Never use it as the product name.
- **Untangle** must never appear in user-facing text. Remove it from internal identifiers too where that's safe (see §4).
- Store title: **Hira: ADHD Brain Dump**
- Domain: **gethira.app**. It is **not registered yet**. Don't hard-code it into live redirects, email senders or deep-link associations until Rich confirms the registration. Use a config value instead.
- Support email: `support@gethira.app` once the domain is registered. Until then, leave the current address as a config value.

## 2. Search terms (case-insensitive plus exact-case passes)

`untangle`, `Untangle`, `UNTANGLE`, `un-tangle`, `untangle_`, `untangle-`, `hirameki`, `Hirameki`, `HIRAMEKI`, `ひらめき`
Every hit gets one of three outcomes: rename it, keep it with a reason (bundle ID, origin copy, migration shim), or flag it for Rich.

## 3. Checklist by platform

### Web app

- [ ] `<title>` and title templates
- [ ] meta description, `application-name`, `apple-mobile-web-app-title`
- [ ] `manifest.webmanifest`: `name`, `short_name`, `description`, icons
- [ ] favicon set (see §5)
- [ ] OG and Twitter tags: `og:title`, `og:site_name`, `og:image`, `twitter:title`
- [ ] transactional email templates: subject lines, header, footer, sender display name
- [ ] legal pages (Privacy, Terms): company and app name, contact email, and the effective-date bump if the text changes
- [ ] in-app copy: onboarding, empty states, settings and About (put the origin story here)

### iOS

> **Expo source of truth (iOS and Android):** Make persistent native branding changes in `app.json` (`expo.name`, `ios.bundleIdentifier`, `android.package`, URL schemes, `ios.infoPlist` and plugin permission settings). The `ios/` and `android/` directories are generated and gitignored; do not rely on editing their files directly. Use Expo config plugins for native-only settings, then regenerate the native projects to verify the resulting values.

- [ ] `CFBundleDisplayName` / `INFOPLIST_KEY_CFBundleDisplayName` = `Hira`
- [ ] `CFBundleName` where it's user-visible
- [ ] Info.plist permission strings (`NS*UsageDescription`: microphone, speech, notifications, calendar, photos and so on). Replace "Untangle" with "Hira".
- [ ] `InfoPlist.strings` / `.xcstrings` localizations
- [ ] App Store Connect: name `Hira: ADHD Brain Dump`, subtitle, keywords, description, screenshots, promo text (Rich does this in ASC; agents draft the text)
- [ ] widgets, Siri/App Intents phrases, Share extension display names

> **Chosen ID root (Rich, Nov 2):** `app.gethira` (reverse-DNS of gethira.app). Since the app is unreleased, use iOS bundle ID `app.gethira`, Android `applicationId` and `namespace` `app.gethira`, and `app.gethira.*` packages. Exception: any ID already shipped to TestFlight external or Play keeps its old value. Lock this in once gethira.app is registered.

- [ ] Before changing native IDs, register matching Google OAuth clients (iOS bundle ID; Android package name and signing certificate), update `iosClientId` and `androidClientId` in `firebase-applet-config.json`, and configure the new native callback scheme in `app.json`. `services/google-oauth.ts` derives the redirect URI from the bundle/package ID, so verify `app.gethira:/oauthredirect` and complete Google sign-in on both native platforms before merging the ID migration.
- [ ] **Bundle ID:** use `app.gethira` (Nov 2: the app is unreleased). Exception: if an ID has already shipped to TestFlight external or the App Store, keep that old value — a new ID would create a new app and lose reviews, users, IAP and push tokens.

### Android

- [ ] `strings.xml` `app_name` and every localized `values-*/strings.xml`
- [ ] `android:label` on the application, activities and shortcuts
- [ ] Play listing: title `Hira: ADHD Brain Dump`, short and full description, graphics (Rich publishes)
- [ ] **`applicationId`:** same as iOS — use `app.gethira` unless it has already shipped to Play (changing a shipped ID creates a new app). `namespace` and Kotlin packages can change separately and optionally.

### Backend, API and services

- [ ] user-visible API strings and error messages, the OpenAPI `info.title`
- [ ] push notification titles and app name in payloads (APNs/FCM)
- [ ] email sender name `Hira` and from-address (switch to the gethira.app address only after the domain is registered and SPF/DKIM/DMARC are set)
- [ ] analytics app or project names (PostHog, Amplitude and similar): rename the display name only and keep the project IDs
- [ ] crash reporting (Sentry, Crashlytics): rename the project display names and keep the DSNs and keys
- [ ] env vars and config: add `APP_NAME=Hira` and `APP_DOMAIN`. For `UNTANGLE_*` vars, add a `HIRA_*` alias that falls back to the old name, then remove the old names in a later PR. Coordinate with Vercel/hosting env settings.
- [ ] deep links and URL schemes: **add** `hira://` and **keep** both live aliases, `untangle://` and `app.untangle.adhd`. Add universal/app links for gethira.app only after registration (AASA and `assetlinks.json`).
- [ ] support email domain: `support@gethira.app` after registration; forward the old address
- [ ] repo and package names (npm scope, Xcode target, Gradle module, repo name): **OPTIONAL and RISKY.** Do this last, in a separate PR, and only if Rich approves.

## 4. Grep and verify (required before each PR)

```bash
rg -n -i 'un-?tangle|hirameki|ひらめき' --hidden -g '!node_modules' -g '!.git' -g '!*.lock' -g '!Pods' -g '!build'
```

- [ ] Every remaining hit is listed in the PR description with a reason (bundle ID, alias, origin copy).
- [ ] Builds, tests and lint pass on all platforms.
- [ ] Manual check: home-screen name on iOS and Android, browser tab, PWA install name, a test email, a test push, the permission prompts.

## 5. Logo asset slots (the logo will be supplied separately; leave placeholders)

- **iOS:** a single 1024×1024 `AppIcon` in the asset catalog (Xcode generates the rest). If the project uses legacy sizes, provide 180, 167, 152, 120, 87, 80, 76, 60, 58, 40, 29 and 20 px. No alpha channel.
- **Android:** adaptive icon with a 108dp foreground and background layer plus a monochrome layer (Android 13+), with the logo inside the 66dp safe zone. Legacy mipmaps at mdpi 48, hdpi 72, xhdpi 96, xxhdpi 144 and xxxhdpi 192 px. Play Store icon 512×512.
- **Web:** `favicon.ico` (16/32/48), `favicon.svg`, `apple-touch-icon.png` 180, manifest icons at 192 and 512 plus a 512 maskable.
- **OG image:** 1200×630 PNG.
- Name the slots consistently so the logo drop is a single PR.

## 6. Landing page

- It already exists outside this repo (source not committed here; confirm the current checkout location with Rich): static, deployed on Vercel project **hira-site**.
- [ ] Check that its copy follows §1 (Hira; Hirameki only in the origin story).
- [ ] Hook up gethira.app as the Vercel domain after registration.
- [ ] Add the shared OG image and favicon once the logo arrives.

## 7. Risks

- **hira.app** is an existing Muslim prayer app. Expect name confusion, so always use the full "Hira: ADHD Brain Dump" in stores and ads.
- **Search crowding:** "Hira" is a common name with other products, so lean on "ADHD brain dump" keywords.
- **This is not a trademark clearance.** Rich needs to do a proper TM search (USPTO and other relevant jurisdictions) before heavy spend.

## 8. Engineering rules (Rich's preferences)

- **Squash merges** only.
- **Formatting-only changes go in their own PR**, and that commit is added to `.git-blame-ignore-revs`.
- **Never loosen lint rules** (no disabling, no broader ignores) to get the rename through.
- Suggested PR order: (1) web/backend strings and config aliases → (2) iOS strings → (3) Android strings → (4) logo assets → (5) domain, email and deep links after registration → (6) optional repo/package renames.
