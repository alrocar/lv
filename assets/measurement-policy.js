/* Shared privacy policy for the measurement integration. No network or storage. */
(function (root) {
  'use strict';
  const ORIGIN = 'https://logopedavalencia.com';
  const GROUPS = Object.freeze({
    '/': 'home',
    '/contacto/': 'contact',
    '/citaprevia/': 'contact',
    '/logopeda-laura-vidal-pastor/': 'about',
    '/tartamudez-2/': 'services',
    '/dano-cerebral-ictus/': 'services',
    '/dislalia/': 'services',
    '/disartria/': 'services',
    '/deglucion/': 'services',
    '/que-es-la-dislexia/': 'services',
    '/logopeda-infantil-valencia/': 'services',
    '/logopeda-online/': 'services',
    '/aviso-legal/': 'legal',
    '/politica-de-cookies/': 'legal'
  });
  const SOURCES = new Set(['google', 'bing', 'newsletter']);
  const MEDIUMS = new Set(['organic', 'referral', 'email']);
  const CAMPAIGNS = new Set(['google_business_profile']);
  const CONSENT_AGE_MS = 180 * 24 * 60 * 60 * 1000;

  function normalizedPath(path) {
    const clean = String(path || '/').split(/[?#]/)[0];
    return clean === '/' ? '/' : clean.replace(/\/+$/, '') + '/';
  }
  function isProduction(location) {
    return location.protocol === 'https:' &&
      ['logopedavalencia.com', 'www.logopedavalencia.com'].includes(location.hostname) &&
      !normalizedPath(location.pathname).startsWith('/propuestas/');
  }
  function context(location, referrer) {
    const group = GROUPS[normalizedPath(location.pathname)] || 'resources';
    let pageReferrer = '';
    try {
      const url = new URL(referrer);
      if (/^(www\.)?google\.(com|es|co\.uk)$/.test(url.hostname) ||
          ['www.bing.com', 'bing.com'].includes(url.hostname)) {
        pageReferrer = url.origin + '/';
      }
    } catch (_) { /* Missing or non-public referrer is intentionally omitted. */ }
    return Object.freeze({
      page_group: group,
      page_location: ORIGIN + (group === 'home' ? '/' : '/measurement/' + group + '/'),
      page_title: 'Laura Vidal Pastor · ' + group,
      page_referrer: pageReferrer
    });
  }
  function attribution(search) {
    const params = new URLSearchParams(search || '');
    const result = {};
    if (SOURCES.has(params.get('utm_source'))) result.campaign_source = params.get('utm_source');
    if (MEDIUMS.has(params.get('utm_medium'))) result.campaign_medium = params.get('utm_medium');
    if (CAMPAIGNS.has(params.get('utm_campaign'))) result.campaign_name = params.get('utm_campaign');
    return Object.freeze(result);
  }
  function contactChannel(href) {
    try {
      const url = new URL(href, ORIGIN);
      if (url.protocol === 'tel:') return 'phone';
      if (url.protocol === 'https:' && ['wa.me', 'api.whatsapp.com'].includes(url.hostname)) return 'whatsapp';
    } catch (_) { /* Not a recognized contact destination. */ }
    return null;
  }
  function consent(value, now, version) {
    try {
      const saved = JSON.parse(value);
      return saved.version === version && Number.isFinite(saved.timestamp) &&
        saved.timestamp <= now && now - saved.timestamp < CONSENT_AGE_MS &&
        typeof saved.analytics === 'boolean' ? saved.analytics : null;
    } catch (_) { return null; }
  }
  function contactEvent(href, location) {
    const channel = contactChannel(href);
    if (!channel) return null;
    return Object.freeze({
      name: channel === 'phone' ? 'click_phone' : 'click_whatsapp',
      parameters: { page_group: context(location, '').page_group }
    });
  }
  const policy = Object.freeze({isProduction, context, attribution, contactChannel, contactEvent, consent, CONSENT_AGE_MS});
  if (typeof module !== 'undefined' && module.exports) module.exports = policy;
  else root.LVMeasurementPolicy = policy;
})(typeof window !== 'undefined' ? window : globalThis);
