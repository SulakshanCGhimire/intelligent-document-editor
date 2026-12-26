import type { Config } from './config.js'
import type { User } from './auth.js'

export interface AccessDecision {
  allowed: boolean
  readOnly: boolean
}

/**
 * Week 2 policy: deny by default; allow listed emails (or any authenticated
 * Google user when explicitly enabled for development).
 * Week 3 replaces this with per-document permissions (view / comment / edit).
 */
export function authorize(
  config: Pick<Config, 'allowedEmails' | 'allowAnyAuthenticated'>,
  user: Pick<User, 'email'>,
  _documentName: string,
): AccessDecision {
  const allowed = config.allowAnyAuthenticated || config.allowedEmails.has(user.email.toLowerCase())
  return { allowed, readOnly: false }
}
