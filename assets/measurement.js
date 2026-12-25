/* GA4 loader with explicit opt-in. Depends on LVMeasurementPolicy. */
(function (root) {
  'use strict';

  const MEASUREMENT_ID = 'G-DCQ37P78SD';
  const CONSENT_KEY = 'lv_measurement_consent';
  const CONSENT_VERSION = 1;
  const GA_SCRIPT_ATTR = 'data-lv-ga4';

  const policy = root.LVMeasurementPolicy;
  if (!policy) return;

  let tracking = false;
  let banner = null;

  function storage() {
    try { return root.localStorage; } catch (_) { return null; }
  }

  function readChoice() {
    const store = storage();
    if (!store) return null;
    return policy.consent(store.getItem(CONSENT_KEY), Date.now(), CONSENT_VERSION);
  }

  function writeChoice(analytics) {
    const store = storage();
    if (!store) return;
    store.setItem(CONSENT_KEY, JSON.stringify({
      version: CONSENT_VERSION,
      timestamp: Date.now(),
      analytics: Boolean(analytics)
    }));
  }

  function production() {
    return policy.isProduction(root.location);
  }

  function cookieNames() {
    return String(root.document.cookie || '').split(';').map(function (part) {
      return part.split('=')[0].trim();
    }).filter(Boolean);
  }

  function isGaCookie(name) {
    return name === '_ga' || name === '_gid' || name.indexOf('_ga_') === 0 || name.indexOf('_gat') === 0 || name.indexOf('_gcl_') === 0;
  }

  function clearGaCookies() {
    const doc = root.document;
    const host = root.location.hostname || '';
    const domains = ['', host, host ? '.' + host : '', 'logopedavalencia.com', '.logopedavalencia.com'];
    cookieNames().filter(isGaCookie).forEach(function (name) {
      domains.forEach(function (domain) {
        let cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
        if (domain) cookie += '; domain=' + domain;
        doc.cookie = cookie;
      });
    });
  }

  function disableGaFlag(disabled) {
    root['ga-disable-' + MEASUREMENT_ID] = Boolean(disabled);
  }

  function gtag() {
    root.dataLayer = root.dataLayer || [];
    root.dataLayer.push(arguments);
  }

  function sanitizedConfig() {
    const context = policy.context(root.location, root.document.referrer || '');
    const attribution = policy.attribution(root.location.search || '');
    return {
      context: context,
      params: Object.assign({
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_flags: 'SameSite=Lax;Secure',
        page_location: context.page_location,
        page_title: context.page_title,
        page_referrer: context.page_referrer,
        page_group: context.page_group
      }, attribution)
    };
  }

  function loadGa() {
    if (tracking || !production() || readChoice() !== true) return;
    const doc = root.document;
    if (doc.querySelector('script[' + GA_SCRIPT_ATTR + ']')) {
      tracking = true;
      return;
    }
    disableGaFlag(false);
    root.dataLayer = root.dataLayer || [];
    root.gtag = root.gtag || gtag;
    root.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
    root.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    const script = doc.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
    script.setAttribute(GA_SCRIPT_ATTR, MEASUREMENT_ID);
    doc.head.appendChild(script);
    const prepared = sanitizedConfig();
    root.gtag('js', new Date());
    root.gtag('config', MEASUREMENT_ID, prepared.params);
    root.gtag('event', 'page_view', {
      page_group: prepared.context.page_group,
      page_location: prepared.context.page_location,
      page_title: prepared.context.page_title,
      page_referrer: prepared.context.page_referrer
    });
    tracking = true;
  }

  function stopGa() {
    tracking = false;
    disableGaFlag(true);
    clearGaCookies();
  }

  function ensureBanner() {
    const doc = root.document;
    banner = doc.getElementById('lv-consent');
    if (banner) return banner;
    banner = doc.createElement('div');
    banner.id = 'lv-consent';
    banner.className = 'lv-consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-modal', 'false');
    banner.setAttribute('aria-labelledby', 'lv-consent-title');
    banner.hidden = true;
    banner.innerHTML = '<div class="lv-consent-inner">' +
      '<div><h2 id="lv-consent-title">Cookies de analítica</h2>' +
      '<p>Solo si las aceptas, esta web carga Google Analytics para contar visitas y clics de contacto de forma agregada. No se envían rutas clínicas, títulos de artículos, mensajes ni datos de pacientes. Puedes cambiar la elección en el pie de página. <a href="/politica-de-cookies/">Política de cookies</a>.</p></div>' +
      '<div class="lv-consent-actions">' +
      '<button type="button" data-lv-consent="reject">Rechazar</button>' +
      '<button type="button" data-lv-consent="accept">Aceptar</button>' +
      '</div></div>';
    doc.body.appendChild(banner);
    banner.addEventListener('click', function (event) {
      const button = event.target.closest('[data-lv-consent]');
      if (!button) return;
      if (button.getAttribute('data-lv-consent') === 'accept') accept();
      else reject();
    });
    return banner;
  }

  function showBanner() {
    ensureBanner().hidden = false;
    root.document.body.classList.add('lv-consent-open');
  }

  function hideBanner() {
    if (banner) banner.hidden = true;
    const existing = root.document.getElementById('lv-consent');
    if (existing) existing.hidden = true;
    if (root.document.body && root.document.body.classList) {
      root.document.body.classList.remove('lv-consent-open');
    }
  }

  function accept() {
    writeChoice(true);
    hideBanner();
    if (production()) loadGa();
  }

  function reject() {
    writeChoice(false);
    hideBanner();
    stopGa();
  }

  function reopen() {
    showBanner();
  }

  function onContactClick(event) {
    const link = event.target.closest && event.target.closest('a');
    if (!link) return;
    const payload = policy.contactEvent(link.getAttribute('href') || '', root.location);
    if (!payload) return;
    if (!production() || readChoice() !== true || root['ga-disable-' + MEASUREMENT_ID]) return;
    if (typeof root.gtag !== 'function') return;
    root.gtag('event', payload.name, payload.parameters);
  }

  function lvTrack(name, params) {
    if (!name || !production() || readChoice() !== true || root['ga-disable-' + MEASUREMENT_ID]) return;
    if (typeof root.gtag !== 'function') return;
    const safe = {};
    const source = params && typeof params === 'object' ? params : {};
    if (source.slug) safe.slug = String(source.slug).slice(0, 80);
    if (source.source) safe.source = String(source.source).slice(0, 40);
    root.gtag('event', String(name).slice(0, 60), safe);
  }

  function bindUi() {
    const doc = root.document;
    doc.addEventListener('click', onContactClick, true);
    doc.addEventListener('click', function (event) {
      const trigger = event.target.closest && event.target.closest('[data-lv-consent-reopen]');
      if (!trigger) return;
      event.preventDefault();
      reopen();
    });
  }

  function start() {
    bindUi();
    const choice = readChoice();
    if (choice === true && production()) loadGa();
    else if (choice !== true) stopGa();
    if (choice === null) showBanner();
    else hideBanner();
  }

  const api = {
    MEASUREMENT_ID: MEASUREMENT_ID,
    CONSENT_KEY: CONSENT_KEY,
    CONSENT_VERSION: CONSENT_VERSION,
    start: start,
    accept: accept,
    reject: reject,
    reopen: reopen,
    readChoice: readChoice,
    clearGaCookies: clearGaCookies,
    track: lvTrack
  };
  root.LVMeasurement = api;
  root.lvTrack = lvTrack;

  if (root.document) {
    if (root.document.readyState === 'loading') {
      root.document.addEventListener('DOMContentLoaded', start);
    } else {
      start();
    }
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
