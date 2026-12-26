import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SYNC_HTTP_URL } from './config'
import {
  AuthError, clearSession, exchangeGoogleCredential, loadStoredSession, restoreSession, saveSession,
  type StoredSession,
} from './authClient'
import { AuthContext, type AuthContextValue, type AuthState } from './AuthContext'
import { setSyncAuthFailureHandler, setSyncToken } from './syncToken'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' })

  // The token must be in place *before* the editor mounts and connects.
  const applySession = useCallback((session: StoredSession, offline: boolean) => {
    setSyncToken(session.token)
    setState({ status: 'signedIn', session, offline })
  }, [])

  const dropSession = useCallback((error?: string) => {
    clearSession()
    setSyncToken(null)
    window.google?.accounts.id.disableAutoSelect()
    setState({ status: 'signedOut', error })
  }, [])

  // Restore a previous session on startup (works offline if the server is unreachable).
  useEffect(() => {
    let cancelled = false
    const stored = loadStoredSession()
    if (!stored) {
      setState({ status: 'signedOut' })
      return
    }
    void restoreSession(SYNC_HTTP_URL, stored).then(result => {
      if (cancelled) return
      if (result.kind === 'invalid') {
        dropSession('Your session expired or access was removed. Please sign in again.')
      } else {
        if (result.kind === 'valid') saveSession(result.session)
        applySession(result.session, result.kind === 'offline')
      }
    })
    return () => { cancelled = true }
  }, [applySession, dropSession])

  // If the sync server rejects our token mid-session, find out why and sign out if it is definitive.
  useEffect(() => {
    setSyncAuthFailureHandler(() => {
      const stored = loadStoredSession()
      if (!stored) return dropSession('Your session expired. Please sign in again.')
      void restoreSession(SYNC_HTTP_URL, stored).then(result => {
        if (result.kind === 'invalid') dropSession('Your session expired or access was removed. Please sign in again.')
      })
    })
    return () => setSyncAuthFailureHandler(null)
  }, [dropSession])

  const signInWithCredential = useCallback(async (credential: string) => {
    try {
      const session = await exchangeGoogleCredential(SYNC_HTTP_URL, credential)
      saveSession(session)
      applySession(session, false)
    } catch (e) {
      setState({ status: 'signedOut', error: e instanceof AuthError ? e.message : 'Sign-in failed. Please try again.' })
    }
  }, [applySession])

  const value = useMemo<AuthContextValue>(
    () => ({ state, signInWithCredential, signOut: () => dropSession() }),
    [state, signInWithCredential, dropSession],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
