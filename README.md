# Backgammon Connector

A browser extension (Chrome & Firefox, Manifest V3) that lets a player save
**their own** backgammon positions and matches from third-party platforms
(Backgammon Galaxy, Backgammon Studio Heroes) straight into their
[gammonGo](https://gammongo.com) library — on an explicit click, reading only
what is already on screen. Model: the Zotero Connector.

It is a **neutral, standards-first tool**: everything it can capture is a
standard format (XGID for positions, `.mat` for matches) that XG, GNU BG or
BGBlitz can read. The local export works **without any gammonGo account** — the
extension stays useful to someone who does not use gammonGo. gammonGo is one
destination, not a lock-in.

This repository is the **open-source client** only. The server contract lives
in [`contract/extension-openapi.yaml`](./contract/extension-openapi.yaml)
(vendored copy of the gammonGo source of truth); TypeScript types are generated
from it, never hand-written.

> **Scope of this codebase (socle A1):** tooling, PKCE auth, the popup, the
> `PlatformAdapter` interface, generated contract types, and CI. Concrete
> Galaxy/Heroes adapters and capture UI come in later slices (A2–A5).

## Hard guardrails (non-negotiable)

- **No automatic capture** — nothing leaves the browser without a user click.
- **No derived analysis, ever** — never PR, equity, error rate, best move,
  engine evaluation, rollout or ranking. Only user-produced game facts. This is
  the project's red line (ADR-0017).
- **No third-party data** — only matches the user played themselves.
- **No network calls to platform domains** — read-only from the already-rendered
  DOM of the active tab.
- **No obfuscation** — the extension is public, readable and reviewable.
- The extension **never parses backgammon**: it passes opaque tokens to the
  server, which owns all format work (ADR-0016).

## Requirements

- Node.js 20+

## Install

```bash
npm install          # runs `wxt prepare` via postinstall
npm run gen:types    # generate src/lib/types/api.ts from the OpenAPI contract
```

## Develop

```bash
npm run dev          # Chrome, live reload
npm run dev:firefox  # Firefox, live reload
```

`API_BASE` defaults to `https://api.gammongo.com`. For localhost dogfooding,
point it at the dev server:

```bash
VITE_API_BASE=http://localhost:8080 npm run dev
```

## Type-check, test, build

```bash
npm run compile        # wxt prepare && tsc --noEmit (strict)
npm run test           # vitest (PKCE RFC 7636 vector, etc.)
npm run build          # Chrome MV3 → .output/chrome-mv3/
npm run build:firefox  # Firefox → .output/firefox-mv2|mv3/
```

## Authentication

OAuth2 Authorization Code + **PKCE (S256)** against gammonGo, reusing the web
session (SSO, 2FA transparent). The extension holds its own token pair
(`chrome.storage.local`, never `sync`), with refresh-token rotation, revocable
independently from the « Extensions connectées » screen. No session cookie is
shared with gammongo.com.

### ⚠ Known follow-up — `launchWebAuthFlow` redirect allowlist (server side)

The connect flow uses `browser.identity.launchWebAuthFlow`, which **forces** the
final redirect to `https://<extension-id>.chromiumapp.org/` on Chrome (and the
Firefox equivalent) — **not** a `chrome-extension://` / `moz-extension://` URL.

The gammonGo server's redirect allowlist (spec S3) currently accepts only
`chrome-extension://`, `moz-extension://` and `http://localhost`. **Therefore
this flow will not complete end-to-end until the server allowlist is extended to
`https://*.chromiumapp.org/`** (and the Firefox equivalent). That is a **server
follow-up**, tracked outside this repository. The client flow is implemented
correctly and stays inert until the allowlist is widened.

## Layout

```
contract/extension-openapi.yaml   vendored server contract (source of truth for types)
src/lib/                          config, pkce, storage, auth, api, platform-adapter, generated types
entrypoints/background.ts         service worker — message router → auth/api
entrypoints/popup/                Svelte popup (connection state)
.github/workflows/ci.yml          CI: gen:types → compile → test → build (chrome + firefox)
```

## License

MIT — see [LICENSE](./LICENSE). Privacy policy stub in [PRIVACY.md](./PRIVACY.md).
