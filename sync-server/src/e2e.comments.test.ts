/**
 * End-to-end: the frontend's real sign-in client and comment store, talking to the
 * real sync server over real HTTP + WebSocket (only Google's verification is faked).
 */
import { afterEach, describe, expect, it } from 'vitest'
import WebSocket from 'ws'
import * as Y from 'yjs'
import { HocuspocusProvider } from '@hocuspocus/provider'
import { exchangeGoogleCredential } from '../../frontend/src/auth/authClient.js'
import { createCommentStore } from '../../frontend/src/comments/commentStore.js'
import { loadConfig } from './config.js'
import { createSessionService, type GoogleVerifier, type User } from './auth.js'
import { createMemoryStore } from './persistence.js'
import { createSyncServer } from './server.js'

const SECRET = 'e'.repeat(40)
const people: Record<string, User> = {
  'g-alice': { id: 'u_alice', email: 'alice@uni.edu', name: 'Alice (student)' },
  'g-bob': { id: 'u_bob', email: 'bob@uni.edu', name: 'Bob (supervisor)' },
}
const verify: GoogleVerifier = async c => {
  if (!people[c]) throw new Error('bad')
  return people[c]
}

const cleanups: Array<() => Promise<void> | void> = []
afterEach(async () => { while (cleanups.length) await cleanups.pop()!() })

const startServer = async (store = createMemoryStore()) => {
  const config = loadConfig({ GOOGLE_CLIENT_ID: 'c', SESSION_SECRET: SECRET, PORT: '0', ALLOWED_EMAILS: 'alice@uni.edu,bob@uni.edu' })
  const server = createSyncServer({ config, verifyGoogle: verify, sessions: createSessionService(SECRET, 1), store, storeDebounceMs: 10 })
  await server.listen(0)
  cleanups.push(() => server.destroy())
  return { server, store }
}

async function waitFor(check: () => boolean, ms = 5000) {
  const t0 = Date.now()
  while (Date.now() - t0 < ms) { if (check()) return; await new Promise(r => setTimeout(r, 25)) }
  throw new Error('waitFor timed out')
}

async function signInAndConnect(server: Awaited<ReturnType<typeof startServer>>['server'], credential: string, room: string) {
  const session = await exchangeGoogleCredential(server.httpURL, credential)
  const doc = new Y.Doc()
  const st = { synced: false, failed: false }
  const provider = new HocuspocusProvider({
    url: server.webSocketURL, name: room, document: doc, token: () => session.token,
    WebSocketPolyfill: WebSocket as never,
    onSynced: () => { st.synced = true }, onAuthenticationFailed: () => { st.failed = true },
  })
  cleanups.push(() => provider.destroy())
  return { session, doc, provider, st, comments: createCommentStore(doc) }
}

describe('student + supervisor review a chapter', () => {
  it('signs in, exchanges comments live, resolves, and keeps everything after a server restart', async () => {
    const { server, store } = await startServer()
    const alice = await signInAndConnect(server, 'g-alice', 'thesis-ch1')
    const bob = await signInAndConnect(server, 'g-bob', 'thesis-ch1')
    await waitFor(() => alice.st.synced && bob.st.synced)

    const me = (u: User) => ({ id: u.id, name: u.name })
    const id = alice.comments.addThread({ quotedText: 'Our results are good.', author: me(people['g-alice']), text: 'Is this strong enough?' })
    await waitFor(() => bob.comments.list().length === 1)
    expect(bob.comments.list()[0].messages[0].author.name).toBe('Alice (student)')

    bob.comments.reply(id, { author: me(people['g-bob']), text: 'Quantify it: effect size and CI.' })
    await waitFor(() => alice.comments.list()[0].messages.length === 2)

    alice.comments.resolve(id, me(people['g-alice']))
    await waitFor(() => bob.comments.list()[0].resolved)

    // Server restarts; everyone reconnects and still sees the full thread.
    await waitFor(() => store.data.has('thesis-ch1'))
    alice.provider.destroy(); bob.provider.destroy()
    await new Promise(r => setTimeout(r, 150))
    await server.destroy()

    const { server: server2 } = await startServer(store)
    const bob2 = await signInAndConnect(server2, 'g-bob', 'thesis-ch1')
    await waitFor(() => bob2.st.synced)
    const [thread] = bob2.comments.list()
    expect(thread.resolved).toBe(true)
    expect(thread.messages.map(m => m.text)).toEqual(['Is this strong enough?', 'Quantify it: effect size and CI.'])
  })

  it('a client that is offline merges its comments in on reconnect', async () => {
    const { server } = await startServer()
    const alice = await signInAndConnect(server, 'g-alice', 'offline-room')
    await waitFor(() => alice.st.synced)
    const bob = await signInAndConnect(server, 'g-bob', 'offline-room')
    await waitFor(() => bob.st.synced)

    bob.provider.disconnect() // Bob loses connectivity
    await new Promise(r => setTimeout(r, 100))
    bob.comments.addThread({ id: 'from_bob_offline', quotedText: 'x', author: { id: 'u_bob', name: 'Bob' }, text: 'written offline' })
    alice.comments.addThread({ id: 'from_alice_online', quotedText: 'y', author: { id: 'u_alice', name: 'Alice' }, text: 'written online' })
    await new Promise(r => setTimeout(r, 100))
    expect(alice.comments.list().map(t => t.id)).toEqual(['from_alice_online'])

    await bob.provider.connect() // connectivity returns
    await waitFor(() => alice.comments.list().length === 2 && bob.comments.list().length === 2)
    expect(alice.comments.list().map(t => t.id).sort()).toEqual(['from_alice_online', 'from_bob_offline'])
  })

  it('a stranger cannot sign in, and a forged token gets nothing', async () => {
    const { server } = await startServer()
    await expect(exchangeGoogleCredential(server.httpURL, 'not-a-google-token')).rejects.toMatchObject({ status: 401 })

    const doc = new Y.Doc()
    let failed = false
    const p = new HocuspocusProvider({
      url: server.webSocketURL, name: 'thesis-ch1', document: doc, token: () => 'forged',
      WebSocketPolyfill: WebSocket as never, onAuthenticationFailed: () => { failed = true },
    })
    cleanups.push(() => p.destroy())
    await waitFor(() => failed)
    expect(createCommentStore(doc).list()).toEqual([])
  })
})
