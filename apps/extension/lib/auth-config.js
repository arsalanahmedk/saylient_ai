/* SaylientAI extension — authentication configuration.
 *
 * IMPORTANT: no real client IDs, endpoints or secrets exist yet.
 * Every value below is an empty placeholder on purpose. Fill these
 * in only with PUBLIC identifiers (OAuth client IDs are public;
 * client SECRETS must never live in the extension — code exchange
 * happens on the backend, see docs/SECURITY.md).
 *
 * Planned backend: AWS Amplify + Cognito (needs the owner's AWS
 * account; nothing is deployed yet). Until `backendBaseUrl` and a
 * provider `clientId` are set, the login screen honestly shows
 * "not configured yet" instead of faking a sign-in.
 *
 * All production endpoints must be HTTPS. http is accepted only for
 * localhost during development.
 */

(function (global) {
  'use strict';

  var config = {
    /* Base URL of the auth backend, e.g. an API Gateway / Amplify
     * endpoint: "https://api.example.com". Empty = not configured. */
    backendBaseUrl: '',

    /* Publishable/public API key for the backend, if it uses one.
     * This key is VISIBLE to anyone who unpacks the extension, so it
     * must be scoped to public operations and rate-limited on the
     * backend. It is not a secret and grants no privileged access. */
    publishableKey: '',

    providers: {
      google: {
        label: 'Google',
        clientId: '', // TODO(owner): Google OAuth client ID (public)
        authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
        scope: 'openid email profile',
      },
      linkedin: {
        label: 'LinkedIn',
        clientId: '', // TODO(owner): LinkedIn OAuth client ID (public)
        authorizationEndpoint: 'https://www.linkedin.com/oauth/v2/authorization',
        scope: 'openid profile email',
      },
      microsoft: {
        label: 'Microsoft',
        clientId: '', // TODO(owner): Microsoft (Entra ID) client ID (public)
        authorizationEndpoint: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
        scope: 'openid email profile',
      },
      apple: {
        label: 'Apple',
        clientId: '', // TODO(owner): Apple Services ID (public)
        authorizationEndpoint: 'https://appleid.apple.com/auth/authorize',
        scope: 'name email',
      },
      facebook: {
        label: 'Facebook',
        clientId: '', // TODO(owner): Facebook app ID (public)
        authorizationEndpoint: 'https://www.facebook.com/v19.0/dialog/oauth',
        scope: 'email public_profile',
      },
    },
  };

  function isConfiguredProvider(key) {
    var provider = config.providers[key];
    return !!(provider && provider.clientId && config.backendBaseUrl);
  }

  function isBackendConfigured() {
    return !!config.backendBaseUrl;
  }

  var api = {
    config: config,
    isConfiguredProvider: isConfiguredProvider,
    isBackendConfigured: isBackendConfigured,
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    global.SaylientAuthConfig = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
