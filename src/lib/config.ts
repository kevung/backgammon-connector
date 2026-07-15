// Central configuration. API_BASE defaults to production and is overridable at
// build time via VITE_API_BASE (e.g. http://localhost:8080) for localhost
// dogfooding, per the OpenAPI `servers` block.
const env = import.meta.env as unknown as { VITE_API_BASE?: string };

export const API_BASE: string = env.VITE_API_BASE ?? 'https://api.gammongo.com';

// Consent page opened in the browser via launchWebAuthFlow. This is a web page
// (gammongo.com session, 2FA transparent) that, after login, mints the PKCE
// authorization code by calling POST /api/extension/auth/authorize server-side.
export const AUTHORIZE_PATH = '/extension/authorize';

// OAuth2 token endpoint (cookie-less, Bearer). authorization_code + refresh_token.
export const TOKEN_PATH = '/api/extension/auth/token';

// Session / license status.
export const ME_PATH = '/api/extension/me';
