import { API_BASE, ME_PATH } from './config';
import { refresh } from './auth';
import { getTokens } from './storage';
import type { components } from './types/api';

type Me = components['schemas']['Me'];

// gammonGo API client. NOTE: this module never parses backgammon — no XGID/.mat
// handling lives here (ADR-0016). It only carries opaque tokens and identity.

/**
 * GET /api/extension/me with the Bearer access token, retrying once after a
 * transparent refresh on a 401.
 */
export async function me(): Promise<Me> {
  const tokens = await getTokens();
  if (!tokens) throw new Error('not_connected');

  let res = await fetchMe(tokens.access_token);
  if (res.status === 401) {
    const rotated = await refresh();
    res = await fetchMe(rotated.access_token);
  }
  if (!res.ok) throw new Error(`http_${res.status}`);
  return (await res.json()) as Me;
}

function fetchMe(accessToken: string): Promise<Response> {
  return fetch(new URL(ME_PATH, API_BASE), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}
