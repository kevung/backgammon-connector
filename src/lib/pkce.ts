// PKCE (RFC 7636) helpers — pure and testable, no extension APIs.
// Everything is base64url without padding, over the unreserved character set.

function base64url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * A high-entropy code verifier: 43–128 chars from the unreserved set.
 * 32 random bytes → 43 base64url chars (within the RFC bounds).
 */
export function randomVerifier(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return base64url(bytes);
}

/**
 * S256 challenge: BASE64URL(SHA-256(verifier)), no padding.
 */
export async function challengeS256(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64url(new Uint8Array(digest));
}

/**
 * Opaque anti-CSRF state, echoed back by the server and re-checked client-side.
 */
export function randomState(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return base64url(bytes);
}
