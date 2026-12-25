import { useEffect } from 'react'
import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'
import { IndexeddbPersistence } from 'y-indexeddb'
import { createRefCountedRegistry } from '../lib/refCountedRegistry'

export const WS_URL: string = import.meta.env.VITE_YJS_WS_URL ?? 'wss://demos.yjs.dev/ws'

/**
 * The original single room. Kept as the default so content already cached in
 * users' IndexedDB under this name keeps loading.
 */
export const DEFAULT_ROOM = 'intelligent-doc-editor-room-alpha'

export interface CollabSession {
  roomName: string
  ydoc: Y.Doc
  provider: WebsocketProvider
  persistence: IndexeddbPersistence
  destroy: () => void
}

function createSession(roomName: string): CollabSession {
  const ydoc = new Y.Doc()
  const provider = new WebsocketProvider(WS_URL, roomName, ydoc)
  const persistence = new IndexeddbPersistence(roomName, ydoc)
  persistence.on('synced', () => {
    console.log(`[collab] "${roomName}" loaded from local IndexedDB cache`)
  })
  return {
    roomName,
    ydoc,
    provider,
    persistence,
    destroy() {
      provider.destroy()
      void persistence.destroy()
      ydoc.destroy()
    },
  }
}

const registry = createRefCountedRegistry<CollabSession>(createSession, session => session.destroy())

/**
 * One Y.Doc + provider + IndexedDB cache per document (room).
 * Replaces the former module-level singletons so several documents can exist.
 */
export function useCollabSession(roomName: string = DEFAULT_ROOM): CollabSession {
  const session = registry.get(roomName)
  useEffect(() => {
    registry.retain(roomName)
    return () => registry.release(roomName)
  }, [roomName])
  return session
}
