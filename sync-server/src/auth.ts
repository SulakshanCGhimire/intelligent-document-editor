import { OAuth2Client } from 'google-auth-library'
import { SignJWT, jwtVerify } from 'jose'

export interface User {
  id: string // Google "sub": stable, never reused
  email: string
  name: string
  picture?: string
}

/** Verifies a Google ID token and returns the identity. Injectable so tests need no network. */
export type GoogleVerifier = (credential: string) => Promise<User>

export function createGoogleVerifier(clientId: string): GoogleVerifier {
  const client = new OAuth2Client(clientId)
  return async credential => {
    const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId })
    const p = ticket.getPayload()
    if (!p?.sub || !p.email) throw new Error('Google token has no subject or email')
    if (!p.email_verified) throw new Error('Google account email is not verified')
    return { id: p.sub, email: p.email.toLowerCase(), name: p.name ?? p.email, picture: p.picture }
  }
}

const ISSUER = 'intelligent-document-editor-sync'
const AUDIENCE = 'intelligent-document-editor-client'

export interface SessionService {
  issue(user: User): Promise<{ token: string; expiresAt: string }>
  verify(token: string): Promise<User>
}

/** Our own short-lived-but-longer-than-Google's session tokens (HS256). */
export function createSessionService(secret: string, ttlHours: number): SessionService {
  const key = new TextEncoder().encode(secret)
  return {
    async issue(user) {
      const exp = Math.floor(Date.now() / 1000 + ttlHours * 3600)
      const token = await new SignJWT({ email: user.email, name: user.name, picture: user.picture })
        .setProtectedHeader({ alg: 'HS256' })
        .setSubject(user.id)
        .setIssuer(ISSUER)
        .setAudience(AUDIENCE)
        .setIssuedAt()
        .setExpirationTime(exp)
        .sign(key)
      return { token, expiresAt: new Date(exp * 1000).toISOString() }
    },
    async verify(token) {
      const { payload } = await jwtVerify(token, key, { issuer: ISSUER, audience: AUDIENCE, algorithms: ['HS256'] })
      if (!payload.sub || typeof payload.email !== 'string') throw new Error('Malformed session token')
      return {
        id: payload.sub,
        email: payload.email,
        name: typeof payload.name === 'string' ? payload.name : payload.email,
        picture: typeof payload.picture === 'string' ? payload.picture : undefined,
      }
    },
  }
}
