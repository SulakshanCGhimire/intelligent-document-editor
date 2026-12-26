import { beforeEach, describe, expect, it } from 'vitest'
import {
  AuthError, SESSION_STORAGE_KEY, clearSession, exchangeGoogleCredential, loadStoredSession, restoreSession, saveSession,
  type StoredSession,
} from './authClient'
import { colorForUser } from './colors'

const user = { id: 'g1', email: 'a@x.com', name: 'Alice' }
const future = new Date(Date.now() + 3_600_000).toISOString()
const session: StoredSession = { token: 't', expiresAt: future, user }

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status })
const fakeFetch = (res: Response | Error) => (async () => { if (res instanceof Error) throw res; return res }) as unknown as typeof fetch

beforeEach(() => localStorage.clear())

describe('stored session', () => {
  it('round-trips', () => {
    saveSession(session)
    expect(loadStoredSession()).toEqual(session)
  })
  it('ignores expired sessions', () => {
    saveSession({ ...session, expiresAt: new Date(Date.now() - 1000).toISOString() })
    expect(loadStoredSession()).toBeNull()
  })
  it('ignores corrupt or wrongly shaped data', () => {
    localStorage.setItem(SESSION_STORAGE_KEY, '{not json')
    expect(loadStoredSession()).toBeNull()
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({ token: 1 }))
    expect(loadStoredSession()).toBeNull()
  })
  it('can be cleared', () => {
    saveSession(session)
    clearSession()
    expect(loadStoredSession()).toBeNull()
  })
})

describe('exchangeGoogleCredential', () => {
  it('returns the session on success', async () => {
    expect(await exchangeGoogleCredential('http://s', 'cred', fakeFetch(json(200, session)))).toEqual(session)
  })
  it('surfaces the server error message and status', async () => {
    const p = exchangeGoogleCredential('http://s', 'cred', fakeFetch(json(403, { error: 'This account has not been invited' })))
    await expect(p).rejects.toMatchObject({ name: 'AuthError', status: 403, message: 'This account has not been invited' })
  })
  it('explains when the server is unreachable', async () => {
    const p = exchangeGoogleCredential('http://s', 'cred', fakeFetch(new TypeError('fetch failed')))
    await expect(p).rejects.toBeInstanceOf(AuthError)
    await expect(p).rejects.toMatchObject({ status: 0 })
  })
  it('rejects a malformed success response', async () => {
    await expect(exchangeGoogleCredential('http://s', 'c', fakeFetch(json(200, { nope: true })))).rejects.toBeInstanceOf(AuthError)
  })
})

describe('restoreSession (local-first)', () => {
  it('valid when the server confirms, adopting the server’s user record', async () => {
    const r = await restoreSession('http://s', session, fakeFetch(json(200, { user: { ...user, name: 'Alice B' } })))
    expect(r).toMatchObject({ kind: 'valid', session: { user: { name: 'Alice B' } } })
  })
  it('invalid only on a definite 401', async () => {
    expect(await restoreSession('http://s', session, fakeFetch(json(401, {})))).toEqual({ kind: 'invalid' })
  })
  it('keeps the user working offline when the server is unreachable', async () => {
    expect(await restoreSession('http://s', session, fakeFetch(new TypeError('network')))).toEqual({ kind: 'offline', session })
  })
  it('treats server errors as offline, not as sign-out', async () => {
    expect((await restoreSession('http://s', session, fakeFetch(json(500, {})))).kind).toBe('offline')
  })
})

describe('colorForUser', () => {
  it('is stable and spreads ids across the palette', () => {
    expect(colorForUser('abc')).toBe(colorForUser('abc'))
    const colors = new Set(Array.from({ length: 200 }, (_, i) => colorForUser(`user-${i}`)))
    expect(colors.size).toBeGreaterThan(6)
  })
})
