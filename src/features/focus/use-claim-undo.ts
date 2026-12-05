import { useCallback, useEffect, useRef, useState } from "react"

import { UNDO_WINDOW_MS } from "./consts"

// Soft undo: the claim is shown at once, `onCommit` runs once after the window,
// on an explicit commit (leaving), or on unmount. Undo cancels it.
export function useClaimUndo(onCommit: () => void) {
  const [isPending, setIsPending] = useState(false)
  const pendingRef = useRef(false)
  const committedRef = useRef(false)
  const onCommitRef = useRef(onCommit)

  useEffect(() => {
    onCommitRef.current = onCommit
  })

  const commit = useCallback(() => {
    if (!pendingRef.current || committedRef.current) return
    committedRef.current = true
    pendingRef.current = false
    setIsPending(false)
    onCommitRef.current()
  }, [])

  useEffect(() => {
    if (!isPending) return
    const timeout = setTimeout(commit, UNDO_WINDOW_MS)
    return () => clearTimeout(timeout)
  }, [isPending, commit])

  useEffect(() => {
    return () => {
      if (pendingRef.current && !committedRef.current) {
        pendingRef.current = false
        setIsPending(false)
      }
    }
  }, [])

  const claim = () => {
    if (committedRef.current || pendingRef.current) return
    pendingRef.current = true
    setIsPending(true)
  }

  const undo = () => {
    pendingRef.current = false
    setIsPending(false)
  }

  return { isPending, claim, undo, commit }
}
