<script lang="ts">
  import { onMount } from 'svelte';
  import { browser } from 'wxt/browser';

  // TODO(i18n): the extension is English-only for the A1 socle. Strings are
  // centralized here so a future i18n pass has a single seam.
  const t = {
    title: 'Backgammon Connector',
    connect: 'Se connecter à gammonGo',
    disconnect: 'Déconnexion',
    working: 'Un instant…',
    loading: 'Chargement…',
    signedInAs: 'Connecté en tant que',
    openLibrary: 'Ouvrir ma bibliothèque gammonGo',
    errorPrefix: 'Erreur : ',
  };

  const LIBRARY_URL = 'https://gammongo.com/library';

  let loading = $state(true);
  let busy = $state(false);
  let connected = $state(false);
  let username = $state<string | null>(null);
  let error = $state<string | null>(null);

  type Ok<T> = { ok: true } & T;

  async function send<T>(type: string): Promise<Ok<T>> {
    const res = (await browser.runtime.sendMessage({ type })) as
      | (Ok<T> & { error?: undefined })
      | { ok: false; error: string };
    if (!res || res.ok !== true) {
      throw new Error((res && 'error' in res && res.error) || 'unknown_error');
    }
    return res;
  }

  async function refreshView() {
    error = null;
    try {
      const { state } = await send<{ state: { connected: boolean } }>('getState');
      connected = state.connected;
      if (connected) {
        const { profile } = await send<{ profile: { username: string } }>('me');
        username = profile.username;
      } else {
        username = null;
      }
    } catch (e) {
      error = e instanceof Error ? e.message : 'unknown_error';
    } finally {
      loading = false;
    }
  }

  async function onConnect() {
    busy = true;
    error = null;
    try {
      await send('connect');
      await refreshView();
    } catch (e) {
      error = e instanceof Error ? e.message : 'unknown_error';
    } finally {
      busy = false;
    }
  }

  async function onDisconnect() {
    busy = true;
    error = null;
    try {
      await send('disconnect');
      connected = false;
      username = null;
    } catch (e) {
      error = e instanceof Error ? e.message : 'unknown_error';
    } finally {
      busy = false;
    }
  }

  function openLibrary() {
    browser.tabs.create({ url: LIBRARY_URL });
  }

  onMount(refreshView);
</script>

<main>
  <h1>{t.title}</h1>

  {#if loading}
    <p class="muted">{t.loading}</p>
  {:else if connected}
    <p class="status">
      {t.signedInAs}
      <strong>{username ?? '…'}</strong>
    </p>
    <button onclick={openLibrary} class="link">{t.openLibrary}</button>
    <button onclick={onDisconnect} disabled={busy} class="secondary">
      {busy ? t.working : t.disconnect}
    </button>
  {:else}
    <button onclick={onConnect} disabled={busy} class="primary">
      {busy ? t.working : t.connect}
    </button>
  {/if}

  {#if error}
    <p class="error">{t.errorPrefix}{error}</p>
  {/if}
</main>

<style>
  main {
    width: 260px;
    padding: 16px;
    font-family: system-ui, sans-serif;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  h1 {
    font-size: 15px;
    margin: 0;
  }
  .status {
    margin: 0;
    font-size: 13px;
  }
  .muted {
    color: #666;
    font-size: 13px;
    margin: 0;
  }
  button {
    font-size: 13px;
    padding: 8px 10px;
    border-radius: 6px;
    border: 1px solid #ccc;
    cursor: pointer;
    background: #f5f5f5;
  }
  button:disabled {
    opacity: 0.6;
    cursor: default;
  }
  .primary {
    background: #1f6feb;
    color: #fff;
    border-color: #1f6feb;
  }
  .link {
    background: transparent;
    border-color: transparent;
    color: #1f6feb;
    text-align: left;
    padding-left: 0;
  }
  .error {
    color: #c0392b;
    font-size: 12px;
    margin: 0;
  }
</style>
