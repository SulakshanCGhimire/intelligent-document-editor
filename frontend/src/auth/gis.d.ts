/** Minimal typings for Google Identity Services (the parts we use). */
interface GisCredentialResponse {
  credential: string
}

interface GisIdApi {
  initialize(config: { client_id: string; callback: (r: GisCredentialResponse) => void; auto_select?: boolean }): void
  renderButton(
    parent: HTMLElement,
    options: { theme?: 'outline' | 'filled_blue' | 'filled_black'; size?: 'large' | 'medium' | 'small'; text?: string; width?: number },
  ): void
  disableAutoSelect(): void
}

interface Window {
  google?: { accounts: { id: GisIdApi } }
}
