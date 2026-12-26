import { useEffect, useMemo, useState } from 'react'
import type * as Y from 'yjs'
import { createCommentStore, type CommentStore, type CommentThread } from './commentStore'

/** Live list of comment threads for a document, kept in sync with Yjs. */
export function useComments(ydoc: Y.Doc): { threads: CommentThread[]; store: CommentStore } {
  const store = useMemo(() => createCommentStore(ydoc), [ydoc])
  const [threads, setThreads] = useState<CommentThread[]>(() => store.list())

  useEffect(() => {
    const refresh = () => setThreads(store.list())
    refresh()
    return store.subscribe(refresh)
  }, [store])

  return { threads, store }
}

export function formatCommentTime(iso: string, locale?: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}
