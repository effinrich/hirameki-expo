# a11y: Close 44pt, Sign in with keyboard up

## Close

`HeaderToolbarButton` on iOS was a native `Stack.Toolbar.Button` (36pt). It now uses a 36pt `Pressable` plus 4pt `hitSlop` so the visible glyph stays 36pt and the hit target is 44pt on both axes.

## Sign in

`promptSignIn` was focusing the brain-dump field, which kept or raised the keyboard and hid the composer sign-in panel. It now dismisses the keyboard, blurs the dump input, then shows the panel. `Screen` already uses `keyboardShouldPersistTaps="handled"`.
