import { createContext, useContext } from 'react'
import type { StoredSession } from './authClient'

export type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut'; error?: string }
  | { status: 'signedIn'; session: StoredSession; offline: boolean }

export interface AuthContextValue {
  state: AuthState
  signInWithCredential: (googleCredential: string) => Promise<void>
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
