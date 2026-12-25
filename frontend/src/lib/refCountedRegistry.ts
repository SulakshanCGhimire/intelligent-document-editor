/**
 * Keyed registry of expensive resources (e.g. collaboration sessions) with
 * reference counting and a grace period before disposal.
 *
 * Why the grace period: React StrictMode mounts, unmounts and re-mounts
 * components in development. Disposing synchronously on the first unmount
 * would destroy a resource the re-mount is about to use.
 *
 * - get(key):     create if missing and return it. Safe to call during render
 *                 (does not change the count). An unused resource is disposed
 *                 after `graceMs`.
 * - retain(key):  count a user (call from an effect).
 * - release(key): uncount; disposed after `graceMs` if nobody retained it again.
 */
export interface RefCountedRegistry<T> {
  get(key: string): T
  retain(key: string): void
  release(key: string): void
  has(key: string): boolean
}

interface Entry<T> {
  value: T
  count: number
  timer: ReturnType<typeof setTimeout> | null
}

export function createRefCountedRegistry<T>(
  create: (key: string) => T,
  dispose: (value: T, key: string) => void,
  graceMs = 5000,
): RefCountedRegistry<T> {
  const entries = new Map<string, Entry<T>>()

  const scheduleDisposeIfUnused = (key: string, entry: Entry<T>) => {
    if (entry.timer) clearTimeout(entry.timer)
    entry.timer = setTimeout(() => {
      entry.timer = null
      if (entry.count === 0 && entries.get(key) === entry) {
        entries.delete(key)
        dispose(entry.value, key)
      }
    }, graceMs)
  }

  return {
    get(key) {
      let entry = entries.get(key)
      if (!entry) {
        entry = { value: create(key), count: 0, timer: null }
        entries.set(key, entry)
        scheduleDisposeIfUnused(key, entry)
      }
      return entry.value
    },
    retain(key) {
      const entry = entries.get(key)
      if (!entry) return
      entry.count += 1
      if (entry.timer) {
        clearTimeout(entry.timer)
        entry.timer = null
      }
    },
    release(key) {
      const entry = entries.get(key)
      if (!entry || entry.count === 0) return
      entry.count -= 1
      if (entry.count === 0) scheduleDisposeIfUnused(key, entry)
    },
    has: key => entries.has(key),
  }
}
