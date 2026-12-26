export interface AuthUser {
  id: string
  email: string
  name: string
  picture?: string
}

export interface StoredSession {
  token: string
  expiresAt: string // ISO
  user: AuthUser
}

export const SESSION_STORAGE_KEY = 'ide.session.v1'

export class AuthError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'AuthError'
    this.status = status
  }
}

type FetchFn = typeof fetch

function isStoredSession(v: unknown): v is StoredSession {
  if (!v || typeof v !== 'object') return false
  const s = v as Partial<StoredSession>
  return (
    typeof s.token === 'string' &&
    typeof s.expiresAt === 'string' &&
    !!s.user &&
    typeof s.user.id === 'string' &&
    typeof s.user.email === 'string' &&
    typeof s.user.name === 'string'
  )
}

/** Returns the saved session, or null if missing, malformed or past its expiry. */
export function loadStoredSession(storage: Storage = localStorage, now: number = Date.now()): StoredSession | null {
  try {
    const raw = storage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!isStoredSession(parsed)) return null
    if (!(Date.parse(parsed.expiresAt) > now)) return null
    return parsed
  } catch {
    return null
  }
}

export function saveSession(session: StoredSession, storage: Storage = localStorage): void {
  try {
    storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
  } catch {
    /* storage unavailable (private mode / quota): session just won't persist */
  }
}

export function clearSession(storage: Storage = localStorage): void {
  try {
    storage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    /* ignore */
  }
}

/** Trades a Google ID token for our own session. Throws AuthError with the server's message. */
export async function exchangeGoogleCredential(
  httpUrl: string,
  credential: string,
  fetchFn: FetchFn = fetch,
): Promise<StoredSession> {
  let res: Response
  try {
    res = await fetchFn(`${httpUrl}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    })
  } catch {
    throw new AuthError('Cannot reach the sync server. Is it running?', 0)
  }
  const body = (await res.json().catch(() => ({}))) as Partial<StoredSession> & { error?: string }
  if (!res.ok) throw new AuthError(body.error ?? `Sign-in failed (${res.status})`, res.status)
  if (!isStoredSession(body)) throw new AuthError('Unexpected response from the sync server', res.status)
  return { token: body.token, expiresAt: body.expiresAt, user: body.user }
}

export type RestoreResult =
  | { kind: 'valid'; session: StoredSession }
  | { kind: 'offline'; session: StoredSession } // server unreachable: trust the unexpired stored session
  | { kind: 'invalid' } // server says the session is no good

/** Local-first: only a definite 401 signs the user out; network trouble keeps them working offline. */
export async function restoreSession(
  httpUrl: string,
  stored: StoredSession,
  fetchFn: FetchFn = fetch,
): Promise<RestoreResult> {
  let res: Response
  try {
    res = await fetchFn(`${httpUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${stored.token}` },
      signal: AbortSignal.timeout(4000), // slow network = treat as offline, don't hang the app
    })
  } catch {
    return { kind: 'offline', session: stored }
  }
  if (res.status === 401 || res.status === 403) return { kind: 'invalid' }
  if (!res.ok) return { kind: 'offline', session: stored }
  const body = (await res.json().catch(() => null)) as { user?: AuthUser } | null
  return { kind: 'valid', session: body?.user ? { ...stored, user: body.user } : stored }
}
