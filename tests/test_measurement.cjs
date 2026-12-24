const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const policySource = fs.readFileSync(path.join(__dirname, '../assets/measurement-policy.js'), 'utf8');
const measurementSource = fs.readFileSync(path.join(__dirname, '../assets/measurement.js'), 'utf8');

function createStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => { data.set(String(key), String(value)); },
    removeItem: (key) => { data.delete(key); }
  };
}

function createDom(options) {
  const cookies = new Map(Object.entries(options.cookies || {}));
  const listeners = { click: [] };
  const elements = [];

  function matches(el, selector) {
    if (selector.startsWith('#')) return el.id === selector.slice(1);
    if (selector.startsWith('script[')) {
      const attr = selector.slice(7, -1);
      return el.tagName === 'SCRIPT' && el.attrs[attr];
    }
    if (selector.startsWith('[') && selector.endsWith(']')) {
      return Object.prototype.hasOwnProperty.call(el.attrs, selector.slice(1, -1));
    }
    return false;
  }

  function createElement(tag) {
    const el = {
      tagName: String(tag).toUpperCase(),
      attrs: {},
      children: [],
      parent: null,
      hidden: false,
      classList: {
        values: new Set(),
        add(name) { this.values.add(name); },
        remove(name) { this.values.delete(name); },
        contains(name) { return this.values.has(name); }
      },
      async: false,
      src: '',
      id: '',
      className: '',
      innerHTML: '',
      setAttribute(name, value) {
        this.attrs[name] = String(value);
        if (name === 'id') this.id = String(value);
      },
      getAttribute(name) {
        if (name === 'href') return this.attrs.href || null;
        return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
      },
      appendChild(child) {
        child.parent = this;
        this.children.push(child);
        elements.push(child);
        return child;
      },
      addEventListener(type, handler) {
        this._listeners = this._listeners || {};
        this._listeners[type] = this._listeners[type] || [];
        this._listeners[type].push(handler);
      },
      closest(selector) {
        let node = this;
        while (node) {
          if (selector === 'a' && node.tagName === 'A') return node;
          if (selector.startsWith('[') && selector.endsWith(']')) {
            const attr = selector.slice(1, -1);
            if (Object.prototype.hasOwnProperty.call(node.attrs, attr)) return node;
          }
          node = node.parent;
        }
        return null;
      },
      querySelector() { return null; }
    };
    elements.push(el);
    return el;
  }

  const head = createElement('head');
  const body = createElement('body');
  const document = {
    readyState: 'complete',
    referrer: options.referrer || '',
    head,
    body,
    createElement,
    get cookie() {
      return Array.from(cookies.entries()).map(([name, value]) => name + '=' + value).join('; ');
    },
    set cookie(value) {
      const [pair] = String(value).split(';');
      const eq = pair.indexOf('=');
      const name = pair.slice(0, eq).trim();
      const cookieValue = pair.slice(eq + 1);
      if (!cookieValue || /expires=Thu, 01 Jan 1970/i.test(value)) cookies.delete(name);
      else cookies.set(name, cookieValue);
    },
    getElementById(id) {
      return elements.find((el) => el.id === id) || null;
    },
    querySelector(selector) {
      return elements.find((el) => matches(el, selector)) || null;
    },
    addEventListener(type, handler) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(handler);
    },
    dispatchClick(target) {
      const event = {
        target,
        preventDefault() { this.prevented = true; }
      };
      (listeners.click || []).forEach((handler) => handler(event));
      if (target._listeners && target._listeners.click) {
        target._listeners.click.forEach((handler) => handler(event));
      }
      return event;
    },
    cookies
  };

  const location = {
    protocol: options.protocol || 'https:',
    hostname: options.hostname || 'logopedavalencia.com',
    pathname: options.pathname || '/',
    search: options.search || ''
  };

  const window = {
    location,
    document,
    localStorage: createStorage(),
    dataLayer: [],
    addEventListener() {},
  };
  window.window = window;
  return window;
}

function loadMeasurement(options) {
  const window = createDom(options || {});
  const context = {
    window,
    document: window.document,
    localStorage: window.localStorage,
    location: window.location,
    console,
    module: { exports: {} },
    Date,
    JSON,
    Object,
    Array,
    String,
    Boolean,
    URL,
    URLSearchParams
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(policySource, context);
  window.LVMeasurementPolicy = context.module.exports;
  context.module = { exports: {} };
  vm.runInContext(measurementSource, context);
  return { window, document: window.document, measurement: window.LVMeasurement, context };
}

function gaScripts(document) {
  return document.head.children.filter((el) => el.tagName === 'SCRIPT' && el.attrs['data-lv-ga4']);
}

test('default visit loads no GA4 script, request markup or analytics cookies', () => {
  const { document, window } = loadMeasurement({
    cookies: { _ga: 'GA1.1.123', _ga_DCQ37P78SD: 'GS1.1.abc' }
  });
  assert.equal(gaScripts(document).length, 0);
  assert.equal(window.dataLayer.length, 0);
  assert.equal(document.getElementById('lv-consent').hidden, false);
  assert.equal(document.cookies.has('_ga'), false);
  assert.equal(document.cookies.has('_ga_DCQ37P78SD'), false);
});

test('accepting consent on production loads a single GA4 tag with privacy flags', () => {
  const { document, window, measurement } = loadMeasurement({
    pathname: '/tartamudez-2/',
    search: '?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile',
    referrer: 'https://www.google.es/search?q=ictus+nombre'
  });
  measurement.accept();
  measurement.accept();
  const scripts = gaScripts(document);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=G-DCQ37P78SD');
  const serialized = JSON.stringify(window.dataLayer);
  assert.match(serialized, /G-DCQ37P78SD/);
  assert.match(serialized, /"allow_google_signals":false/);
  assert.match(serialized, /"allow_ad_personalization_signals":false/);
  assert.match(serialized, /\/measurement\/services\//);
  for (const forbidden of ['tartamudez', 'ictus', 'nombre']) {
    assert.equal(serialized.includes(forbidden), false, forbidden);
  }
});

test('rejecting consent keeps GA4 unloaded', () => {
  const { document, measurement } = loadMeasurement();
  measurement.reject();
  assert.equal(gaScripts(document).length, 0);
  assert.equal(document.getElementById('lv-consent').hidden, true);
});

test('preview hosts never load GA4 even after accepting consent', () => {
  const { document, window, measurement } = loadMeasurement({
    hostname: 'lv-pr-154.example.workers.dev'
  });
  measurement.accept();
  assert.equal(gaScripts(document).length, 0);
  assert.equal(window.dataLayer.length, 0);
});

test('revoking consent stops tracking and clears GA4 cookies', () => {
  const env = loadMeasurement({
    cookies: { session: 'keep-me' }
  });
  env.measurement.accept();
  env.document.cookie = '_ga=GA1.1.999';
  env.document.cookie = '_ga_DCQ37P78SD=GS1.1.xyz';
  env.measurement.reject();
  assert.equal(env.window['ga-disable-G-DCQ37P78SD'], true);
  assert.equal(env.document.cookies.has('_ga'), false);
  assert.equal(env.document.cookies.has('_ga_DCQ37P78SD'), false);
  assert.equal(env.document.cookies.get('session'), 'keep-me');
});

test('contact clicks send click_whatsapp and click_phone only with consent in production', () => {
  const env = loadMeasurement({ pathname: '/dano-cerebral-ictus/' });
  const whatsapp = env.document.createElement('a');
  whatsapp.setAttribute('href', 'https://wa.me/34670713243?text=Consulta%20personal');
  const phone = env.document.createElement('a');
  phone.setAttribute('href', 'tel:+34670713243');

  env.document.dispatchClick(whatsapp);
  env.measurement.accept();
  env.window.dataLayer = [];
  env.document.dispatchClick(whatsapp);
  env.document.dispatchClick(phone);

  const events = env.window.dataLayer
    .map((entry) => Array.from(entry))
    .filter((entry) => entry[0] === 'event' && String(entry[1]).startsWith('click_'));
  assert.equal(JSON.stringify(events), JSON.stringify([
    ['event', 'click_whatsapp', { page_group: 'services' }],
    ['event', 'click_phone', { page_group: 'services' }]
  ]));
  const serialized = JSON.stringify(events);
  for (const forbidden of ['34670713243', 'Consulta', 'wa.me', 'dano-cerebral', 'ictus']) {
    assert.equal(serialized.includes(forbidden), false, forbidden);
  }
});

test('contact clicks on a preview host send nothing after accept', () => {
  const env = loadMeasurement({
    hostname: 'lv-pr-154.alberto-romeu-carrasco.workers.dev',
    pathname: '/contacto/'
  });
  env.measurement.accept();
  const phone = env.document.createElement('a');
  phone.setAttribute('href', 'tel:+34670713243');
  env.document.dispatchClick(phone);
  assert.equal(env.window.dataLayer.length, 0);
});

test('footer reopen control shows the consent banner again', () => {
  const env = loadMeasurement();
  env.measurement.reject();
  const button = env.document.createElement('button');
  button.setAttribute('data-lv-consent-reopen', '');
  env.document.dispatchClick(button);
  assert.equal(env.document.getElementById('lv-consent').hidden, false);
});
