import { loadConfig } from './config.js'
import { createGoogleVerifier, createSessionService } from './auth.js'
import { createFileStore } from './persistence.js'
import { createSyncServer } from './server.js'

const config = loadConfig(process.env)
if (!config.allowAnyAuthenticated && config.allowedEmails.size === 0) {
  console.warn('[sync] No ALLOWED_EMAILS set and ALLOW_ANY_AUTHENTICATED is false: nobody can sign in.')
}
if (config.allowAnyAuthenticated) {
  console.warn('[sync] ALLOW_ANY_AUTHENTICATED=true: any Google account can sign in. Development only.')
}

const server = createSyncServer({
  config,
  verifyGoogle: createGoogleVerifier(config.googleClientId),
  sessions: createSessionService(config.sessionSecret, config.sessionTtlHours),
  store: createFileStore(config.dataDir),
})

await server.listen()
console.log(`[sync] listening on ${server.webSocketURL}  (health: ${server.httpURL}/health)`)

const shutdown = async () => {
  await server.destroy()
  process.exit(0)
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
