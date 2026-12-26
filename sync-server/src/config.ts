export interface Config {
  port: number
  googleClientId: string
  sessionSecret: string
  sessionTtlHours: number
  allowedOrigins: string[]
  allowedEmails: Set<string>
  allowAnyAuthenticated: boolean
  dataDir: string
}

const list = (v: string | undefined) =>
  (v ?? '').split(',').map(s => s.trim()).filter(Boolean)

export function loadConfig(env: Record<string, string | undefined>): Config {
  const googleClientId = env.GOOGLE_CLIENT_ID?.trim()
  if (!googleClientId) throw new Error('GOOGLE_CLIENT_ID is required')

  const sessionSecret = env.SESSION_SECRET?.trim() ?? ''
  if (sessionSecret.length < 32) {
    throw new Error('SESSION_SECRET is required and must be at least 32 characters')
  }

  const port = Number(env.PORT ?? 1234)
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error(`Invalid PORT: ${env.PORT}`)

  const ttl = Number(env.SESSION_TTL_HOURS ?? 168)
  if (!Number.isFinite(ttl) || ttl <= 0) throw new Error(`Invalid SESSION_TTL_HOURS: ${env.SESSION_TTL_HOURS}`)

  return {
    port,
    googleClientId,
    sessionSecret,
    sessionTtlHours: ttl,
    allowedOrigins: list(env.ALLOWED_ORIGINS ?? 'http://localhost:5173'),
    allowedEmails: new Set(list(env.ALLOWED_EMAILS).map(e => e.toLowerCase())),
    allowAnyAuthenticated: env.ALLOW_ANY_AUTHENTICATED === 'true',
    dataDir: env.DATA_DIR ?? './data',
  }
}
