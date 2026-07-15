import { defineBackground } from 'wxt/utils/define-background';
import { browser } from 'wxt/browser';
import { connect, disconnect, getState } from '../src/lib/auth';
import { me } from '../src/lib/api';

// Message router. The popup talks to the extension only through these messages;
// all auth/network work happens here in the background context.
type Message =
  | { type: 'connect' }
  | { type: 'disconnect' }
  | { type: 'getState' }
  | { type: 'me' };

function fail(e: unknown) {
  return { ok: false as const, error: e instanceof Error ? e.message : 'unknown_error' };
}

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message: Message) => {
    switch (message.type) {
      case 'connect':
        return connect().then(() => ({ ok: true as const })).catch(fail);
      case 'disconnect':
        return disconnect().then(() => ({ ok: true as const })).catch(fail);
      case 'getState':
        return getState().then((state) => ({ ok: true as const, state })).catch(fail);
      case 'me':
        return me().then((profile) => ({ ok: true as const, profile })).catch(fail);
      default:
        return Promise.resolve({ ok: false as const, error: 'unknown_message' });
    }
  });
});
