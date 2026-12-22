# Expo Simulators (remote iOS)

This Linux / Cursor Cloud VM has no Xcode. Native iOS verification uses **Expo Simulators**: a billed remote iPhone on Expo infrastructure, driven with `eas simulator:*` (alias `eas sim:*`) or the REST API.

The old one-shot `eas simulator --platform ios` command is gone. Use `eas simulator:start`. Blank sessions do not install Hira, Expo Go, or Metro — pass an application source or you get an empty phone.

Official walkthrough: https://docs.expo.dev/eas/simulators/get-started  
REST: https://docs.expo.dev/eas/simulators/reference/rest-api  
Skill: https://github.com/expo/skills/blob/main/plugins/expo/skills/eas-simulator/SKILL.md

## Auth (required on this VM)

Headless agents cannot `eas login` in a browser. Set `EXPO_TOKEN` (expo.dev → Account → Access Tokens). Never print, commit, or log the value.

```bash
npx --yes eas-cli@latest whoami
npx --yes eas-cli@latest simulator:availability --json
```

Stop if `whoami` is not logged in, or if availability is `{"available":false}`. Expo Simulators is paid-plan only. `.env.eas-simulator` is gitignored; it holds the session token.

Project id (`app.json` `extra.eas.projectId`): `aadbbbca-4f32-452e-a2ac-5433e9d6be1f`.

## Start (EAS CLI)

Always name the session. `--non-interactive` returns when the device is ready; it does **not** stop the session.

Fastest for JS that rides with Metro (Expo Go; custom native modules degrade):

```bash
EXPO_UNSTABLE_TUNNEL_V2=1 bunx expo start --tunnel
# copy the exp://… URL, then:
npx --yes eas-cli@latest simulator:start \
  --platform ios \
  --type agent-device \
  --expo-go \
  --sdk-version 58 \
  --open-url "exp://YOUR-TUNNEL-HOST" \
  --name "Hira native iOS HIG" \
  --max-duration-minutes 30 \
  --max-idle-time-minutes 10 \
  --non-interactive
```

Confirm live: `npx --yes eas-cli@latest simulator:get --json --non-interactive`  
Continue only when `status` is `IN_PROGRESS` and `remoteConfig` is present. The dotenv file alone is not proof.

Fixed UI (no Metro): SDK 58 simulator build, then `--build-id`. Existing SDK 52 simulator artifacts will not install.

```bash
npx --yes eas-cli@latest build --platform ios --profile preview-simulator --non-interactive
npx --yes eas-cli@latest simulator:start \
  --platform ios --type agent-device \
  --build-id <BUILD_ID> \
  --name "Hira preview-simulator" \
  --non-interactive
```

Live Fast Refresh: `development` already has `developmentClient: true` and `ios.simulator: true`. Add `expo-dev-client`, rebuild, then `--open-url "hira://expo-development-client/?url=<encoded-metro>"`.

## REST API

Same lifecycle without EAS CLI. Token in `Authorization: Bearer $EXPO_TOKEN`. Do not log `remoteConfig`.

```bash
curl -X POST "https://api.expo.dev/v2/device-run-sessions" \
  -H "Authorization: Bearer $EXPO_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "appId": "aadbbbca-4f32-452e-a2ac-5433e9d6be1f",
    "platform": "ios",
    "type": "agent-device",
    "name": "Hira native iOS HIG",
    "expoGo": true,
    "sdkVersion": "58",
    "openUrl": "exp://YOUR-TUNNEL-HOST",
    "maxDurationMinutes": 30,
    "maxIdleTimeMinutes": 10
  }'
```

Poll `GET /v2/device-run-sessions/:id` every five seconds until `status` is `in-progress` and `remoteConfig` is not `null`. Stop with `POST /v2/device-run-sessions/:id/stop`.

Choose at most one application source: `buildId`, `buildFingerprint`, `applicationArchiveUrl`, or `expoGo: true`.

## Drive the device

`simulator:exec` loads `.env.eas-simulator` and runs the controller. There is no `simulator:tap`.

```bash
npx --yes eas-cli@latest simulator:exec npx agent-device@latest open host.exp.Exponent --platform ios
npx --yes eas-cli@latest simulator:exec npx agent-device@latest snapshot -i
npx --yes eas-cli@latest simulator:exec npx agent-device@latest press 'label="Close"'
npx --yes eas-cli@latest simulator:exec npx agent-device@latest screenshot ./artifacts/home.png
```

iOS direct actions (any session type with a preview server):

```bash
npx --yes eas-cli@latest simulator:control screenshot.capture --output ./artifacts/screen.png
npx --yes eas-cli@latest simulator:control appearance.set dark
```

Handoff the session page / private preview URL to a desktop browser. Never `open` the preview URL on the simulator. Do not pass `--public-link` from an agent (that link lets anyone control the device).

## Stop

```bash
npx --yes eas-cli@latest simulator:stop
```

`--non-interactive` does not stop the remote phone. Always stop sessions this agent starts, including after errors.

## Do not

- Call the removed `eas simulator --platform ios` (no `:start`)
- Expect a session with no application source to show Hira
- Point the cloud sim at `192.168.*` Metro (use `--tunnel` / `EXPO_UNSTABLE_TUNNEL_V2=1`)
- Reuse SDK 52 simulator builds against this SDK 58 tree
- Commit `.env.eas-simulator` or print `remoteConfig` tokens
