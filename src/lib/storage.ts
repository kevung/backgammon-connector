import { browser } from 'wxt/browser';

// Token storage. ALWAYS chrome.storage.local, NEVER `sync` (tokens must not be
// replicated across a user's browsers by the store's sync backend).

export interface StoredTokens {
  access_token: string;
  refresh_token: string;
  /** Epoch milliseconds at which the access token expires. */
  expires_at: number;
}

const KEY = 'gammongo_tokens';

export async function getTokens(): Promise<StoredTokens | null> {
  const res = await browser.storage.local.get(KEY);
  return (res[KEY] as StoredTokens | undefined) ?? null;
}

export async function setTokens(tokens: StoredTokens): Promise<void> {
  await browser.storage.local.set({ [KEY]: tokens });
}

export async function clearTokens(): Promise<void> {
  await browser.storage.local.remove(KEY);
}
