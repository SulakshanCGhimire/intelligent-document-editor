# Sync server

Authenticated real-time sync for the editor: Google sign-in, session tokens, Yjs document sync (Hocuspocus), file persistence.

## Run locally
```powershell
cd sync-server
npm install
copy .env.example .env
# generate a secret and paste it into SESSION_SECRET in .env:
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
# set ALLOWED_EMAILS to the Google accounts allowed to sign in
npm run dev
```
Health check: http://localhost:1234/health

## How auth works
1. Browser gets a Google ID token (Google Identity Services button).
2. `POST /auth/google {credential}`: server verifies it with Google (audience = our client ID, email must be verified), checks the allow-list, and returns **our own** session token (HS256, default 7 days).
3. The WebSocket connection sends that session token; the server verifies it and re-checks the allow-list on every connection.
4. `GET /auth/me` validates a stored session (used on page load).

## Current limits (by design, until Week 3)
- Access is per-user, not per-document: anyone on the allow-list can open any document name.
- Plain `ws://` and `http://`: development only. Production needs TLS (`wss://`, `https://`).
- Single process, documents stored as files in `DATA_DIR`.
- No rate limiting yet.

## Tests
`npm test` runs unit tests plus integration tests against a real server, including an end-to-end test that uses the frontend's own sign-in and comment code.
