# a11y: Close 44pt, Sign in with keyboard up

## Close

`HeaderToolbarButton` on iOS was a native `Stack.Toolbar.Button` (36pt). RN `hitSlop` does not extend past the parent, and `Stack.Toolbar.View` is the parent, so slop cannot make a 36pt box 44pt. The iOS control is now a 44×44 `Pressable` (`minWidth`/`minHeight` 44) with the 22pt glyph centered. This environment has no iOS simulator, so toolbar clipping of a 44pt custom view was not observed on device.

## Sign in

`promptSignIn` was focusing the brain-dump field, which kept or raised the keyboard and hid the composer sign-in panel. It now dismisses the keyboard, blurs the dump input, then shows the panel. `Screen` already uses `keyboardShouldPersistTaps="handled"`.

## Dump length

`hasEnoughDumpText` enables Break it down at `MIN_DUMP_TEXT_LENGTH` (5) trimmed characters. Native `canSubmit` / submit and web footer `canSubmit` / `submitDump` all use that helper.
