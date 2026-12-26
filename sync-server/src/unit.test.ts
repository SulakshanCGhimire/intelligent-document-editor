import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadConfig } from './config.js'
import { authorize } from './access.js'
import { createSessionService } from './auth.js'
import { createFileStore } from './persistence.js'

const baseEnv = { GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'x'.repeat(32) }

describe('loadConfig', () => {
  it('parses lists, lowercases emails, applies defaults', () => {
    const c = loadConfig({ ...baseEnv, ALLOWED_EMAILS: ' A@x.com, b@Y.com ', PORT: '0' })
    expect([...c.allowedEmails]).toEqual(['a@x.com', 'b@y.com'])
    expect(c.allowedOrigins).toEqual(['http://localhost:5173'])
    expect(c.allowAnyAuthenticated).toBe(false)
  })
  it('refuses to start without a client id or with a weak secret', () => {
    expect(() => loadConfig({ SESSION_SECRET: 'x'.repeat(32) })).toThrow(/GOOGLE_CLIENT_ID/)
    expect(() => loadConfig({ GOOGLE_CLIENT_ID: 'cid', SESSION_SECRET: 'short' })).toThrow(/SESSION_SECRET/)
    expect(() => loadConfig({ GOOGLE_CLIENT_ID: 'cid' })).toThrow(/SESSION_SECRET/)
  })
  it('rejects a bad port', () => {
    expect(() => loadConfig({ ...baseEnv, PORT: 'abc' })).toThrow(/PORT/)
  })
})

describe('authorize', () => {
  const user = { email: 'Alice@Example.com' }
  it('denies by default', () => {
    expect(authorize({ allowedEmails: new Set(), allowAnyAuthenticated: false }, user, 'doc').allowed).toBe(false)
  })
  it('allows listed emails case-insensitively', () => {
    expect(authorize({ allowedEmails: new Set(['alice@example.com']), allowAnyAuthenticated: false }, user, 'doc').allowed).toBe(true)
  })
  it('allows anyone only when explicitly enabled', () => {
    expect(authorize({ allowedEmails: new Set(), allowAnyAuthenticated: true }, user, 'doc').allowed).toBe(true)
  })
})

describe('session tokens', () => {
  const u = { id: 'g1', email: 'a@x.com', name: 'A', picture: 'http://p' }
  it('round-trips a user', async () => {
    const s = createSessionService('s'.repeat(32), 1)
    expect(await s.verify((await s.issue(u)).token)).toEqual(u)
  })
  it('rejects a token signed with another secret', async () => {
    const forged = (await createSessionService('f'.repeat(32), 1).issue(u)).token
    await expect(createSessionService('s'.repeat(32), 1).verify(forged)).rejects.toThrow()
  })
  it('rejects an expired token', async () => {
    const s = createSessionService('s'.repeat(32), -1)
    await expect(s.verify((await s.issue(u)).token)).rejects.toThrow()
  })
  it('rejects garbage and a tampered payload', async () => {
    const s = createSessionService('s'.repeat(32), 1)
    await expect(s.verify('not.a.jwt')).rejects.toThrow()
    const [h, , sig] = (await s.issue(u)).token.split('.')
    const evil = Buffer.from(JSON.stringify({ sub: 'admin', email: 'admin@x.com' })).toString('base64url')
    await expect(s.verify(`${h}.${evil}.${sig}`)).rejects.toThrow()
  })
})

describe('file store', () => {
  it('round-trips state and returns null for unknown documents', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'store-'))
    try {
      const store = createFileStore(dir)
      expect(await store.fetch('nope')).toBeNull()
      await store.store('doc', new Uint8Array([1, 2, 3]))
      expect([...(await store.fetch('doc'))!]).toEqual([1, 2, 3])
      await store.store('doc', new Uint8Array([9]))
      expect([...(await store.fetch('doc'))!]).toEqual([9])
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
  it('cannot be tricked into writing outside its directory', async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'store-'))
    try {
      await createFileStore(dir).store('../../etc/passwd', new Uint8Array([1]))
      const files = await readdir(dir)
      expect(files).toHaveLength(1)
      expect(files[0]).toMatch(/^[0-9a-f]{64}\.ydoc$/)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})
