import type { IncomingMessage, ServerResponse } from 'node:http'
import { Server, type Extension } from '@hocuspocus/server'
import * as Y from 'yjs'
import type { Config } from './config.js'
import type { GoogleVerifier, SessionService, User } from './auth.js'
import { authorize } from './access.js'
import type { DocumentStore } from './persistence.js'

export interface Deps {
  config: Config
  verifyGoogle: GoogleVerifier
  sessions: SessionService
  store: DocumentStore
  /** Test hook: how long to wait before persisting after an edit. */
  storeDebounceMs?: number
}

const MAX_BODY = 16 * 1024

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks: Buffer[] = []
    req.on('data', (c: Buffer) => {
      size += c.length
      if (size > MAX_BODY) {
        reject(new Error('Body too large'))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function send(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers })
  res.end(JSON.stringify(body))
}

function bearer(req: IncomingMessage): string | null {
  const h = req.headers.authorization
  return h?.startsWith('Bearer ') ? h.slice(7) : null
}

export function createSyncServer(deps: Deps) {
  const { config, verifyGoogle, sessions, store, storeDebounceMs } = deps

  const corsHeaders = (req: IncomingMessage): Record<string, string> => {
    const origin = req.headers.origin
    if (origin && config.allowedOrigins.includes(origin)) {
      return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        Vary: 'Origin',
      }
    }
    return { Vary: 'Origin' }
  }

  const http: Extension = {
    extensionName: 'http-auth',
    async onRequest({ request, response }) {
      const url = new URL(request.url ?? '/', 'http://localhost')
      const cors = corsHeaders(request)
      const handled = () => {
        throw null // Hocuspocus convention: stop the hook chain without an error
      }

      if (url.pathname === '/health') {
        send(response, 200, { ok: true }, cors)
        handled()
      }

      if (url.pathname.startsWith('/auth/')) {
        if (request.method === 'OPTIONS') {
          response.writeHead(204, cors)
          response.end()
          handled()
        }

        if (url.pathname === '/auth/google' && request.method === 'POST') {
          let credential: unknown
          try {
            credential = (JSON.parse(await readBody(request)) as { credential?: unknown }).credential
          } catch {
            send(response, 400, { error: 'Invalid request body' }, cors)
            return handled()
          }
          if (typeof credential !== 'string' || !credential) {
            send(response, 400, { error: 'Missing credential' }, cors)
            return handled()
          }
          let user: User
          try {
            user = await verifyGoogle(credential)
          } catch {
            send(response, 401, { error: 'Invalid Google credential' }, cors)
            return handled()
          }
          if (!authorize(config, user, '*').allowed) {
            send(response, 403, { error: 'This account has not been invited' }, cors)
            return handled()
          }
          const { token, expiresAt } = await sessions.issue(user)
          send(response, 200, { token, expiresAt, user }, cors)
          return handled()
        }

        if (url.pathname === '/auth/me' && request.method === 'GET') {
          // Decide the outcome first and respond exactly once (handled() throws, so never call it inside try).
          let status = 401
          let body: unknown = { error: 'Invalid or expired session' }
          const token = bearer(request)
          if (token) {
            try {
              const user = await sessions.verify(token)
              if (authorize(config, user, '*').allowed) {
                status = 200
                body = { user }
              } else {
                status = 403
                body = { error: 'This account is no longer invited' }
              }
            } catch {
              /* keep the 401 */
            }
          }
          send(response, status, body, cors)
          return handled()
        }

        send(response, 404, { error: 'Not found' }, cors)
        handled()
      }
      // Anything else falls through to Hocuspocus' default response.
    },
  }

  const security: Extension = {
    extensionName: 'session-auth',
    async onAuthenticate({ token, documentName, connectionConfig }) {
      let user: User
      try {
        user = await sessions.verify(token)
      } catch {
        throw new Error('Unauthorized') // Hocuspocus rejects the connection
      }
      const decision = authorize(config, user, documentName)
      if (!decision.allowed) throw new Error('Forbidden')
      connectionConfig.readOnly = decision.readOnly
      return { user }
    },
  }

  const persistence: Extension = {
    extensionName: 'persistence',
    async onLoadDocument({ documentName, document }) {
      const state = await store.fetch(documentName)
      if (state) Y.applyUpdate(document, state)
    },
    async onStoreDocument({ documentName, document }) {
      await store.store(documentName, Y.encodeStateAsUpdate(document))
    },
  }

  return new Server({
    port: config.port,
    quiet: true,
    ...(storeDebounceMs !== undefined ? { debounce: storeDebounceMs, maxDebounce: storeDebounceMs } : {}),
    extensions: [http, security, persistence],
  })
}
