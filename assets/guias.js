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
    var backdrop = document.querySelector("[data-guia-drawer-backdrop]");
    if (!toggle || !sidebar) return;

    function setOpen(open) {
      sidebar.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (backdrop) backdrop.classList.toggle("is-open", open);
      document.body.style.overflow = open && window.matchMedia("(max-width: 959px)").matches ? "hidden" : "";
    }

    toggle.addEventListener("click", function () {
      setOpen(!sidebar.classList.contains("is-open"));
    });
    sidebar.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setOpen(false); });
    });
    if (backdrop) {
      backdrop.addEventListener("click", function () { setOpen(false); });
    }
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });
  }

  function setupSpy() {
    var links = document.querySelectorAll("[data-guia-spy] a[href^='#']");
    if (!links.length) return;
    var sections = [];
    links.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var section = document.getElementById(id);
      if (section) sections.push({ id: id, el: section, link: link });
    });
    if (!sections.length) return;

    function paint() {
      var current = sections[0].id;
      var offset = 80;
      sections.forEach(function (item) {
        if (item.el.getBoundingClientRect().top - offset <= 0) current = item.id;
      });
      links.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + current);
      });
    }

    window.addEventListener("scroll", paint, { passive: true });
    paint();
  }

  var PROGRESS_KEY = "lv_guia_habla_progreso";
  var RETO_KEY = "lv_guia_habla_reto_3dias";
  var QUIZ_KEY = "lv_guia_habla_quiz_modulo1";
  var MODULE_COUNT = 6;

  function readStore(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function writeStore(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
  }

  function completedCount(progress) {
    var count = 0;
    for (var i = 1; i <= MODULE_COUNT; i += 1) {
      if (progress[String(i)]) count += 1;
    }
    return count;
  }

  function renderProgress() {
    var progress = readStore(PROGRESS_KEY);
    var done = completedCount(progress);
    var pct = Math.round((done / MODULE_COUNT) * 100);
    document.querySelectorAll("[data-guia-progress] > span").forEach(function (bar) {
      bar.style.width = pct + "%";
    });
    document.querySelectorAll("[data-guia-progress-label]").forEach(function (label) {
      label.textContent = done + "/" + MODULE_COUNT + " completados";
    });
    document.querySelectorAll("[data-module-link]").forEach(function (link) {
      var id = link.getAttribute("data-module-link");
      var state = link.querySelector(".guia-mod-state");
      if (!progress[id]) return;
      link.classList.add("is-complete");
      link.classList.remove("is-locked");
      if (state) state.textContent = "Completado";
    });
    var completeBtn = document.querySelector("[data-guia-complete]");
    var completeStatus = document.querySelector("[data-guia-complete-status]");
    if (completeBtn && progress[completeBtn.getAttribute("data-guia-complete")]) {
      completeBtn.disabled = true;
      completeBtn.textContent = "Módulo completado";
      if (completeStatus) {
        completeStatus.hidden = false;
        completeStatus.textContent = "Queda marcado en este navegador. El índice muestra el check y la barra avanza.";
      }
    }
  }

  function setupComplete() {
    var btn = document.querySelector("[data-guia-complete]");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var progress = readStore(PROGRESS_KEY);
      progress[btn.getAttribute("data-guia-complete")] = true;
      writeStore(PROGRESS_KEY, progress);
      renderProgress();
    });
  }

  function setupChallenge() {
    var form = document.querySelector("[data-guia-reto]");
    if (!form) return;
    var boxes = form.querySelectorAll('input[type="checkbox"]');
    var status = form.querySelector("[data-guia-reto-status]");
    var refuerzo = form.querySelector("[data-guia-reto-refuerzo]");
    var days = form.querySelectorAll("[data-guia-racha] [data-day]");

    function load() {
      var saved = readStore(RETO_KEY);
      boxes.forEach(function (box) {
        box.checked = Boolean(saved[box.name]);
      });
    }

    function save() {
      var data = {};
      var done = 0;
      boxes.forEach(function (box) {
        data[box.name] = box.checked;
        if (box.checked) done += 1;
      });
      writeStore(RETO_KEY, data);
      days.forEach(function (day) {
        day.classList.toggle("is-done", Boolean(data[day.getAttribute("data-day")]));
      });
      if (status) {
        status.textContent = done === 0
          ? "Marca cada día cuando lo hayas probado. Se guarda en este navegador."
          : "Racha: " + done + " de 3 días. Se guarda en este navegador.";
      }
      if (refuerzo) refuerzo.hidden = done !== 3;
    }

    load();
    save();
    boxes.forEach(function (box) {
      box.addEventListener("change", save);
    });
  }

  function setupQuiz() {
    var cards = document.querySelectorAll("[data-guia-quiz]");
    if (!cards.length) return;
    var saved = readStore(QUIZ_KEY);

    function paint(card, choice) {
      var feedback = card.querySelector("[data-guia-quiz-feedback]");
      var buttons = card.querySelectorAll("button[data-choice]");
      buttons.forEach(function (btn) {
        var selected = btn.getAttribute("data-choice") === choice;
        btn.setAttribute("aria-pressed", selected ? "true" : "false");
        btn.classList.toggle("is-stop", selected && choice === "stop");
        btn.classList.toggle("is-go", selected && choice === "go");
      });
      var chosen = card.querySelector('button[data-choice="' + choice + '"]');
      if (feedback && chosen) {
        feedback.hidden = false;
        feedback.textContent = chosen.getAttribute("data-feedback") || "";
        feedback.classList.toggle("is-stop", choice === "stop");
        feedback.classList.toggle("is-go", choice === "go");
      }
    }

    cards.forEach(function (card) {
      var id = card.getAttribute("data-guia-quiz");
      if (saved[id]) paint(card, saved[id]);
      card.querySelectorAll("button[data-choice]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var choice = btn.getAttribute("data-choice");
          saved[id] = choice;
          writeStore(QUIZ_KEY, saved);
          paint(card, choice);
        });
      });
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
    link.classList.remove("is-locked");
    var lock = link.querySelector(".guia-lock");
    if (lock) lock.remove();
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
    renderProgress();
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
    setupSpy();
    setupChallenge();
    setupQuiz();
    setupComplete();
    renderProgress();
    setupPaywall();
  });
})();
