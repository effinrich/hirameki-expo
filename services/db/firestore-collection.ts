import type { CollectionConfig, StorageApi } from "@tanstack/db"
import { type Firestore, collection, onSnapshot } from "firebase/firestore"

export interface FirestoreCollectionConfig<T extends object> {
  id: string
  firestore: Firestore
  path: string
  cache: StorageApi
  cacheKey: string
  getKey: (item: T) => string
  fromDoc: (data: unknown) => T
  onError?: (error: unknown) => void
}

function readCache<T extends object>(
  cache: StorageApi,
  cacheKey: string,
  fromDoc: (data: unknown) => T,
): T[] {
  try {
    const raw = cache.getItem(cacheKey)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.map((item) => fromDoc(item)) : []
  } catch {
    return []
  }
}

/**
 * Read side of a signed-in collection: shows the device cache immediately, then mirrors the
 * Firestore collection live. Writes go through the offline outbox, not collection handlers.
 */
export function firestoreCollectionOptions<T extends object>(
  config: FirestoreCollectionConfig<T>,
): CollectionConfig<T, string> {
  const { firestore, path, cache, cacheKey, getKey, fromDoc, onError } = config

  return {
    id: config.id,
    getKey,
    gcTime: 0,
    sync: {
      sync: ({ begin, write, commit, markReady }) => {
        let known = new Map<string, string>()
        let ready = false
        const markReadyOnce = () => {
          if (ready) return
          ready = true
          markReady()
        }
        const cached = readCache(cache, cacheKey, fromDoc)

        if (cached.length > 0) {
          begin()
          for (const item of cached) {
            known.set(getKey(item), JSON.stringify(item))
            write({ type: "insert", value: item })
          }
          void commit()
          markReadyOnce()
        }

        const unsubscribe = onSnapshot(
          collection(firestore, path),
          (snapshot) => {
            // A cache-only snapshot (e.g. an offline cold start) can be empty or partial, so it
            // may add and update items but never delete them or replace the device cache.
            const fromServer = !snapshot.metadata.fromCache
            const next = fromServer ? new Map<string, string>() : new Map(known)
            const items: T[] = []
            begin()
            snapshot.forEach((docSnap) => {
              const item = fromDoc(docSnap.data())
              const key = getKey(item)
              const json = JSON.stringify(item)
              next.set(key, json)
              items.push(item)
              const previous = known.get(key)
              if (previous === undefined) write({ type: "insert", value: item })
              else if (previous !== json) write({ type: "update", value: item })
            })
            if (fromServer) {
              for (const [key, json] of known) {
                if (!next.has(key)) {
                  const parsed: unknown = JSON.parse(json)
                  write({ type: "delete", value: fromDoc(parsed) })
                }
              }
            }
            void commit()
            known = next
            if (fromServer) cache.setItem(cacheKey, JSON.stringify(items))
            markReadyOnce()
          },
          (error) => {
            onError?.(error)
            markReadyOnce()
          },
        )

        return () => unsubscribe()
      },
    },
  }
}
