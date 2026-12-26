import { DocumentEditor } from './components/DocumentEditor'
import { AuthProvider } from './auth/AuthProvider'
import { useAuth } from './auth/AuthContext'
import { SignInScreen } from './auth/SignInScreen'
import { colorForUser } from './auth/colors'

function Gate() {
  const { state, signOut } = useAuth()

  if (state.status === 'loading') {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted, #94a3b8)' }}>Loading…</div>
  }
  if (state.status === 'signedOut') return <SignInScreen error={state.error} />

  const { user } = state.session
  return (
    <DocumentEditor
      userId={user.id}
      userName={user.name}
      userColor={colorForUser(user.id)}
      onSignOut={signOut}
    />
  )
}

function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  )
}

export default App
