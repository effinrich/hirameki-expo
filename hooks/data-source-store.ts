import { useCallback, useRef, useSyncExternalStore } from "react"

export function useDataSourceStore<T>(initial: T) {
  const sourceRef = useRef(initial)
  const listenersRef = useRef(new Set<() => void>())
  const subscribe = useCallback((onStoreChange: () => void) => {
    listenersRef.current.add(onStoreChange)
    return () => {
      listenersRef.current.delete(onStoreChange)
    }
  }, [])
  const source = useSyncExternalStore(
    subscribe,
    () => sourceRef.current,
    () => initial,
  )
  const publish = useCallback((next: T) => {
    if (sourceRef.current === next) return
    sourceRef.current = next
    listenersRef.current.forEach((listener) => listener())
  }, [])

  return { source, publish }
}
