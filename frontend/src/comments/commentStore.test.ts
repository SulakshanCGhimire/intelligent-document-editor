import { describe, expect, it, vi } from 'vitest'
import * as Y from 'yjs'
import { createCommentStore, truncateQuote, type CommentAuthor } from './commentStore'

const alice: CommentAuthor = { id: 'u_alice', name: 'Alice', color: '#e11d48' }
const bob: CommentAuthor = { id: 'u_bob', name: 'Bob', color: '#2563eb' }

/** Two-way live link between Y.Docs (simulates the network). */
function link(a: Y.Doc, b: Y.Doc) {
  a.on('update', (u: Uint8Array, origin: unknown) => origin !== b && Y.applyUpdate(b, u, a))
  b.on('update', (u: Uint8Array, origin: unknown) => origin !== a && Y.applyUpdate(a, u, b))
}

describe('commentStore (single doc)', () => {
  it('adds a thread whose first message is the root comment', () => {
    const store = createCommentStore(new Y.Doc())
    const id = store.addThread({ quotedText: 'hello', author: alice, text: 'Fix this', now: '2026-12-21T10:00:00.000Z' })
    const [t] = store.list()
    expect(t.id).toBe(id)
    expect(t).toMatchObject({ quotedText: 'hello', resolved: false, resolvedBy: null, createdAt: '2026-12-21T10:00:00.000Z' })
    expect(t.messages).toHaveLength(1)
    expect(t.messages[0]).toMatchObject({ text: 'Fix this', author: alice })
  })

  it('uses a caller-supplied id so it can match the editor mark', () => {
    const store = createCommentStore(new Y.Doc())
    expect(store.addThread({ id: 'comment_x', quotedText: '', author: alice, text: 'a' })).toBe('comment_x')
  })

  it('truncates long quoted text', () => {
    expect(truncateQuote('a'.repeat(100))).toBe('a'.repeat(60) + '...')
    expect(truncateQuote('short')).toBe('short')
  })

  it('replies append in order', () => {
    const store = createCommentStore(new Y.Doc())
    const id = store.addThread({ quotedText: 'q', author: alice, text: 'root' })
    expect(store.reply(id, { author: bob, text: 'first reply' })).toBe(true)
    expect(store.reply(id, { author: alice, text: 'second reply' })).toBe(true)
    expect(store.list()[0].messages.map(m => m.text)).toEqual(['root', 'first reply', 'second reply'])
  })

  it('returns false for operations on unknown threads', () => {
    const store = createCommentStore(new Y.Doc())
    expect(store.reply('nope', { author: bob, text: 'x' })).toBe(false)
    expect(store.resolve('nope', bob)).toBe(false)
    expect(store.reopen('nope')).toBe(false)
    expect(store.deleteThread('nope')).toBe(false)
  })

  it('resolves with who/when, and reopens', () => {
    const store = createCommentStore(new Y.Doc())
    const id = store.addThread({ quotedText: 'q', author: alice, text: 'root' })
    store.resolve(id, bob, '2026-12-22T09:00:00.000Z')
    expect(store.list()[0]).toMatchObject({ resolved: true, resolvedBy: bob, resolvedAt: '2026-12-22T09:00:00.000Z' })
    store.reopen(id)
    expect(store.list()[0]).toMatchObject({ resolved: false, resolvedBy: null, resolvedAt: null })
  })

  it('lists newest first', () => {
    const store = createCommentStore(new Y.Doc())
    store.addThread({ id: 'a', quotedText: '', author: alice, text: '1', now: '2026-01-01T00:00:00.000Z' })
    store.addThread({ id: 'b', quotedText: '', author: alice, text: '2', now: '2026-01-02T00:00:00.000Z' })
    expect(store.list().map(t => t.id)).toEqual(['b', 'a'])
  })

  it('deletes a thread', () => {
    const store = createCommentStore(new Y.Doc())
    const id = store.addThread({ quotedText: 'q', author: alice, text: 'root' })
    expect(store.deleteThread(id)).toBe(true)
    expect(store.list()).toEqual([])
  })

  it('notifies subscribers on changes and stops after unsubscribe', () => {
    const store = createCommentStore(new Y.Doc())
    const cb = vi.fn()
    const off = store.subscribe(cb)
    const id = store.addThread({ quotedText: 'q', author: alice, text: 'root' })
    store.reply(id, { author: bob, text: 'r' })
    expect(cb).toHaveBeenCalledTimes(2)
    off()
    store.resolve(id, bob)
    expect(cb).toHaveBeenCalledTimes(2)
  })
})

describe('commentStore (collaboration)', () => {
  it('syncs threads, replies and resolution between peers', () => {
    const docA = new Y.Doc()
    const docB = new Y.Doc()
    link(docA, docB)
    const a = createCommentStore(docA)
    const b = createCommentStore(docB)

    const id = a.addThread({ quotedText: 'quote', author: alice, text: 'root' })
    expect(b.list()[0]).toMatchObject({ id, quotedText: 'quote' })

    b.reply(id, { author: bob, text: 'seen' })
    expect(a.list()[0].messages.map(m => m.text)).toEqual(['root', 'seen'])

    a.resolve(id, alice)
    expect(b.list()[0]).toMatchObject({ resolved: true, resolvedBy: alice })
  })

  it('notifies a peer’s subscribers when a remote change arrives', () => {
    const docA = new Y.Doc()
    const docB = new Y.Doc()
    link(docA, docB)
    const cb = vi.fn()
    createCommentStore(docB).subscribe(cb)
    createCommentStore(docA).addThread({ quotedText: 'q', author: alice, text: 'r' })
    expect(cb).toHaveBeenCalled()
  })

  it('merges concurrent offline edits without losing anything', () => {
    const docA = new Y.Doc()
    const docB = new Y.Doc()
    const a = createCommentStore(docA)
    const b = createCommentStore(docB)

    // Shared starting point.
    const id = a.addThread({ id: 'shared', quotedText: 'q', author: alice, text: 'root', now: '2026-01-01T00:00:00.000Z' })
    Y.applyUpdate(docB, Y.encodeStateAsUpdate(docA))

    // Both go offline and edit: A replies and adds a new thread; B replies and resolves.
    a.reply(id, { author: alice, text: 'A reply' })
    a.addThread({ id: 'only_a', quotedText: '', author: alice, text: 'new from A', now: '2026-01-03T00:00:00.000Z' })
    b.reply(id, { author: bob, text: 'B reply' })
    b.resolve(id, bob)

    // Reconnect.
    Y.applyUpdate(docA, Y.encodeStateAsUpdate(docB))
    Y.applyUpdate(docB, Y.encodeStateAsUpdate(docA))

    for (const store of [a, b]) {
      const threads = store.list()
      expect(threads.map(t => t.id).sort()).toEqual(['only_a', 'shared'])
      const shared = threads.find(t => t.id === 'shared')!
      expect(shared.resolved).toBe(true)
      expect(shared.messages.map(m => m.text).sort()).toEqual(['A reply', 'B reply', 'root'])
    }
    expect(a.list()).toEqual(b.list())
  })

  it('survives a reload (state encoded then loaded into a fresh doc)', () => {
    const doc = new Y.Doc()
    const store = createCommentStore(doc)
    const id = store.addThread({ quotedText: 'q', author: alice, text: 'root' })
    store.reply(id, { author: bob, text: 'reply' })
    store.resolve(id, alice)

    const reloaded = new Y.Doc()
    Y.applyUpdate(reloaded, Y.encodeStateAsUpdate(doc))
    expect(createCommentStore(reloaded).list()).toEqual(store.list())
  })
})
