// Why a pending "Mark done" was saved. Only "unmount" must not navigate (the screen is already leaving).
export type ClaimCommitReason = "timeout" | "leave" | "unmount"
