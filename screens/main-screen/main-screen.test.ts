import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { ACCOUNT_BUTTON_HIT_TARGET_PT } from "./consts"

const source = readFileSync(join(process.cwd(), "screens/main-screen/main-screen.tsx"), "utf8")
const accountSource = readFileSync(
  join(process.cwd(), "screens/main-screen/partials/main-account-button.tsx"),
  "utf8",
)
const composerSource = readFileSync(
  join(process.cwd(), "screens/main-screen/partials/main-composer.tsx"),
  "utf8",
)
const composerBannerSource = readFileSync(
  join(process.cwd(), "screens/main-screen/partials/main-composer-sign-in-banner.tsx"),
  "utf8",
)
const hooksSource = readFileSync(join(process.cwd(), "screens/main-screen/hooks.ts"), "utf8")
const screenSource = readFileSync(join(process.cwd(), "components/screen/screen.tsx"), "utf8")
const filterSource = readFileSync(
  join(process.cwd(), "screens/main-screen/partials/main-filter-sheet.tsx"),
  "utf8",
)
const listSource = readFileSync(
  join(process.cwd(), "screens/main-screen/partials/main-task-list.tsx"),
  "utf8",
)

describe("MainScreen sign-in banner", () => {
  test("shows the session sign-in error with a dismiss control", () => {
    expect(source).toContain("app.signInError")
    expect(source).toContain('actionLabel="Dismiss"')
    expect(source).toContain("onAction={app.clearSignInError}")
    expect(source).toContain('tone="info"')
    expect(source).not.toContain("EXPO_PUBLIC_GOOGLE")
  })

  test("keeps Apple and Google sign-in in the composer, not the header", () => {
    expect(accountSource).not.toContain("AppleSignInButton")
    expect(accountSource).toContain('accessibilityLabel="Sign in"')
    expect(accountSource).toContain("Keyboard.dismiss()")
    expect(composerSource).toContain("MainComposerSignInBanner")
    expect(composerBannerSource).toContain("AppleSignInButton")
    expect(composerBannerSource.indexOf("AppleSignInButton")).toBeLessThan(
      composerBannerSource.indexOf("Sign in with Google"),
    )
    expect(composerSource).toContain("disabled={!canSubmit || isRecording || isTranscribing}")
    expect(composerSource).not.toContain("emptyError")
  })

  test("does not keep an emptyError path on brain dump submit", () => {
    expect(hooksSource).not.toContain("emptyError")
    expect(hooksSource).toContain("if (!hasEnoughDumpText(text)) return")
    expect(hooksSource).toContain("canSubmit: hasEnoughDumpText(text)")
    expect(hooksSource).toContain("promptSignIn")
  })

  test("header Sign in works with the keyboard up and does not focus the dump input", () => {
    const promptStart = hooksSource.indexOf("const promptSignIn")
    const promptEnd = hooksSource.indexOf("const submit")
    const promptSignIn = hooksSource.slice(promptStart, promptEnd)
    expect(promptSignIn).toContain("Keyboard.dismiss()")
    expect(promptSignIn).toContain("inputRef.current?.blur()")
    expect(promptSignIn).not.toContain("focus()")
    expect(screenSource).toContain('keyboardShouldPersistTaps="handled"')
  })
})

describe("MainScreen account header control", () => {
  test("uses inline MainHeader with a 44pt target, not Stack.Toolbar or iOS headerRight", () => {
    expect(ACCOUNT_BUTTON_HIT_TARGET_PT).toBe(44)
    expect(source).toContain("<MainHeader")
    expect(source).not.toContain("headerRight:")
    expect(accountSource).not.toContain("Stack.Toolbar")
    expect(accountSource).not.toContain("HeaderToolbarButton")
    expect(accountSource).not.toContain("hitSlop")
    expect(accountSource).toContain("minWidth: ACCOUNT_BUTTON_HIT_TARGET_PT")
    expect(accountSource).toContain("minHeight: ACCOUNT_BUTTON_HIT_TARGET_PT")
    expect(accountSource).toContain("width: ACCOUNT_BUTTON_HIT_TARGET_PT")
    expect(accountSource).toContain("height: ACCOUNT_BUTTON_HIT_TARGET_PT")
    expect(accountSource).toContain('accessibilityLabel="Sign in"')
    expect(accountSource).toContain("Account, signed in as")
    expect(accountSource).toContain("Keyboard.dismiss()")
  })
})

describe("MainScreen density and filter", () => {
  test("sorts with a segmented control and life areas as chips", () => {
    expect(filterSource).toContain("SegmentedControl")
    expect(filterSource).toContain("FilterChip")
    expect(filterSource).toContain("flex-row flex-wrap gap-2")
    expect(filterSource).toContain('accessibilityLabel="Close"')
    expect(filterSource).toContain('label="Done"')
    expect(filterSource).toContain("SheetFooter")
    expect(filterSource).toContain("useFilterSheetDraft")
    expect(filterSource).not.toContain("OptionRow")
  })

  test("seeds filter draft only when the sheet opens, not while it stays open", () => {
    expect(hooksSource).toContain("sheetEpoch")
    expect(hooksSource).toContain("setSheetEpoch((n) => n + 1)")
    expect(source).toContain("key={view.sheetEpoch}")
    expect(hooksSource).not.toContain("wasOpen")
    expect(hooksSource).not.toContain("if (!visible) return")
  })

  test("promotes the stuck card above the list and uses the capture dock when populated", () => {
    expect(source).toContain("MainStuckCard")
    expect(source).toContain("openCount > 1")
    expect(source).toContain("MainCaptureDock")
    expect(source).toContain("MainCaptureSheet")
    expect(source).toContain("showStuck={false}")
    expect(listSource).toContain("buildTaskListRows")
    expect(listSource).toContain("FlatList")
    expect(listSource).not.toContain("FadeInDown")
  })

  test("presents the filter sheet as an iOS form sheet", () => {
    expect(filterSource).toContain('Platform.OS === "ios" ? "formSheet" : "pageSheet"')
    expect(filterSource).toContain('contentInsetAdjustmentBehavior="automatic"')
  })
})
