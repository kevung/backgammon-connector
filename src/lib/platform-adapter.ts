// Platform adapter interface — the single seam behind which all platform-
// specific logic lives. Adding a platform = adding an adapter; no platform
// code anywhere else (spec § Architecture).
//
// RED LINE (ADR-0017): these captures carry ONLY game facts produced by the
// user (position identifier, dice, moves, score, cube, result, opponent, date).
// They MUST NEVER carry derived analysis (PR, equity, error rate, best move,
// engine evaluation, rollout, ranking). The server enforces a closed
// allowlist; the client type stays deliberately minimal and opaque.

/** A captured position. Opaque to the extension — the server parses XGID. */
export interface PositionCapture {
  xgid: string;
}

/** A captured match. Opaque game facts only — shape refined in A4. */
export interface MatchCapture {
  /* opaque game facts — to be specified in A4 */
}

export interface PlatformAdapter {
  id: 'galaxy' | 'heroes';
  matches(url: URL): boolean;
  /** null when nothing capturable is on screen. */
  detectPosition(): PositionCapture | null;
  detectMatch(): MatchCapture | null;
  mountUI(host: HTMLElement): void;
}

// Concrete adapters (Galaxy in A2/A4, Heroes in A5) will populate this.
export const adapters: PlatformAdapter[] = [];
