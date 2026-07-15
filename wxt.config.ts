import { defineConfig } from 'wxt';

// WXT config — builds MV3 for Chrome and a Firefox variant from one codebase.
// See README for the launchWebAuthFlow / redirect allowlist follow-up.
export default defineConfig({
  modules: ['@wxt-dev/module-svelte'],
  // Force MV3 on both targets. Firefox's default would be MV2, which silently
  // drops `optional_host_permissions` — and those optional platform hosts are a
  // hard requirement of the spec. Firefox 115+ supports MV3, so both builds
  // keep parity and the optional hosts survive.
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: 'Backgammon Connector',
    description:
      'Save your own backgammon positions and matches into your gammonGo library.',
    // Least privilege. Platform host permissions stay OPTIONAL and are asked
    // for at first use on the relevant site — never <all_urls>.
    permissions: ['storage', 'activeTab', 'scripting', 'identity'],
    host_permissions: ['https://api.gammongo.com/*'],
    optional_host_permissions: [
      'https://*.backgammongalaxy.com/*',
      'https://*.backgammonstudio.com/*',
    ],
    // Firefox-only settings. A stable add-on id is required for AMO and for a
    // stable moz-extension:// origin (server CORS / redirect allowlist).
    ...(browser === 'firefox'
      ? {
          browser_specific_settings: {
            gecko: {
              id: 'backgammon-connector@gammongo.com',
              strict_min_version: '115.0',
            },
            // TODO(A6): Firefox AMO requires `data_collection_permissions`
            // (mandatory since Nov. 2025). It will be filled in the A6
            // store-publication slice once the privacy policy is finalized.
          },
        }
      : {}),
  }),
});
