import { defineConfig } from 'wxt';

/* SaylientAI extension build configuration.
 * The manifest is generated from the entrypoints under
 * src/entrypoints plus the explicit surface below. Permissions are
 * minimal and justified in README.md / docs/SECURITY.md; the
 * generated manifest is snapshot-tested in tests/manifest.test.ts
 * so permission creep fails CI instead of surprising reviewers.
 * Auto-imports are disabled: every import in src/ is explicit. */
export default defineConfig({
  srcDir: 'src',
  imports: false,
  manifest: {
    name: '__MSG_appName__',
    description: '__MSG_appDescription__',
    default_locale: 'en',
    permissions: [
      'sidePanel',
      'storage',
      'identity',
      'tabCapture',
      'offscreen',
      'activeTab',
    ],
    optional_host_permissions: [
      'https://*/*',
      'http://localhost/*',
      'http://127.0.0.1/*',
    ],
    host_permissions: [
      'http://localhost:8000/*',
      'http://127.0.0.1:8000/*',
      'https://api.saylient.example/*',
    ],
    commands: {
      'open-saylient': {
        description: 'Open SaylientAI side panel',
        suggested_key: { default: 'Ctrl+Shift+S', mac: 'Command+Shift+S' },
      },
    },
    action: { default_title: 'SaylientAI' },
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'self'",
    },
  },
});
