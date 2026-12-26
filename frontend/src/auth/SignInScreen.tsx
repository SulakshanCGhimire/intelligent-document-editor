import { useEffect, useRef, useState } from 'react'
import { GOOGLE_CLIENT_ID } from './config'
import { useAuth } from './AuthContext'

const GIS_SRC = 'https://accounts.google.com/gsi/client'

function loadGis(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GIS_SRC}"]`)
    const script = existing ?? Object.assign(document.createElement('script'), { src: GIS_SRC, async: true, defer: true })
    script.addEventListener('load', () => resolve(), { once: true })
    script.addEventListener('error', () => reject(new Error('Could not load Google sign-in (check your connection).')), { once: true })
    if (!existing) document.head.appendChild(script)
  })
}

export function SignInScreen({ error }: { error?: string }) {
  const { signInWithCredential } = useAuth()
  const buttonRef = useRef<HTMLDivElement>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      setLoadError('Google sign-in is not configured (missing VITE_GOOGLE_CLIENT_ID).')
      return
    }
    let cancelled = false
    loadGis()
      .then(() => {
        if (cancelled || !buttonRef.current || !window.google) return
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: r => { void signInWithCredential(r.credential) },
        })
        window.google.accounts.id.renderButton(buttonRef.current, { theme: 'outline', size: 'large', text: 'signin_with' })
      })
      .catch((e: Error) => !cancelled && setLoadError(e.message))
    return () => { cancelled = true }
  }, [signInWithCredential])

  const message = error ?? loadError
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main, #0f172a)', color: 'var(--text-main, #e2e8f0)' }}>
      <div style={{ width: 360, padding: 32, borderRadius: 12, border: '1px solid var(--border-color, #334155)', background: 'var(--bg-toolbar, #1e293b)', textAlign: 'center' }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 22 }}>Intelligent Document Editor</h1>
        <p style={{ margin: '0 0 24px', fontSize: 14, color: 'var(--text-muted, #94a3b8)' }}>Sign in to write and collaborate.</p>
        <div ref={buttonRef} style={{ display: 'flex', justifyContent: 'center', minHeight: 44 }} />
        {message && <p role="alert" style={{ marginTop: 16, fontSize: 13, color: '#f87171' }}>{message}</p>}
      </div>
    </div>
  )
}
