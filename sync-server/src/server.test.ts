import { afterEach, describe, expect, it } from 'vitest'
import WebSocket from 'ws'
import * as Y from 'yjs'
import { HocuspocusProvider } from '@hocuspocus/provider'
import { loadConfig } from './config.js'
import { createSessionService, type GoogleVerifier, type User } from './auth.js'
import { createMemoryStore, type DocumentStore } from './persistence.js'
import { createSyncServer } from './server.js'

const SECRET = 's'.repeat(40)
const alice: User = { id: 'g_alice', email: 'alice@example.com', name: 'Alice' }
const bob: User = { id: 'g_bob', email: 'bob@example.com', name: 'Bob' }
const mallory: User = { id: 'g_mal', email: 'mallory@example.com', name: 'Mallory' }

const fakeGoogle: GoogleVerifier = async credential => {
  const map: Record<string, User> = { 'google-alice': alice, 'google-bob': bob, 'google-mallory': mallory }
  const u = map[credential]
  if (!u) throw new Error('invalid')
  return u
}

const cleanups: Array<() => Promise<void> | void> = []
afterEach(async () => {
  while (cleanups.length) await cleanups.pop()!()
})

async function start(opts: { allowed?: string; store?: DocumentStore; allowAny?: boolean } = {}) {
  const config = loadConfig({
    GOOGLE_CLIENT_ID: 'cid',
    SESSION_SECRET: SECRET,
    PORT: '0',
    ALLOWED_EMAILS: opts.allowed ?? 'alice@example.com,bob@example.com',
    ALLOW_ANY_AUTHENTICATED: opts.allowAny ? 'true' : 'false',
  })
  const sessions = createSessionService(SECRET, 1)
  const store = opts.store ?? createMemoryStore()
  const server = createSyncServer({ config, verifyGoogle: fakeGoogle, sessions, store, storeDebounceMs: 10 })
  await server.listen(0)
  cleanups.push(() => server.destroy())
  return { server, sessions, store, http: server.httpURL, ws: server.webSocketURL }
}

const post = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) })

async function waitFor(check: () => boolean | Promise<boolean>, ms = 5000) {
  const t0 = Date.now()
  while (Date.now() - t0 < ms) {
    if (await check()) return
    await new Promise(r => setTimeout(r, 25))
  }
  throw new Error('waitFor timed out')
}

function connect(url: string, name: string, token: string) {
  const doc = new Y.Doc()
  const state = { synced: false, authFailed: false }
  const provider = new HocuspocusProvider({
    url,
    name,
    document: doc,
    token,
    WebSocketPolyfill: WebSocket as never,
    onSynced: () => { state.synced = true },
    onAuthenticationFailed: () => { state.authFailed = true },
  })
  cleanups.push(() => provider.destroy())
  return { doc, provider, state }
}

describe('HTTP: /auth', () => {
  it('health check works', async () => {
    const { http } = await start()
    expect((await fetch(`${http}/health`)).status).toBe(200)
  })

  it('signs in an invited Google user and returns a working session', async () => {
    const { http } = await start()
    const res = await post(`${http}/auth/google`, { credential: 'google-alice' })
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.user).toMatchObject({ id: 'g_alice', email: 'alice@example.com' })
    const me = await fetch(`${http}/auth/me`, { headers: { Authorization: `Bearer ${body.token}` } })
    expect(me.status).toBe(200)
    expect((await me.json()).user.email).toBe('alice@example.com')
  })

  it('rejects an invalid Google credential (401)', async () => {
    const { http } = await start()
    expect((await post(`${http}/auth/google`, { credential: 'forged' })).status).toBe(401)
  })

  it('rejects a valid Google user who has not been invited (403)', async () => {
    const { http } = await start()
    expect((await post(`${http}/auth/google`, { credential: 'google-mallory' })).status).toBe(403)
  })

  it('lets anyone with Google in only when explicitly enabled', async () => {
    const { http } = await start({ allowAny: true })
    expect((await post(`${http}/auth/google`, { credential: 'google-mallory' })).status).toBe(200)
  })

  it('validates the request body', async () => {
    const { http } = await start()
    expect((await post(`${http}/auth/google`, 'not json')).status).toBe(400)
    expect((await post(`${http}/auth/google`, {})).status).toBe(400)
    expect((await post(`${http}/auth/google`, { credential: 123 })).status).toBe(400)
  })

  it('rejects oversized bodies instead of buffering them', async () => {
    const { http } = await start()
    const res = await post(`${http}/auth/google`, { credential: 'x'.repeat(100_000) }).catch(() => null)
    expect(res === null || res.status === 400).toBe(true)
  })

  it('/auth/me rejects missing, garbage and expired tokens', async () => {
    const { http } = await start()
    expect((await fetch(`${http}/auth/me`)).status).toBe(401)
    expect((await fetch(`${http}/auth/me`, { headers: { Authorization: 'Bearer junk' } })).status).toBe(401)
    const expired = (await createSessionService(SECRET, -1).issue(alice)).token
    expect((await fetch(`${http}/auth/me`, { headers: { Authorization: `Bearer ${expired}` } })).status).toBe(401)
  })

  it('/auth/me reports 403 when a valid session belongs to a user who is no longer allowed', async () => {
    const { http, sessions } = await start({ allowed: 'alice@example.com' })
    const token = (await sessions.issue(mallory)).token
    expect((await fetch(`${http}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })).status).toBe(403)
  })

  it('sets CORS only for allowed origins and answers preflight', async () => {
    const { http } = await start()
    const ok = await fetch(`${http}/health`, { headers: { Origin: 'http://localhost:5173' } })
    expect(ok.headers.get('access-control-allow-origin')).toBe('http://localhost:5173')
    const evil = await fetch(`${http}/health`, { headers: { Origin: 'http://evil.example' } })
    expect(evil.headers.get('access-control-allow-origin')).toBeNull()
    const pre = await fetch(`${http}/auth/google`, { method: 'OPTIONS', headers: { Origin: 'http://localhost:5173' } })
    expect(pre.status).toBe(204)
    expect(pre.headers.get('access-control-allow-methods')).toContain('POST')
  })
})

describe('WebSocket sync', () => {
  it('two signed-in users converge on the same document', async () => {
    const { sessions, ws } = await start()
    const a = connect(ws, 'room-1', (await sessions.issue(alice)).token)
    const b = connect(ws, 'room-1', (await sessions.issue(bob)).token)
    await waitFor(() => a.state.synced && b.state.synced)

    a.doc.getText('t').insert(0, 'hello from alice')
    await waitFor(() => b.doc.getText('t').toString() === 'hello from alice')
    b.doc.getMap('m').set('k', 'from bob')
    await waitFor(() => a.doc.getMap('m').get('k') === 'from bob')
  })

  it('rejects a connection with no valid token', async () => {
    const { ws } = await start()
    for (const token of ['', 'garbage']) {
      const c = connect(ws, 'room-1', token)
      await waitFor(() => c.state.authFailed)
      expect(c.state.synced).toBe(false)
    }
  })

  it('rejects a forged token signed with another secret', async () => {
    const { ws } = await start()
    const forged = (await createSessionService('evil'.repeat(10), 1).issue(alice)).token
    const c = connect(ws, 'room-1', forged)
    await waitFor(() => c.state.authFailed)
    expect(c.state.synced).toBe(false)
  })

  it('rejects an expired token', async () => {
    const { ws } = await start()
    const expired = (await createSessionService(SECRET, -1).issue(alice)).token
    const c = connect(ws, 'room-1', expired)
    await waitFor(() => c.state.authFailed)
    expect(c.state.synced).toBe(false)
  })

  it('rejects a validly signed session for a user who is no longer allowed', async () => {
    const { ws, sessions } = await start({ allowed: 'alice@example.com' })
    const token = (await sessions.issue(mallory)).token // e.g. issued before access was revoked
    const c = connect(ws, 'room-1', token)
    await waitFor(() => c.state.authFailed)
    expect(c.state.synced).toBe(false)
  })

  it('an unauthenticated client never receives document content', async () => {
    const { ws, sessions } = await start()
    const a = connect(ws, 'secret-room', (await sessions.issue(alice)).token)
    await waitFor(() => a.state.synced)
    a.doc.getText('t').insert(0, 'confidential')
    await new Promise(r => setTimeout(r, 100))

    const attacker = connect(ws, 'secret-room', 'garbage')
    await waitFor(() => attacker.state.authFailed)
    await new Promise(r => setTimeout(r, 150))
    expect(attacker.doc.getText('t').toString()).toBe('')
  })
})

describe('persistence', () => {
  it('a document survives a full server restart', async () => {
    const store = createMemoryStore()
    const first = await start({ store })
    const a = connect(first.ws, 'persisted', (await first.sessions.issue(alice)).token)
    await waitFor(() => a.state.synced)
    a.doc.getText('t').insert(0, 'still here after restart')
    a.doc.getMap('comments').set('c1', 'a thread')
    await waitFor(() => store.data.size > 0 && store.data.has('persisted'))
    a.provider.destroy()
    await new Promise(r => setTimeout(r, 100))
    await first.server.destroy()

    const second = await start({ store })
    const b = connect(second.ws, 'persisted', (await second.sessions.issue(bob)).token)
    await waitFor(() => b.state.synced)
    expect(b.doc.getText('t').toString()).toBe('still here after restart')
    expect(b.doc.getMap('comments').get('c1')).toBe('a thread')
  })
})
