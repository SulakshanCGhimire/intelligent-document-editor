import * as Y from 'yjs'

/**
 * Comment threads stored inside the shared Y.Doc, so they sync between
 * collaborators and persist with the document (IndexedDB / server).
 *
 * Layout:  ydoc.getMap('comments')  ->  threadId -> Y.Map {
 *   id, quotedText, createdAt, resolved, resolvedBy, resolvedAt,
 *   messages: Y.Array<Y.Map { id, author, text, createdAt }>   // [0] is the root comment
 * }
 *
 * The highlighted range itself is the `comment` mark in the editor document
 * (see extensions/CommentMark.ts); the mark's commentId equals the thread id.
 */

export interface CommentAuthor {
  id: string
  name: string
  color?: string
}

export interface CommentMessage {
  id: string
  author: CommentAuthor
  text: string
  createdAt: string // ISO 8601
}

export interface CommentThread {
  id: string
  quotedText: string
  createdAt: string // ISO 8601
  resolved: boolean
  resolvedBy: CommentAuthor | null
  resolvedAt: string | null
  messages: CommentMessage[]
}

export const COMMENTS_MAP_NAME = 'comments'
const QUOTE_LIMIT = 60

export function randomId(prefix: string): string {
  const c = globalThis.crypto
  const body = c?.randomUUID
    ? c.randomUUID().replace(/-/g, '').slice(0, 12)
    : Math.random().toString(36).slice(2, 14).padEnd(12, '0')
  return `${prefix}_${body}`
}

export function truncateQuote(text: string): string {
  return text.length > QUOTE_LIMIT ? text.slice(0, QUOTE_LIMIT) + '...' : text
}

function makeMessage(author: CommentAuthor, text: string, now: string): Y.Map<unknown> {
  const m = new Y.Map<unknown>()
  m.set('id', randomId('msg'))
  m.set('author', author)
  m.set('text', text)
  m.set('createdAt', now)
  return m
}

function readMessage(m: Y.Map<unknown>): CommentMessage {
  return {
    id: m.get('id') as string,
    author: m.get('author') as CommentAuthor,
    text: m.get('text') as string,
    createdAt: m.get('createdAt') as string,
  }
}

function readThread(t: Y.Map<unknown>): CommentThread {
  const messages = (t.get('messages') as Y.Array<Y.Map<unknown>> | undefined)?.toArray().map(readMessage) ?? []
  return {
    id: t.get('id') as string,
    quotedText: (t.get('quotedText') as string) ?? '',
    createdAt: t.get('createdAt') as string,
    resolved: Boolean(t.get('resolved')),
    resolvedBy: (t.get('resolvedBy') as CommentAuthor | null) ?? null,
    resolvedAt: (t.get('resolvedAt') as string | null) ?? null,
    messages,
  }
}

export interface AddThreadInput {
  id?: string
  quotedText: string
  author: CommentAuthor
  text: string
  now?: string
}

export interface CommentStore {
  addThread(input: AddThreadInput): string
  reply(threadId: string, input: { author: CommentAuthor; text: string; now?: string }): boolean
  resolve(threadId: string, by: CommentAuthor, now?: string): boolean
  reopen(threadId: string): boolean
  deleteThread(threadId: string): boolean
  list(): CommentThread[]
  subscribe(callback: () => void): () => void
}

export function createCommentStore(ydoc: Y.Doc): CommentStore {
  const root = ydoc.getMap<Y.Map<unknown>>(COMMENTS_MAP_NAME)
  const iso = (now?: string) => now ?? new Date().toISOString()

  return {
    addThread({ id, quotedText, author, text, now }) {
      const threadId = id ?? randomId('comment')
      const stamp = iso(now)
      ydoc.transact(() => {
        const thread = new Y.Map<unknown>()
        thread.set('id', threadId)
        thread.set('quotedText', truncateQuote(quotedText))
        thread.set('createdAt', stamp)
        thread.set('resolved', false)
        thread.set('resolvedBy', null)
        thread.set('resolvedAt', null)
        const messages = new Y.Array<Y.Map<unknown>>()
        messages.push([makeMessage(author, text, stamp)])
        thread.set('messages', messages)
        root.set(threadId, thread)
      })
      return threadId
    },

    reply(threadId, { author, text, now }) {
      const thread = root.get(threadId)
      const messages = thread?.get('messages') as Y.Array<Y.Map<unknown>> | undefined
      if (!messages) return false
      messages.push([makeMessage(author, text, iso(now))])
      return true
    },

    resolve(threadId, by, now) {
      const thread = root.get(threadId)
      if (!thread) return false
      ydoc.transact(() => {
        thread.set('resolved', true)
        thread.set('resolvedBy', by)
        thread.set('resolvedAt', iso(now))
      })
      return true
    },

    reopen(threadId) {
      const thread = root.get(threadId)
      if (!thread) return false
      ydoc.transact(() => {
        thread.set('resolved', false)
        thread.set('resolvedBy', null)
        thread.set('resolvedAt', null)
      })
      return true
    },

    deleteThread(threadId) {
      if (!root.has(threadId)) return false
      root.delete(threadId)
      return true
    },

    list() {
      return Array.from(root.values())
        .map(readThread)
        .sort((a, b) => (a.createdAt === b.createdAt ? b.id.localeCompare(a.id) : b.createdAt.localeCompare(a.createdAt)))
    },

    subscribe(callback) {
      root.observeDeep(callback)
      return () => root.unobserveDeep(callback)
    },
  }
}
