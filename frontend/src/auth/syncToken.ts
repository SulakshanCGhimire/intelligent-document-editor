/**
 * Holds the current session token for the sync connection. A getter is handed
 * to the Hocuspocus provider so every (re)connect sends the latest token.
 */
let token: string | null = null
let onAuthFailed: (() => void) | null = null

export const setSyncToken = (t: string | null) => { token = t }
export const getSyncToken = () => token ?? ''
export const setSyncAuthFailureHandler = (fn: (() => void) | null) => { onAuthFailed = fn }
export const notifySyncAuthFailed = () => onAuthFailed?.()
