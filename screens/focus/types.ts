// Why a pending "Mark done" was saved. commit is only invoked with "timeout"; leave and unmount cancel.
export type ClaimCommitReason = "timeout"

export type NotificationPermissionState = "checking" | "undetermined" | "granted" | "denied"

export type FocusStartMode = "wait" | "ask-first" | "auto"
