import { browser } from 'wxt/browser';
import { API_BASE, AUTHORIZE_PATH, TOKEN_PATH } from './config';
import { challengeS256, randomState, randomVerifier } from './pkce';
import {
  clearTokens,
  getTokens,
  setTokens,
  type StoredTokens,
} from './storage';
import type { components } from './types/api';

type TokenPair = components['schemas']['TokenPair'];

export interface AuthState {
  connected: boolean;
  /** Epoch ms, or null when disconnected. */
  expiresAt: number | null;
}

function toStored(pair: TokenPair): StoredTokens {
  return {
    access_token: pair.access_token,
    refresh_token: pair.refresh_token,
    expires_at: Date.now() + pair.expires_in * 1000,
  };
}

async function errorCode(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    return body.error ?? `http_${res.status}`;
  } catch {
    return `http_${res.status}`;
  }
}

/**
 * OAuth2 Authorization Code + PKCE (S256) connect flow.
 *
 * ⚠ IMPORTANT — launchWebAuthFlow redirect URI (server follow-up required):
 * `browser.identity.launchWebAuthFlow` FORCES the final redirect to
 * `https://<extension-id>.chromiumapp.org/` (Chrome) or the Firefox
 * equivalent — NOT a `chrome-extension://` / `moz-extension://` URL. The
 * gammonGo server's redirect allowlist (spec S3) currently only accepts
 * `chrome-extension://`, `moz-extension://`, and `http://localhost`. So this
 * flow will only complete end-to-end once the server allowlist is EXTENDED to
 * `https://*.chromiumapp.org/` (and the Firefox equivalent). That is a server
 * follow-up, not part of this A1 socle. The client flow below is written
 * correctly and stays inert until the allowlist is widened.
 */
export async function connect(): Promise<void> {
  const verifier = randomVerifier();
  const challenge = await challengeS256(verifier);
  const state = randomState();
  const redirectUri = browser.identity.getRedirectURL();

  const authorizeUrl = new URL(AUTHORIZE_PATH, API_BASE);
  authorizeUrl.searchParams.set('response_type', 'code');
  authorizeUrl.searchParams.set('code_challenge', challenge);
  authorizeUrl.searchParams.set('code_challenge_method', 'S256');
  authorizeUrl.searchParams.set('redirect_uri', redirectUri);
  authorizeUrl.searchParams.set('state', state);

  const redirect = await browser.identity.launchWebAuthFlow({
    url: authorizeUrl.toString(),
    interactive: true,
  });
  if (!redirect) throw new Error('auth_flow_no_redirect');

  const params = new URL(redirect).searchParams;
  const returnedError = params.get('error');
  if (returnedError) throw new Error(returnedError);
  if (params.get('state') !== state) throw new Error('state_mismatch');
  const code = params.get('code');
  if (!code) throw new Error('missing_code');

  const pair = await exchangeCode(code, verifier, redirectUri);
  await setTokens(toStored(pair));
}

async function exchangeCode(
  code: string,
  verifier: string,
  redirectUri: string,
): Promise<TokenPair> {
  const res = await fetch(new URL(TOKEN_PATH, API_BASE), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'authorization_code',
      code,
      code_verifier: verifier,
      redirect_uri: redirectUri,
    }),
  });
  if (!res.ok) throw new Error(await errorCode(res));
  return (await res.json()) as TokenPair;
}

/**
 * Refresh the access token via the refresh_token grant (rotation: the old
 * refresh token is revoked server-side). On failure the local tokens are
 * cleared so the UI falls back to a disconnected state.
 */
export async function refresh(): Promise<StoredTokens> {
  const current = await getTokens();
  if (!current) throw new Error('not_connected');

  const res = await fetch(new URL(TOKEN_PATH, API_BASE), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'refresh_token',
      refresh_token: current.refresh_token,
    }),
  });
  if (!res.ok) {
    await clearTokens();
    throw new Error(await errorCode(res));
  }
  const stored = toStored((await res.json()) as TokenPair);
  await setTokens(stored);
  return stored;
}

/**
 * Disconnect. The A1 contract exposes no dedicated revocation endpoint, so
 * clearing local storage is the authoritative client action; server-side
 * revocation lives in the gammonGo « Extensions connectées » screen. When a
 * revocation endpoint is added, POST it here before clearing.
 */
export async function disconnect(): Promise<void> {
  await clearTokens();
}

export async function getState(): Promise<AuthState> {
  const tokens = await getTokens();
  return { connected: tokens !== null, expiresAt: tokens?.expires_at ?? null };
}
