# Privacy Policy — Backgammon Connector

> **Stub.** This is a placeholder to be finalized in slice **A6** (store
> publication) alongside the Chrome Web Store / Firefox AMO listings and the
> Firefox `data_collection_permissions` manifest declaration. The commitments
> below reflect the design and will be kept accurate as capture features land.

## What the extension reads

- **Only on an explicit user click**, and **only** what is already displayed in
  the active tab of a supported platform (Backgammon Galaxy, Backgammon Studio
  Heroes). No background watching, no automatic capture, no history import.
- It reads **game facts you produced**: position identifier (XGID), dice, moves,
  score, cube, result, opponent, date.
- It **never** reads derived analysis (PR, equity, error rate, best move, engine
  evaluation, rollout, ranking) — this is the project's red line.
- It **never** reads other players' data, lobbies, profiles or leaderboards.
- It makes **no network request** to platform domains.

## What is transmitted, and to whom

- Transmitted **only to gammonGo** (`api.gammongo.com`), **only** the object you
  chose to capture, **only** when you click Save / Publish.
- Authentication tokens are stored locally (`chrome.storage.local`, never
  synced) and are revocable from gammonGo's « Extensions connectées » screen.

## What is never transmitted

- Your browsing history, the pages you visit, or any page other than the capture
  you explicitly triggered.
- Any third-party analytics — the extension embeds **none**.

## Local export

Copying an XGID or downloading a `.mat` locally requires **no account** and
sends **nothing** anywhere; it is a pure client-side operation.
