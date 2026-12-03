# EAS cloud iOS simulator (Windows)

`eas simulator --platform ios` alone starts a **blank** remote iPhone. It does not install Hira, Expo Go, or connect Metro. That is why the browser preview looks like an empty phone shell.

LAN Metro (`exp://192.168.…`) cannot reach Expo’s hosted Mac. Use a tunnel, or install a prebuilt simulator binary that embeds JS.

## Fastest: Expo Go + Metro tunnel

Speech fix in `services/on-device-speech.native.ts` rides with Metro. Custom native modules (e.g. speech) degrade in Expo Go; do not expect full native feature parity.

```powershell
# Terminal A — Metro reachable from the cloud Mac
bunx expo start --tunnel

# Copy the printed exp://… URL, then Terminal B:
eas simulator --platform ios --expo-go --open-url "exp://YOUR-TUNNEL-HOST"
```

Open the printed `/preview` URL. Stop with `eas simulator:stop`.

## Fixed UI (no Metro): preview-simulator build

Existing simulator builds on the account are **SDK 52**. This repo is **SDK 58** — rebuild before installing.

```powershell
eas build --platform ios --profile preview-simulator --non-interactive
# wait for finish, copy Build ID, then:
eas simulator --platform ios --build-id <BUILD_ID>
```

`preview-simulator` embeds JS at build time (`developmentClient` is false). Local Metro/speech fixes are **not** on that binary until you rebuild.

## Live Fast Refresh: development client

`eas.json` `development` already has `developmentClient: true` and `ios.simulator: true`. Add `expo-dev-client` before relying on that profile, then rebuild for SDK 58:

```powershell
bunx expo install expo-dev-client
eas build --platform ios --profile development --non-interactive

bunx expo start --tunnel
# URL-encode the Metro URL for the query param:
$metro = "http://YOUR-TUNNEL-HOST"   # or exp://… from the CLI
$enc = [uri]::EscapeDataString($metro)
eas simulator --platform ios --build-id <DEV_BUILD_ID> --open-url "hira://expo-development-client/?url=$enc"
```

## Do not

- Expect a blank `eas simulator` session to show Hira
- Point the cloud sim at `192.168.*` Metro
- Reuse October SDK 52 simulator artifacts against this SDK 58 tree
