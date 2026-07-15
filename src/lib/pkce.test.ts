import { describe, expect, it } from 'vitest';
import { challengeS256, randomState, randomVerifier } from './pkce';

describe('pkce', () => {
  it('matches the RFC 7636 Appendix B S256 vector', async () => {
    const verifier = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
    const challenge = await challengeS256(verifier);
    expect(challenge).toBe('E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM');
  });

  it('randomVerifier() yields 43–128 base64url chars', () => {
    for (let i = 0; i < 50; i++) {
      const v = randomVerifier();
      expect(v.length).toBeGreaterThanOrEqual(43);
      expect(v.length).toBeLessThanOrEqual(128);
      expect(v).toMatch(/^[A-Za-z0-9\-._~]+$/);
    }
  });

  it('randomState() is non-empty base64url', () => {
    const s = randomState();
    expect(s.length).toBeGreaterThan(0);
    expect(s).toMatch(/^[A-Za-z0-9\-_]+$/);
  });
});
