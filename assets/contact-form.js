/* Native contact form: Turnstile, JSON POST to /api/contacto, RGPD consent. */
(function (root) {
  'use strict';

  var SITEKEY = '0x4AAAAAAG_4ZsFrHIpCVj63';
  var ENDPOINT = (root.location && String(root.location.hostname || '').endsWith('.workers.dev'))
    ? 'https://logopedavalencia.com/api/contacto'
    : '/api/contacto';
  var SUCCESS = '¡Gracias! He recibido tu mensaje y te llamaré lo antes posible para hablar sin compromiso.';
  var WHATSAPP = 'https://wa.me/34670713243';
  var PHONE_LABEL = '670 713 243';
  var PHONE_HREF = 'tel:+34670713243';

  function ready(fn) {
    if (root.document.readyState === 'loading') {
      root.document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  function waitForTurnstile(cb, tries) {
    if (root.turnstile && typeof root.turnstile.render === 'function') {
      cb();
      return;
    }
    if ((tries || 0) > 80) {
      cb(new Error('turnstile-missing'));
      return;
    }
    root.setTimeout(function () {
      waitForTurnstile(cb, (tries || 0) + 1);
    }, 100);
  }

  function field(form, name) {
    var el = form.elements.namedItem(name);
    if (!el) return '';
    if (el instanceof RadioNodeList) {
      return String(el.value || '').trim();
    }
    if (el.type === 'checkbox') return el.checked ? String(el.value || '') : '';
    return String(el.value || '').trim();
  }

  function statusBox(form) {
    return form.querySelector('[data-lv-form-status]');
  }

  function setStatus(form, html, kind) {
    var box = statusBox(form);
    if (!box) return;
    box.hidden = false;
    box.className = 'lv-form-status' + (kind ? ' is-' + kind : '');
    box.innerHTML = html;
  }

  function fallbackLinks() {
    return '<p>Si lo prefieres, llámame al <a href="' + PHONE_HREF + '">' + PHONE_LABEL +
      '</a> o escríbeme por <a href="' + WHATSAPP + '">WhatsApp</a>.</p>';
  }

  function resetTurnstile(state) {
    if (state.widgetId == null || !root.turnstile || typeof root.turnstile.reset !== 'function') return;
    try {
      root.turnstile.reset(state.widgetId);
    } catch (_) {}
    state.token = '';
  }

  function renderTurnstile(form, state) {
    var mount = form.querySelector('[data-lv-turnstile]');
    if (!mount) return;
    waitForTurnstile(function (err) {
      if (err || !root.turnstile) {
        setStatus(form, '<p>No he podido cargar la comprobación anti-spam. ' +
          'Puedes llamarme al <a href="' + PHONE_HREF + '">' + PHONE_LABEL +
          '</a> o escribirme por <a href="' + WHATSAPP + '">WhatsApp</a>.</p>', 'error');
        return;
      }
      mount.innerHTML = '';
      state.widgetId = root.turnstile.render(mount, {
        sitekey: SITEKEY,
        action: 'contact',
        callback: function (token) {
          state.token = token || '';
        },
        'expired-callback': function () {
          state.token = '';
        },
        'error-callback': function () {
          state.token = '';
        }
      });
    });
  }

  function combineMotivo(form) {
    var prefix = String(form.getAttribute('data-lv-triage-prefix') || '').trim();
    var motivo = field(form, 'motivo');
    if (!prefix) return motivo;
    return motivo ? prefix + ' ' + motivo : prefix;
  }

  function payloadFrom(form, state) {
    var token = state.token;
    if (!token && root.turnstile && state.widgetId != null && typeof root.turnstile.getResponse === 'function') {
      token = root.turnstile.getResponse(state.widgetId) || '';
    }
    return {
      nombre: field(form, 'nombre'),
      telefono: field(form, 'telefono'),
      email: field(form, 'email'),
      modalidad: field(form, 'modalidad') || 'Indiferente',
      motivo: combineMotivo(form),
      website: field(form, 'website'),
      consentimiento: field(form, 'consentimiento') === 'si' ? 'si' : '',
      pagina: root.location.pathname,
      cf_turnstile_response: token
    };
  }

  function validate(data) {
    if (!data.nombre) return 'Necesito tu nombre para poder llamarte.';
    if (!data.telefono) return 'Necesito un teléfono para devolverte la llamada.';
    if (data.consentimiento !== 'si') return 'Para enviar el formulario tienes que aceptar la política de privacidad.';
    if (!data.cf_turnstile_response) return 'Completa la comprobación anti-spam antes de enviar.';
    return '';
  }

  function trackSuccess() {
    if (typeof root.gtag === 'function') {
      root.gtag('event', 'submit_contact_form');
    }
  }

  function bindForm(form) {
    var state = { widgetId: null, token: '', sending: false };
    renderTurnstile(form, state);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (state.sending) return;

      var data = payloadFrom(form, state);
      var problem = validate(data);
      if (problem) {
        setStatus(form, '<p>' + problem + '</p>' + fallbackLinks(), 'error');
        resetTurnstile(state);
        return;
      }

      state.sending = true;
      var button = form.querySelector('[type="submit"]');
      if (button) button.disabled = true;
      setStatus(form, '<p>Estoy enviando tu mensaje…</p>', 'pending');

      root.fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      }).then(function (response) {
        return response.json().catch(function () {
          return { ok: false };
        }).then(function (body) {
          return { okHttp: response.ok, body: body || {} };
        });
      }).then(function (result) {
        if (result.okHttp && result.body && result.body.ok === true) {
          form.reset();
          form.removeAttribute('data-lv-triage-prefix');
          form.dispatchEvent(new Event('lv-contact-reset'));
          setStatus(form,
            '<p>' + SUCCESS + '</p>' +
            '<p><a class="lv-form-whatsapp" href="' + WHATSAPP + '">Si quieres, escríbeme también por WhatsApp</a></p>',
            'success');
          trackSuccess();
        } else {
          setStatus(form,
            '<p>No he podido enviar el formulario ahora mismo. No quiero que se pierda tu mensaje.</p>' +
            fallbackLinks(),
            'error');
        }
      }).catch(function () {
        setStatus(form,
          '<p>No he podido enviar el formulario ahora mismo. No quiero que se pierda tu mensaje.</p>' +
          fallbackLinks(),
          'error');
      }).then(function () {
        state.sending = false;
        if (button) button.disabled = false;
        resetTurnstile(state);
      });
    });
  }

  ready(function () {
    var forms = root.document.querySelectorAll('#contacto-form');
    for (var i = 0; i < forms.length; i += 1) bindForm(forms[i]);
  });
})(typeof window !== 'undefined' ? window : globalThis);
