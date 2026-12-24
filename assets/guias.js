(function () {
  "use strict";

  var GUIDE_API = "/api/guias";

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function setupTriage() {
    var root = document.querySelector("[data-guia-triage]");
    if (!root) return;
    var buttons = root.querySelectorAll("button[data-guide]");
    var cards = document.querySelectorAll("[data-guide-card]");
    var result = document.querySelector("[data-guia-triage-result]");

    function clear() {
      buttons.forEach(function (btn) { btn.setAttribute("aria-pressed", "false"); });
      cards.forEach(function (card) { card.classList.remove("is-match"); });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-guide");
        var already = btn.getAttribute("aria-pressed") === "true";
        clear();
        if (already) {
          if (result) result.hidden = true;
          return;
        }
        btn.setAttribute("aria-pressed", "true");
        var match = document.querySelector('[data-guide-card="' + id + '"]');
        if (match) {
          match.classList.add("is-match");
          match.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        if (result) {
          result.hidden = false;
          result.textContent = btn.getAttribute("data-result") || "";
        }
      });
    });
  }

  function setupDrawer() {
    var toggle = document.querySelector("[data-guia-nav-toggle]");
    var sidebar = document.querySelector("[data-guia-sidebar]");
    if (!toggle || !sidebar) return;
    toggle.addEventListener("click", function () {
      var open = sidebar.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Cerrar índice de la guía" : "Abrir índice de la guía";
    });
  }

  function setupChallenge() {
    var form = document.querySelector("[data-guia-reto]");
    if (!form) return;
    var key = "lv_guia_habla_reto_3dias";
    var boxes = form.querySelectorAll('input[type="checkbox"]');
    var status = form.querySelector("[data-guia-reto-status]");

    function load() {
      try {
        var raw = window.localStorage.getItem(key);
        if (!raw) return;
        var saved = JSON.parse(raw);
        boxes.forEach(function (box) {
          box.checked = Boolean(saved[box.name]);
        });
      } catch (_) {}
    }

    function save() {
      var data = {};
      var done = 0;
      boxes.forEach(function (box) {
        data[box.name] = box.checked;
        if (box.checked) done += 1;
      });
      try { window.localStorage.setItem(key, JSON.stringify(data)); } catch (_) {}
      if (status) {
        status.textContent = done === 0
          ? "Marca cada día cuando lo hayas probado. Se guarda en este navegador."
          : "Llevas " + done + " de 3 días. Se guarda en este navegador.";
      }
    }

    load();
    save();
    boxes.forEach(function (box) {
      box.addEventListener("change", save);
    });
  }

  function setStatus(el, message) {
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = message;
  }

  function sanitizeHtml(html) {
    var doc = new DOMParser().parseFromString(String(html || ""), "text/html");
    doc.querySelectorAll("script, iframe, object, embed, link, meta").forEach(function (node) {
      node.remove();
    });
    doc.querySelectorAll("*").forEach(function (node) {
      Array.prototype.slice.call(node.attributes).forEach(function (attr) {
        var name = attr.name.toLowerCase();
        var value = String(attr.value || "");
        if (name.indexOf("on") === 0 || value.indexOf("javascript:") === 0) {
          node.removeAttribute(attr.name);
        }
      });
    });
    return doc.body.innerHTML;
  }

  function markModuleUnlocked(moduleId) {
    var link = document.querySelector('[data-module-link="' + moduleId + '"]');
    if (!link) return;
    var state = link.querySelector(".guia-mod-state");
    if (state) state.textContent = "Desbloqueado";
    link.setAttribute("data-unlocked", "true");
  }

  function readContentPayload(response) {
    var type = (response.headers.get("content-type") || "").toLowerCase();
    if (type.indexOf("application/json") !== -1) {
      return response.json().then(function (data) {
        if (data && typeof data.html === "string") return data.html;
        throw new Error("missing-html");
      });
    }
    return response.text();
  }

  function unlockModule(zone, html, moduleId) {
    var target = zone.querySelector("[data-guia-unlocked]");
    if (!target) {
      target = document.createElement("div");
      target.className = "guia-unlocked-content";
      target.setAttribute("data-guia-unlocked", "");
      zone.appendChild(target);
    }
    target.hidden = false;
    target.innerHTML = sanitizeHtml(html);
    zone.setAttribute("data-unlocked", "true");
    markModuleUnlocked(moduleId);
    var loading = zone.querySelector("[data-guia-loading]");
    if (loading) loading.hidden = true;
  }

  function setupPaywall() {
    var body = document.body;
    var guide = body.getAttribute("data-guide");
    var moduleId = body.getAttribute("data-module");
    var zone = document.querySelector("[data-guia-locked]");
    if (!guide || !moduleId || !zone) return;
    if (Number(moduleId) < 2) return;

    var loading = zone.querySelector("[data-guia-loading]");
    var wall = zone.querySelector("[data-guia-wall]");
    var status = zone.querySelector("[data-guia-paywall-status]");
    var checkoutBtn = zone.querySelector("[data-guia-checkout]");
    var magicForm = zone.querySelector("[data-guia-magic]");

    if (loading) loading.hidden = false;

    var contentUrl = GUIDE_API + "/content?guide=" + encodeURIComponent(guide) +
      "&module=" + encodeURIComponent(moduleId);

    fetch(contentUrl, { credentials: "include" })
      .then(function (response) {
        if (response.status === 200) {
          return readContentPayload(response).then(function (html) {
            unlockModule(zone, html, moduleId);
          });
        }
        if (loading) loading.hidden = true;
        if (wall) wall.hidden = false;
      })
      .catch(function () {
        if (loading) loading.hidden = true;
        if (wall) wall.hidden = false;
      });

    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", function () {
        checkoutBtn.disabled = true;
        setStatus(status, "Preparando el pago…");
        fetch(GUIDE_API + "/checkout", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ guide: guide })
        })
          .then(function (response) {
            return response.json().catch(function () { return {}; }).then(function (data) {
              return { response: response, data: data };
            });
          })
          .then(function (result) {
            var data = result.data || {};
            if (result.response.ok && data.checkoutUrl) {
              window.location.href = data.checkoutUrl;
              return;
            }
            checkoutBtn.disabled = false;
            if (data.preview || [404, 405, 501, 503].indexOf(result.response.status) !== -1) {
              setStatus(status, data.message || "Esta vista previa todavía no tiene el pago conectado. Cuando Stripe esté activo, este botón te llevará al pago de 39 €. Mientras tanto puedes llamarme o escribirme al 670 713 243.");
              return;
            }
            setStatus(status, data.message || "No he podido abrir el pago ahora. Prueba de nuevo en un momento o escríbeme al 670 713 243.");
          })
          .catch(function () {
            checkoutBtn.disabled = false;
            setStatus(status, "Esta vista previa todavía no tiene el pago conectado. Cuando Stripe esté activo, este botón te llevará al pago de 39 €. Mientras tanto puedes llamarme o escribirme al 670 713 243.");
          });
      });
    }

    if (magicForm) {
      magicForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var emailInput = magicForm.querySelector('input[type="email"]');
        var email = emailInput ? String(emailInput.value || "").trim() : "";
        if (!email) {
          setStatus(status, "Escribe el email con el que compraste la guía.");
          return;
        }
        setStatus(status, "Enviando el enlace de acceso…");
        fetch(GUIDE_API + "/magic-link", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email, guide: guide })
        })
          .then(function (response) {
            return response.json().catch(function () { return {}; }).then(function (data) {
              return { response: response, data: data };
            });
          })
          .then(function (result) {
            var data = result.data || {};
            if (result.response.ok) {
              setStatus(status, data.message || "Si ese email tiene acceso, te enviaré un enlace. Revisa también la carpeta de spam.");
              return;
            }
            if (data.preview || [404, 405, 501, 503].indexOf(result.response.status) !== -1) {
              setStatus(status, data.message || "El acceso por email aún no está activo en esta vista previa. Si ya hablaste conmigo, escríbeme por WhatsApp al 670 713 243.");
              return;
            }
            setStatus(status, data.message || "No he podido enviar el enlace ahora. Prueba de nuevo o escríbeme al 670 713 243.");
          })
          .catch(function () {
            setStatus(status, "El acceso por email aún no está activo en esta vista previa. Si ya hablaste conmigo, escríbeme por WhatsApp al 670 713 243.");
          });
      });
    }
  }

  ready(function () {
    setupTriage();
    setupDrawer();
    setupChallenge();
    setupPaywall();
  });
})();
