(function () {
  "use strict";

  const CHECKOUT_LIVE = true;
  var GUIDE_API = "/api/guias";
  var PRODUCT_SLUG = "habla-18-48-meses";
  var GUIDE_PATH = "/guias/habla-18-48-meses/";
  var PROGRESS_KEY = "lv_guia_habla_progreso";
  var QUIZ_KEY = "lv_guia_habla_quiz_modulo1";
  var TRACKER_KEY = "lv_guia_habla_6w_v1";
  var MODULE_COUNT = 6;
  var PAID_MODULES = ["modulo-2", "modulo-3", "modulo-4", "modulo-5", "modulo-6", "imprimibles"];
  var OPEN_ARROW_SVG = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></svg>';
  var FREE_UNLOCK_LABEL = "Desbloquear gratis con tu correo";
  var PURCHASE_LABEL = FREE_UNLOCK_LABEL;
  var ADVISORY_SLUG = "asesoria-personalizada";
  var ADVISORY_PATH = "/guias/asesoria-personalizada/";
  var guideEntitled = false;
  var lectura50Sent = false;
  var lectura90Sent = false;
  var fichaVistaSent = false;

  function guiaMetricSlug() {
    var match = String(window.location.pathname || "").match(/^\/guias\/([^/]+)/);
    return match ? match[1] : (PRODUCT_SLUG || "");
  }

  function guiaMetricSource() {
    var path = String(window.location.pathname || "");
    if (/\/modulo-1\/?$/.test(path)) return "m1";
    if (/^\/guias\/[^/]+\/?$/.test(path)) return "ficha";
    return "muro";
  }

  function sendGuiaMetric(eventName, slug, source) {
    var payload = JSON.stringify({
      event: eventName,
      slug: slug || "",
      source: source || ""
    });
    var sent = false;
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([payload], { type: "application/json" });
        sent = navigator.sendBeacon("/api/guias/metricas", blob);
      }
    } catch (_) {
      sent = false;
    }
    if (!sent) {
      try {
        fetch("/api/guias/metricas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
          credentials: "omit"
        }).catch(function () {});
      } catch (__) {}
    }
    if (typeof window.lvTrack === "function") {
      window.lvTrack(eventName, { slug: slug || "", source: source || "" });
    }
  }

  function trackModulo1Visto(slug) {
    // GA4: una sola vez por sesión y guía; lvTrack respeta el consentimiento de analítica.
    try {
      var key = "lv_ev_m1_" + (slug || "");
      if (window.sessionStorage) {
        if (window.sessionStorage.getItem(key) === "1") return;
        window.sessionStorage.setItem(key, "1");
      }
      if (typeof window.lvTrack === "function") {
        window.lvTrack("guia_modulo1_visto", { slug: slug || "", source: "m1" });
      }
    } catch (_) {
      /* Silencioso: nunca interrumpir la lectura */
    }
  }

  function setupGuideMetrics() {
    var path = String(window.location.pathname || "");
    if (/^\/guias\/[^/]+\/?$/.test(path) && !fichaVistaSent) {
      fichaVistaSent = true;
      sendGuiaMetric("guia_ficha_vista", guiaMetricSlug(), "ficha");
    }
    if (!/\/modulo-1\/?$/.test(path)) return;
    trackModulo1Visto(guiaMetricSlug());
    function onScroll() {
      var doc = document.documentElement;
      var height = Math.max(doc.scrollHeight - window.innerHeight, 1);
      var ratio = window.scrollY / height;
      if (!lectura50Sent && ratio >= 0.5) {
        lectura50Sent = true;
        sendGuiaMetric("guia_m1_lectura_50", guiaMetricSlug(), "m1");
      }
      if (!lectura90Sent && ratio >= 0.9) {
        lectura90Sent = true;
        sendGuiaMetric("guia_m1_lectura_90", guiaMetricSlug(), "m1");
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function bindGuideContext() {
    var slug = (document.body && document.body.getAttribute("data-guide")) || "";
    if (!slug) {
      var match = String(window.location.pathname || "").match(/^\/guias\/([^/]+)\//);
      slug = match ? match[1] : PRODUCT_SLUG;
    }
    PRODUCT_SLUG = slug;
    GUIDE_PATH = "/guias/" + PRODUCT_SLUG + "/";
    if (PRODUCT_SLUG === "habla-18-48-meses") return;
    var key = PRODUCT_SLUG.replace(/-/g, "_");
    PROGRESS_KEY = "lv_guia_" + key + "_progreso";
    QUIZ_KEY = "lv_guia_" + key + "_quiz_modulo1";
    TRACKER_KEY = "lv_guia_" + key + "_6w_v1";
  }

  function setupCatalogHash() {
    function openFromHash() {
      var hash = String(location.hash || "").replace(/^#/, "");
      if (!hash) return;
      var target = document.getElementById(hash);
      if (!target) return;
      var fold = target.closest("details");
      if (!fold && hash === "catalogo") {
        fold = document.querySelector(".guia-catalog-fold");
      }
      if (fold) fold.open = true;
      target.scrollIntoView({ block: "start" });
    }
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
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
      var lock = link.querySelector(".guia-lock");
      if (lock) lock.remove();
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


  function setupQuiz(root) {
    var scope = root || document;
    var cards = scope.querySelectorAll("[data-guia-quiz]");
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
      if (card.getAttribute("data-guia-quiz-bound") === "true") return;
      card.setAttribute("data-guia-quiz-bound", "true");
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

  function trackerBoxes(root) {
    var scope = root || document;
    var explicit = scope.querySelectorAll(
      "[data-lv-6w] input[type='checkbox'], [data-guia-6w] input[type='checkbox'], [data-lv-tracker] input[type='checkbox']"
    );
    if (explicit.length) return explicit;
    return scope.querySelectorAll(
      "input[type='checkbox'][name^='w'], input[type='checkbox'][data-week], input[type='checkbox'][data-lv-6w-day]"
    );
  }

  function trackerKey(box, index) {
    return box.name || box.getAttribute("data-lv-6w-day") || box.id || ("item-" + index);
  }

  function paintTrackerBadges(root, saved) {
    var scope = root || document;
    var weeksDone = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    var weeksTotal = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    trackerBoxes(scope).forEach(function (box, index) {
      var week = Number(box.getAttribute("data-week") || String(trackerKey(box, index)).replace(/^[^\d]*/, "").charAt(0));
      if (week >= 1 && week <= 6) {
        weeksTotal[week] += 1;
        if (saved[trackerKey(box, index)]) weeksDone[week] += 1;
      }
    });
    scope.querySelectorAll("[data-lv-badge], [data-badge-week], .lv-6w-badge").forEach(function (badge) {
      var week = Number(badge.getAttribute("data-lv-badge") || badge.getAttribute("data-badge-week") || "0");
      var unlocked = false;
      if (week >= 1 && week <= 6) {
        unlocked = weeksTotal[week] > 0 && weeksDone[week] === weeksTotal[week];
      } else if (badge.getAttribute("data-lv-badge") === "all" || badge.getAttribute("data-badge") === "all") {
        unlocked = [1, 2, 3, 4, 5, 6].every(function (n) {
          return weeksTotal[n] > 0 && weeksDone[n] === weeksTotal[n];
        });
      }
      badge.classList.toggle("is-unlocked", unlocked);
      badge.hidden = badge.hasAttribute("data-lv-badge-hide") ? !unlocked : badge.hidden;
      if (unlocked) badge.setAttribute("data-unlocked", "true");
    });
    var status = scope.querySelector("[data-lv-6w-status], [data-guia-6w-status]");
    if (status) {
      var checked = 0;
      var total = 0;
      trackerBoxes(scope).forEach(function (box, index) {
        total += 1;
        if (saved[trackerKey(box, index)]) checked += 1;
      });
      status.textContent = total
        ? "Lleváis " + checked + " de " + total + " días marcados. Se guarda en este dispositivo."
        : "";
    }
  }

  function setupTracker(root) {
    var scope = root || document;
    var boxes = trackerBoxes(scope);
    if (!boxes.length) return;
    var saved = readStore(TRACKER_KEY);
    boxes.forEach(function (box, index) {
      var key = trackerKey(box, index);
      box.checked = Boolean(saved[key]);
      if (box.getAttribute("data-lv-6w-bound") === "true") return;
      box.setAttribute("data-lv-6w-bound", "true");
      box.addEventListener("change", function () {
        saved[key] = box.checked;
        writeStore(TRACKER_KEY, saved);
        paintTrackerBadges(scope, saved);
      });
    });
    paintTrackerBadges(scope, saved);
  }

  function setupSecuencia(root) {
    var scope = root || document;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scope.querySelectorAll("[data-lv-secuencia]").forEach(function (secuencia) {
      if (secuencia.getAttribute("data-lv-secuencia-bound") === "true") return;
      secuencia.setAttribute("data-lv-secuencia-bound", "true");
      secuencia.classList.add("is-ready");

      var pasos = Array.prototype.slice.call(secuencia.querySelectorAll("[data-lv-secuencia-paso]"));
      var botones = Array.prototype.slice.call(secuencia.querySelectorAll("[data-lv-secuencia-btn]"));
      var imagenes = Array.prototype.slice.call(secuencia.querySelectorAll("[data-lv-secuencia-img]"));
      var progreso = secuencia.querySelector("[data-lv-secuencia-progreso]");
      var total = pasos.length || 4;
      var actual = "1";
      var bloqueoHasta = 0;

      function pintar(id) {
        actual = String(id);
        var indice = Number(actual);
        if (progreso) {
          progreso.textContent = String(indice).padStart(2, "0") + " / " + String(total).padStart(2, "0");
        }
        imagenes.forEach(function (img) {
          var activa = img.getAttribute("data-lv-secuencia-img") === actual;
          img.classList.toggle("is-active", activa);
          if (activa) img.removeAttribute("hidden");
          else img.setAttribute("hidden", "");
        });
        botones.forEach(function (btn) {
          var activo = btn.getAttribute("data-lv-secuencia-btn") === actual;
          btn.setAttribute("aria-pressed", activo ? "true" : "false");
        });
        pasos.forEach(function (paso) {
          paso.classList.toggle("is-active", paso.getAttribute("data-lv-secuencia-paso") === actual);
        });
      }

      function irA(id, desplazar) {
        pintar(id);
        if (!desplazar) return;
        var destino = secuencia.querySelector('[data-lv-secuencia-paso="' + id + '"]');
        if (!destino) return;
        bloqueoHasta = Date.now() + (reduceMotion ? 80 : 700);
        destino.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start"
        });
      }

      botones.forEach(function (btn) {
        btn.addEventListener("click", function () {
          irA(btn.getAttribute("data-lv-secuencia-btn"), true);
        });
      });

      if ("IntersectionObserver" in window && pasos.length) {
        var observer = new IntersectionObserver(function (entries) {
          if (Date.now() < bloqueoHasta) return;
          var visible = entries
            .filter(function (entry) { return entry.isIntersecting; })
            .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];
          if (!visible) return;
          var id = visible.target.getAttribute("data-lv-secuencia-paso");
          if (id && id !== actual) pintar(id);
        }, {
          root: null,
          rootMargin: window.matchMedia("(max-width: 959px)").matches
            ? "-42% 0px -28% 0px"
            : "-30% 0px -40% 0px",
          threshold: [0.2, 0.45, 0.7]
        });
        pasos.forEach(function (paso) { observer.observe(paso); });
      }

      pintar(actual);
    });
  }

  // Botones reales de las fichas A4: <button type="button" class="guia-button" onclick="window.print()">
  // dentro de .lv-print-toolbar. El sanitizador elimina el onclick, así que el botón se reconoce
  // por su sitio (la barra de impresión) y por los atributos data-* de impresión.
  var PRINT_BUTTON_SELECTOR = "[data-lv-print], [data-guia-print], button.lv-print, .guia-print-btn, .lv-print-toolbar button, .lv-print-pack button.guia-button";
  var printDelegationReady = false;

  function printTriggerFrom(node) {
    if (!node || node.nodeType !== 1 || typeof node.closest !== "function") return null;
    var btn = node.closest("button, a, [role='button']");
    if (!btn || !btn.matches(PRINT_BUTTON_SELECTOR)) return null;
    return btn;
  }

  function setupPrint(root) {
    var scope = root || document;
    scope.querySelectorAll(PRINT_BUTTON_SELECTOR).forEach(function (btn) {
      btn.setAttribute("data-lv-print-bound", "true");
      if (!btn.hasAttribute("data-lv-print")) btn.setAttribute("data-lv-print", "");
    });
    if (printDelegationReady) return;
    printDelegationReady = true;
    // Delegación en document: funciona aunque el contenido desbloqueado se vuelva a pintar
    // después de inicializar los widgets.
    document.addEventListener("click", function (event) {
      var btn = printTriggerFrom(event.target);
      if (!btn) return;
      event.preventDefault();
      window.print();
    });
  }

  function initUnlockedWidgets(root) {
    setupQuiz(root);
    setupTracker(root);
    setupSecuencia(root);
    setupPrint(root);
    setupComplete();
    renderProgress();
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
          // Conserva la intención de imprimir del onclick original como atributo data-*.
          if (name === "onclick" && /^\s*(window\s*\.\s*)?print\s*\(\s*\)\s*;?\s*$/.test(value)) {
            node.setAttribute("data-lv-print", "");
          }
          node.removeAttribute(attr.name);
        }
      });
    });
    return doc.body.innerHTML;
  }

  function onGuidePath() {
    return window.location.pathname.indexOf(GUIDE_PATH) === 0;
  }

  function onGuiasPath() {
    return window.location.pathname.indexOf("/guias/") === 0;
  }

  function entitlementsOf(data) {
    var list = data && data.entitlements;
    return Array.isArray(list) ? list : [];
  }

  function isEntitled(data) {
    if (!data || data.authenticated !== true) return false;
    return entitlementsOf(data).some(function (item) {
      if (typeof item === "string") return item === PRODUCT_SLUG;
      if (!item || typeof item !== "object") return false;
      return item.product_slug === PRODUCT_SLUG && (!item.status || item.status === "active");
    });
  }

  function emailOf(data) {
    if (!data) return "";
    if (typeof data.email === "string") return data.email;
    if (data.user && typeof data.user.email === "string") return data.user.email;
    return "";
  }

  function jsonFetch(url, options) {
    return fetch(url, options).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        return { response: response, data: data || {} };
      });
    });
  }

  function hasLocalGuideProgress() {
    if (completedCount(readStore(PROGRESS_KEY)) > 0) return true;
    var quiz = readStore(QUIZ_KEY);
    var tracker = readStore(TRACKER_KEY);
    function anyTrue(store) {
      return Object.keys(store || {}).some(function (key) { return Boolean(store[key]); });
    }
    return anyTrue(quiz) || anyTrue(tracker);
  }

  function unlockedCtaHref() {
    var progress = readStore(PROGRESS_KEY);
    var i;
    for (i = 1; i <= MODULE_COUNT; i += 1) {
      if (!progress[String(i)]) return GUIDE_PATH + "modulo-" + i + "/";
    }
    return GUIDE_PATH + "imprimibles/";
  }

  function unlockedCtaLabel() {
    return hasLocalGuideProgress() ? "Continuar la guía" : "Empezar la guía (Módulo 1)";
  }

  function markLinkUnlocked(link) {
    if (!link) return;
    var state = link.querySelector(".guia-mod-state");
    link.setAttribute("data-unlocked", "true");
    link.classList.remove("is-locked");
    link.querySelectorAll(".guia-lock").forEach(function (lock) { lock.remove(); });
    if (state && state.textContent !== "Completado") state.textContent = "Desbloqueado";
  }

  function markModuleUnlocked(moduleId) {
    var numeric = String(moduleId || "").replace("modulo-", "");
    var selectors = [
      '[data-module-link="' + moduleId + '"]',
      '[data-module-link="' + numeric + '"]'
    ];
    selectors.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(markLinkUnlocked);
    });
  }

  function unlockModuleCards() {
    document.querySelectorAll(".guia-module-card").forEach(function (card) {
      card.classList.remove("is-locked");
      card.setAttribute("data-unlocked", "true");
      var icon = card.querySelector(".guia-icon-btn");
      if (icon) {
        icon.classList.remove("is-locked");
        icon.innerHTML = OPEN_ARROW_SVG;
      }
      card.querySelectorAll(".guia-tag").forEach(function (tag) {
        var text = String(tag.textContent || "").trim();
        if (text === "Gratis") tag.textContent = "Abierto";
        if (text === "Incluido en la guía" || text === "Gratis con tu correo") tag.textContent = "Desbloqueado";
      });
    });
  }

  function unlockSidebar() {
    PAID_MODULES.forEach(function (moduleId) {
      if (moduleId === "imprimibles") return;
      markModuleUnlocked(moduleId);
    });
    document.querySelectorAll(".guia-mod-link.is-locked, .guia-mod-link .guia-lock").forEach(function (node) {
      markLinkUnlocked(node.classList && node.classList.contains("guia-mod-link") ? node : node.closest(".guia-mod-link"));
    });
    document.querySelectorAll("[data-lv-imprimibles-link], a[href='" + GUIDE_PATH + "imprimibles/']").forEach(function (link) {
      link.hidden = false;
      var item = link.closest("li");
      if (item) item.hidden = false;
      markLinkUnlocked(link);
    });
    document.querySelectorAll(".guia-module-card .guia-icon-btn.is-locked").forEach(function (icon) {
      icon.classList.remove("is-locked");
    });
    unlockModuleCards();
  }

  function rewriteUnlockedCtas() {
    var label = unlockedCtaLabel();
    var href = unlockedCtaHref();
    document.querySelectorAll("a.guia-button, a.guia-text-link").forEach(function (link) {
      var text = String(link.textContent || "");
      if (!/gratis/i.test(text)) return;
      if (link.getAttribute("href") && link.getAttribute("href").indexOf(GUIDE_PATH) !== 0) return;
      link.textContent = label;
      link.setAttribute("href", href);
    });
    var indexIntro = document.querySelector("#indice > p");
    if (indexIntro && /bloqueo|Módulo 1 está abierto/i.test(indexIntro.textContent || "")) {
      indexIntro.innerHTML = "Seis módulos abiertos. También tenéis el <strong>tablero imprimible A4 de pegatinas o estrellas</strong> para hacer las rutinas en familia, y las 4 fichas imprimibles en A4 (incluida la hoja resumen en una página).";
    }
    document.querySelectorAll(".guia-tag").forEach(function (tag) {
      if (String(tag.textContent || "").trim() === "Módulo 1 gratis") {
        tag.textContent = "Acceso completo";
      }
    });
    document.querySelectorAll(".guia-mod-eyebrow").forEach(function (el) {
      var text = String(el.textContent || "");
      if (/muestra gratuita/i.test(text)) {
        el.textContent = text.replace(/MUESTRA GRATUITA\s*·\s*/i, "");
      }
    });
    ensureUnlockedImprimiblesCard();
  }

  function ensureUnlockedImprimiblesCard() {
    var section = document.getElementById("indice");
    if (!section) return;
    if (section.querySelector('a.guia-module-card[href="' + GUIDE_PATH + 'imprimibles/"]')) return;
    var group = document.createElement("div");
    group.className = "guia-group";
    group.textContent = "Imprimibles";
    var wrap = document.createElement("div");
    wrap.className = "guia-modules";
    wrap.innerHTML = '<a class="guia-module-card" data-unlocked="true" href="' + GUIDE_PATH + 'imprimibles/"><div class="guia-module-top"><div><p class="guia-mod-eyebrow">Extra</p><h3>Fichas A4 imprimibles</h3></div><span class="guia-icon-btn" aria-hidden="true">' + OPEN_ARROW_SVG + '</span></div><div class="guia-module-meta"><span class="guia-tag">4 fichas A4</span><span class="guia-tag">Desbloqueado</span></div></a>';
    section.appendChild(group);
    section.appendChild(wrap);
  }

  function hidePurchasePrompts() {
    document.querySelectorAll(".guia-offer, a[href='#desbloquear'], a[data-guia-live-href]").forEach(function (el) {
      el.hidden = true;
    });
    document.querySelectorAll("[data-guia-checkout]").forEach(function (btn) {
      btn.hidden = true;
    });
    document.querySelectorAll("[data-guia-aviso-lanzamiento]").forEach(function (note) {
      note.hidden = true;
    });
    magicForms().forEach(function (form) {
      form.hidden = true;
    });
    freeUnlockForms().forEach(function (form) {
      form.hidden = true;
    });
  }

  function applyEntitledUi(data) {
    guideEntitled = true;
    if (window.LVAyudaSelector && typeof window.LVAyudaSelector.setGuideEntitled === "function") {
      window.LVAyudaSelector.setGuideEntitled(true);
    }
    renderAccessBar(emailOf(data));
    unlockSidebar();
    hidePurchasePrompts();
    rewriteUnlockedCtas();
    mountAdvisoryOffer();
  }

  function renderAccessBar(email) {
    var existing = document.querySelector("[data-lv-access-bar]");
    if (existing) existing.remove();
    var bar = document.createElement("div");
    bar.className = "guia-access-bar";
    bar.setAttribute("data-lv-access-bar", "");
    bar.setAttribute("role", "status");
    var label = document.createElement("span");
    label.className = "guia-access-pill";
    label.textContent = "Acceso completo activo · " + (email || "tu correo");
    var logout = document.createElement("button");
    logout.type = "button";
    logout.className = "guia-access-logout";
    logout.textContent = "Cerrar sesión";
    logout.addEventListener("click", function () {
      logout.disabled = true;
      fetch(GUIDE_API + "/auth/logout", {
        method: "POST",
        credentials: "include"
      }).finally(function () {
        window.location.reload();
      });
    });
    bar.appendChild(label);
    bar.appendChild(logout);
    var topbar = document.querySelector(".guia-topbar-inner");
    var sidebar = document.querySelector("[data-guia-sidebar]");
    if (topbar) {
      topbar.appendChild(bar);
    } else if (sidebar) {
      sidebar.insertBefore(bar, sidebar.firstChild);
    } else {
      document.body.insertBefore(bar, document.body.firstChild);
    }
  }

  var CLAIM_SESSION_RE = /^cs_[a-zA-Z0-9_]{8,120}$/;
  var CLAIM_RETRY_MS = 1500;
  var CLAIM_MAX_ATTEMPTS = 10;
  var CLAIM_WINDOW_MS = 15000;
  var CLAIM_COPY = {
    activating: "<p>Activando tu acceso a la guía…</p>",
    success: "<p><strong>Tu guía ya está desbloqueada.</strong> Ya puedes leer todos los módulos y descargar las fichas. También te hemos enviado un enlace de acceso a tu correo para entrar desde otros dispositivos.</p>",
    already: "<p>El acceso ya está activado. Abre el enlace que te ha llegado al correo o pide uno nuevo más abajo.</p>",
    fallback: "<p>No he podido dejar el acceso abierto en esta página. Abre el enlace que te ha llegado al correo o pide uno nuevo más abajo.</p>",
    expired: "<p>El acceso desde esta página ya no se puede activar. Abre el enlace que te ha llegado al correo o pide uno nuevo más abajo.</p>"
  };

  function waitMs(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  function compraBannerHost() {
    return document.querySelector("[data-lv-compra-banner]") ||
      document.querySelector(".guia-compra-banner") ||
      document.getElementById("main-content") ||
      document.body;
  }

  function setCompraBanner(kind, html) {
    var host = compraBannerHost();
    var className = "guia-compra-banner " + (kind === "cancel" ? "is-cancel" : "is-ok");
    if (host.hasAttribute && host.hasAttribute("data-lv-compra-banner")) {
      host.hidden = false;
      host.className = className;
      host.setAttribute("role", "status");
      host.innerHTML = html;
      return host;
    }
    var existing = document.querySelector(".guia-compra-banner");
    if (existing) {
      existing.className = className;
      existing.setAttribute("role", "status");
      existing.innerHTML = html;
      existing.hidden = false;
      return existing;
    }
    var banner = document.createElement("div");
    banner.className = className;
    banner.setAttribute("role", "status");
    banner.innerHTML = html;
    var wrap = document.createElement("div");
    wrap.className = "guia-wrap";
    wrap.appendChild(banner);
    if (host.firstChild) host.insertBefore(wrap, host.firstChild);
    else host.appendChild(wrap);
    return banner;
  }

  function purchaseReturnFlag(params) {
    var query = params || new URLSearchParams(window.location.search);
    if (query.get("compra") === "ok" || query.get("checkout") === "ok") return "ok";
    if (query.get("compra") === "cancelada" || query.get("checkout") === "cancelada") return "cancelada";
    return "";
  }

  function showPurchaseBanners() {
    var flag = purchaseReturnFlag();
    if (flag === "ok") {
      setCompraBanner("ok", CLAIM_COPY.already);
    } else if (flag === "cancelada") {
      setCompraBanner("cancel", "<p>El pago se ha cancelado. Podéis volver a desbloquear la guía cuando queráis, sin prisa.</p>");
    }
  }

  function checkoutSessionIdFromUrl() {
    var params = new URLSearchParams(window.location.search);
    if (purchaseReturnFlag(params) !== "ok") return "";
    var sessionId = String(params.get("session_id") || "").trim();
    return CLAIM_SESSION_RE.test(sessionId) ? sessionId : "";
  }

  function stripCheckoutSessionFromUrl() {
    var url = new URL(window.location.href);
    if (!url.searchParams.has("session_id")) return;
    url.searchParams.delete("session_id");
    var search = url.searchParams.toString();
    var next = url.pathname + (search ? "?" + search : "") + url.hash;
    window.history.replaceState(window.history.state, "", next);
  }

  function claimCheckoutOnce(sessionId) {
    return jsonFetch(GUIDE_API + "/auth/claim-checkout", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId })
    });
  }

  function claimCheckoutSession(sessionId) {
    var started = Date.now();
    var attempts = 0;

    function attempt() {
      attempts += 1;
      return claimCheckoutOnce(sessionId).then(function (result) {
        var pending = result.response.status === 202;
        var elapsed = Date.now() - started;
        if (pending && attempts < CLAIM_MAX_ATTEMPTS && elapsed < CLAIM_WINDOW_MS) {
          return waitMs(CLAIM_RETRY_MS).then(attempt);
        }
        return result;
      });
    }

    return attempt();
  }

  function applyUnlockedAccess(data) {
    applyEntitledUi(data);
    if (!onGuidePath()) return Promise.resolve();
    var moduleId = protectedModule();
    if (moduleId) return fetchProtectedContent(moduleId);
    mountAdvisoryOffer();
    return Promise.resolve();
  }

  function loadGuideAccessFromMe() {
    return jsonFetch(GUIDE_API + "/me", { credentials: "include" })
      .then(function (result) {
        var data = result.data || {};
        if (!isEntitled(data)) {
          if (guideEntitled) return data;
          if (onGuidePath()) showLockedState();
          return data;
        }
        return applyUnlockedAccess(data).then(function () { return data; });
      })
      .catch(function () {
        if (!guideEntitled && onGuidePath()) showLockedState();
        return {};
      });
  }

  function finishCheckoutClaim(result) {
    var status = result && result.response ? result.response.status : 0;
    var data = (result && result.data) || {};
    if (status === 200 && data.authenticated === true) {
      setCompraBanner("ok", CLAIM_COPY.success);
      return applyUnlockedAccess(data);
    }
    if (status === 409) {
      return jsonFetch(GUIDE_API + "/me", { credentials: "include" })
        .then(function (me) {
          var session = me.data || {};
          if (session.authenticated === true && isEntitled(session)) {
            setCompraBanner("ok", CLAIM_COPY.success);
            return applyUnlockedAccess(session);
          }
          setCompraBanner("ok", CLAIM_COPY.already);
          if (onGuidePath()) showLockedState();
        })
        .catch(function () {
          setCompraBanner("ok", CLAIM_COPY.already);
          if (onGuidePath()) showLockedState();
        });
    }
    if (status === 410) {
      setCompraBanner("ok", CLAIM_COPY.expired);
    } else {
      setCompraBanner("ok", CLAIM_COPY.fallback);
    }
    return loadGuideAccessFromMe();
  }

  function startCheckoutClaim(sessionId) {
    setCompraBanner("ok", CLAIM_COPY.activating);
    if (onGuidePath() && protectedModule()) showLoadingState();
    return claimCheckoutSession(sessionId)
      .then(function (result) {
        stripCheckoutSessionFromUrl();
        return finishCheckoutClaim(result);
      })
      .catch(function () {
        stripCheckoutSessionFromUrl();
        setCompraBanner("ok", CLAIM_COPY.fallback);
        return loadGuideAccessFromMe();
      });
  }

  function checkoutButtons() {
    return document.querySelectorAll("[data-guia-checkout], [data-lv-checkout]");
  }

  function magicForms() {
    return document.querySelectorAll("[data-guia-magic], [data-lv-magic]");
  }

  function freeUnlockForms() {
    return document.querySelectorAll("[data-guia-gratis]");
  }

  function statusFor(el) {
    var zone = el.closest("[data-guia-locked], [data-lv-paywall], .guia-wall, .guia-offer, form, section") || document;
    return zone.querySelector("[data-guia-paywall-status], [data-lv-paywall-status]") ||
      document.querySelector("[data-guia-paywall-status], [data-lv-paywall-status]");
  }

  function isAdvisorySlug(slug) {
    return String(slug || "") === ADVISORY_SLUG;
  }

  function isAdvisoryPage() {
    return String(window.location.pathname || "").indexOf(ADVISORY_PATH) === 0;
  }

  function originGuideSlug() {
    if (GUIDE_CHECKOUT[PRODUCT_SLUG]) return PRODUCT_SLUG;
    var params = new URLSearchParams(window.location.search);
    var fromQuery = String(params.get("guia") || params.get("guide_slug") || "").trim();
    return GUIDE_CHECKOUT[fromQuery] ? fromQuery : "";
  }

  function checkoutSlug(btn) {
    if (btn && btn.hasAttribute("data-guia-asesoria-checkout")) return ADVISORY_SLUG;
    var slug = String((btn && btn.getAttribute("data-guia-checkout")) || "").trim();
    if (!slug) slug = PRODUCT_SLUG;
    return slug;
  }

  function applyCheckoutMode() {
    document.querySelectorAll("[data-guia-live-copy]").forEach(function (el) {
      el.innerHTML = el.getAttribute("data-guia-live-copy");
    });
    document.querySelectorAll("[data-guia-live-href]").forEach(function (link) {
      link.setAttribute("href", link.getAttribute("data-guia-live-href"));
      link.textContent = link.getAttribute("data-guia-live-label") || FREE_UNLOCK_LABEL;
    });
    checkoutButtons().forEach(function (btn) {
      if (!btn.getAttribute("data-guia-checkout")) {
        btn.setAttribute("data-guia-checkout", PRODUCT_SLUG);
      }
      btn.textContent = FREE_UNLOCK_LABEL;
    });
    document.querySelectorAll("[data-guia-aviso-lanzamiento]").forEach(function (note) {
      note.hidden = true;
    });
  }

  var GUIDE_CHECKOUT = {
    "habla-18-48-meses": {
      title: "Habla y lenguaje de 18 a 48 meses",
      art: "/assets/editorial/habla-18-48-apertura.webp"
    },
    "rotacismo-sonidos-dificiles": {
      title: "Rotacismo y sonidos difíciles",
      art: "/assets/editorial/g2-apertura.webp"
    },
    "deglucion-atipica-respiracion-oral": {
      title: "Deglución atípica y respiración oral",
      art: "/assets/editorial/g3-apertura.webp"
    },
    "tartamudez": {
      title: "Tartamudez infantil",
      art: "/assets/editorial/g4-apertura.webp"
    },
    "dislexia-lectoescritura": {
      title: "Dislexia y lectoescritura en casa y en el colegio",
      art: "/assets/editorial/g5-apertura.webp"
    },
    "familiares-ictus-afasia-disfagia": {
      title: "Guía para familiares tras un ictus: afasia, disartria y disfagia",
      art: "/assets/editorial/g6-apertura.webp"
    },
    "voz-disfonia-fatiga-vocal": {
      title: "Voz, disfonía y fatiga vocal",
      art: "/assets/guias/voz-disfonia-fatiga-vocal/voz-m1-portada.webp"
    },
    "lenguaje-infantil-comprension-tdl": {
      title: "Lenguaje infantil, comprensión y TDL",
      art: "/assets/guias/lenguaje-infantil-comprension-tdl/tdl-m1-portada.webp"
    },
    "tartamudez-adultos": {
      title: "Tartamudez en adultos",
      art: "/assets/img/guias-graficas/tartamudez-adultos-m1.webp"
    },
    "pronunciacion-adultos": {
      title: "Pronunciación y la /r/ en adultos",
      art: "/assets/img/guias-graficas/pronunciacion-adultos-m1.webp"
    },
    "deglucion-adultos": {
      title: "Deglución atípica y ortodoncia en adultos",
      art: "/assets/img/guias-graficas/deglucion-adultos-m1.webp"
    },
    "disfonia-infantil": {
      title: "Voz infantil y ronquera frecuente",
      art: "/assets/img/guias-graficas/disfonia-infantil-m1.webp"
    }
  };
  var STRIPE_JS_SRC = "https://js.stripe.com/v3/";
  var CHECKOUT_FAIL = "No he podido abrir el pago ahora. Prueba de nuevo en un momento o escríbeme al 670 713 243.";
  var CHECKOUT_WAIT = "Preparando el pago…";
  var PAGO_METODOS_NEUTRO = "Tarjeta, Apple Pay o Google Pay";
  var PAGO_METODOS_ES = "Bizum, tarjeta, Apple Pay o Google Pay";
  var PADLOCK_SVG = '<svg class="guia-pago-candado" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><rect x="3.2" y="8" width="11.6" height="7.2" stroke="currentColor" stroke-width="1.4"/><path d="M6 8V5.8a3 3 0 0 1 6 0V8" stroke="currentColor" stroke-width="1.4"/></svg>';
  var OWL_HTML = '<img class="lv-owl guia-pago-buho" src="/assets/mascot/buho-saludo.webp" width="512" height="512" alt="" aria-hidden="true" decoding="async">';
  var embeddedCheckout = null;
  var checkoutTrigger = null;
  var checkoutBusy = false;
  var checkoutToken = 0;
  var stripeLoader = null;
  var pagoScrollY = 0;

  function guideCheckoutInfo(slug) {
    if (isAdvisorySlug(slug)) {
      return {
        title: "Asesoría personalizada conmigo",
        art: "/assets/editorial/habla-18-48-apertura.webp"
      };
    }
    return GUIDE_CHECKOUT[slug] || {
      title: "Guía práctica",
      art: "/assets/editorial/habla-18-48-apertura.webp"
    };
  }

  function checkoutPayload(slug, embedded, options) {
    var extra = options || {};
    var payload = { slug: slug, product_slug: slug };
    if (embedded) payload.ui_mode = "embedded";
    if (isAdvisorySlug(slug)) {
      if (extra.guideSlug) payload.guide_slug = extra.guideSlug;
    } else {
      payload.include_advisory = extra.includeAdvisory === true;
    }
    return payload;
  }

  function requestCheckout(slug, embedded, options) {
    return jsonFetch(GUIDE_API + "/checkout", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(checkoutPayload(slug, embedded, options))
    });
  }

  function currentCheckoutOptions(slug) {
    if (isAdvisorySlug(slug)) {
      return { guideSlug: originGuideSlug() };
    }
    return { includeAdvisory: pagoAdvisoryChecked() };
  }

  function loadStripeJs() {
    if (window.Stripe) return Promise.resolve(window.Stripe);
    if (stripeLoader) return stripeLoader;
    stripeLoader = new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="' + STRIPE_JS_SRC + '"]');
      function readyStripe() {
        if (window.Stripe) resolve(window.Stripe);
        else reject(new Error("stripe"));
      }
      if (existing) {
        existing.addEventListener("load", readyStripe);
        existing.addEventListener("error", function () { reject(new Error("stripe")); });
        if (window.Stripe) readyStripe();
        return;
      }
      var script = document.createElement("script");
      script.src = STRIPE_JS_SRC;
      script.async = true;
      script.onload = readyStripe;
      script.onerror = function () { reject(new Error("stripe")); };
      document.head.appendChild(script);
    }).catch(function (err) {
      stripeLoader = null;
      throw err;
    });
    return stripeLoader;
  }

  function destroyEmbeddedCheckout() {
    var checkout = embeddedCheckout;
    if (checkout && typeof checkout.destroy === "function") {
      try { checkout.destroy(); } catch (_) {}
    }
    embeddedCheckout = null;
    var mount = document.querySelector("[data-guia-pago-mount]");
    if (mount) mount.innerHTML = "";
  }

  function pagoDialog() {
    return document.querySelector("[data-guia-pago]");
  }

  function pagoFocusables(dialog) {
    return Array.prototype.slice.call(dialog.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) {
      if (el.hasAttribute("hidden") || el.getAttribute("aria-hidden") === "true") return false;
      var style = window.getComputedStyle(el);
      return style.display !== "none" && style.visibility !== "hidden";
    });
  }

  function lockPagoScroll(lock) {
    if (lock) {
      pagoScrollY = window.scrollY || window.pageYOffset || 0;
      document.body.style.overflow = "hidden";
      document.body.classList.add("guia-pago-abierto");
    } else {
      document.body.style.overflow = "";
      document.body.classList.remove("guia-pago-abierto");
      window.scrollTo(0, pagoScrollY);
    }
  }

  function setPagoStatus(message) {
    var status = document.querySelector("[data-guia-pago-estado]");
    if (!status) return;
    status.hidden = !message;
    status.textContent = message || "";
  }

  function setPagoLoading(visible) {
    var loading = document.querySelector("[data-guia-pago-carga]");
    var mount = document.querySelector("[data-guia-pago-mount]");
    if (loading) loading.hidden = !visible;
    if (mount) mount.hidden = visible;
  }

  function pagoMetodosCopy(country) {
    return String(country || "").toUpperCase() === "ES" ? PAGO_METODOS_ES : PAGO_METODOS_NEUTRO;
  }

  function setPagoMetodos(country) {
    var copy = pagoMetodosCopy(country);
    var paso = document.querySelector("[data-guia-pago-paso-metodos]");
    var nota = document.querySelector("[data-guia-pago-nota-metodos]");
    if (paso) paso.textContent = "Confirmas el pago (" + copy + ").";
    if (nota) nota.textContent = copy + ".";
  }

  function pagoAdvisoryChecked() {
    var box = document.querySelector("[data-guia-pago-asesoria-check]");
    var card = document.querySelector("[data-guia-pago-asesoria]");
    if (!box || (card && card.hidden)) return false;
    return Boolean(box.checked);
  }

  function setPagoAdvisoryVisible(visible) {
    var card = document.querySelector("[data-guia-pago-asesoria]");
    var box = document.querySelector("[data-guia-pago-asesoria-check]");
    if (card) card.hidden = !visible;
    if (box && !visible) box.checked = false;
  }

  function updatePagoTotal() {
    var dialog = pagoDialog();
    var slug = (dialog && dialog.getAttribute("data-guia-pago-slug")) || "";
    var total = document.querySelector("[data-guia-pago-total]");
    var note = document.querySelector("[data-guia-pago-total-nota]");
    if (total) total.textContent = "69 €";
    if (note) note.textContent = "Asesoría personalizada · pago único.";
  }

  function fillPagoGuide(slug) {
    var info = guideCheckoutInfo(slug);
    var advisory = isAdvisorySlug(slug);
    var title = document.querySelector("[data-guia-pago-titulo]");
    var art = document.querySelector("[data-guia-pago-arte]");
    var eyebrow = document.querySelector("[data-guia-pago-ceja]");
    var guideIncludes = document.querySelector("[data-guia-pago-incluye-guia]");
    var advisoryIncludes = document.querySelector("[data-guia-pago-incluye-asesoria]");
    var artFigure = document.querySelector(".guia-pago-arte");
    if (title) title.textContent = info.title;
    if (eyebrow) {
      eyebrow.textContent = "ASESORÍA PERSONALIZADA · PAGO ÚNICO";
    }
    if (art) {
      art.src = info.art;
      art.alt = "";
    }
    if (artFigure) artFigure.hidden = advisory;
    if (guideIncludes) guideIncludes.hidden = advisory;
    if (advisoryIncludes) {
      advisoryIncludes.hidden = !advisory;
      if (advisory && window.matchMedia("(min-width: 920px)").matches) advisoryIncludes.open = true;
    }
    setPagoAdvisoryVisible(!advisory);
    var dialog = pagoDialog();
    if (dialog) dialog.setAttribute("data-guia-pago-slug", slug);
    updatePagoTotal();
  }

  function ensurePagoDialog() {
    var existing = pagoDialog();
    if (existing) return existing;

    var root = document.createElement("div");
    root.className = "guia-pago";
    root.setAttribute("data-guia-pago", "");
    root.hidden = true;

    var backdrop = document.createElement("div");
    backdrop.className = "guia-pago-fondo";
    backdrop.setAttribute("data-guia-pago-cerrar", "");

    var dialog = document.createElement("div");
    dialog.className = "guia-pago-dialogo";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "guia-pago-titulo");
    dialog.setAttribute("tabindex", "-1");

    var close = document.createElement("button");
    close.type = "button";
    close.className = "guia-pago-cerrar";
    close.setAttribute("data-guia-pago-cerrar", "");
    close.setAttribute("aria-label", "Cerrar");
    close.innerHTML = '<span aria-hidden="true">×</span>';

    dialog.innerHTML =
      '<div class="guia-pago-grid">' +
        '<aside class="guia-pago-resumen">' +
          '<div class="guia-pago-cabecera">' +
            '<div class="guia-pago-cabecera-texto">' +
              '<p class="guia-pago-ceja" data-guia-pago-ceja>ASESORÍA PERSONALIZADA · PAGO ÚNICO</p>' +
              '<h2 id="guia-pago-titulo" data-guia-pago-titulo></h2>' +
            '</div>' +
            OWL_HTML +
          '</div>' +
          '<figure class="guia-pago-arte"><img data-guia-pago-arte src="" width="1200" height="840" alt="" decoding="async"></figure>' +
          '<p class="guia-pago-precio"><strong data-guia-pago-total>69 €</strong> <span data-guia-pago-total-nota>Asesoría personalizada · pago único.</span></p>' +
          '<label class="guia-pago-asesoria" data-guia-pago-asesoria hidden>' +
            '<input type="checkbox" data-guia-pago-asesoria-check>' +
            '<span>' +
              '<strong>Añadir asesoría personalizada conmigo (+69 €)</strong>' +
              '<span class="guia-pago-asesoria-copy">Videollamada individual, plan de pautas por escrito y 14 días de seguimiento por correo para resolver dudas y ajustar los ejercicios en casa.</span>' +
            '</span>' +
          '</label>' +
          '<details class="guia-pago-incluye" data-guia-pago-incluye-guia' + (window.matchMedia("(min-width: 920px)").matches ? " open" : "") + ">" +
            '<summary>Ver todo lo que incluye esta guía</summary>' +
            '<div class="guia-pago-incluye-cuerpo">' +
              '<h3>Qué desbloqueas al instante</h3>' +
              '<ul class="guia-pago-lista">' +
                '<li>Los 6 módulos completos paso a paso (sin vídeos largos ni relleno)</li>' +
                '<li>Guiones literales de diálogo y qué hacer / qué evitar en casa</li>' +
                '<li>Hojas imprimibles en A4 listas para la nevera y el día a día</li>' +
                '<li>Resumen final en una página y bibliografía clínica real</li>' +
                '<li>Acceso permanente desde cualquier dispositivo (con enlace a tu correo)</li>' +
              '</ul>' +
              '<h3>Cómo funciona tras pagar</h3>' +
              '<ol class="guia-pago-pasos">' +
                '<li><span class="guia-pago-paso-num">1</span><span data-guia-pago-paso-metodos>Confirmas el pago (' + PAGO_METODOS_NEUTRO + ').</span></li>' +
                '<li><span class="guia-pago-paso-num">2</span><span>La guía se desbloquea automáticamente en esta misma pantalla.</span></li>' +
                '<li><span class="guia-pago-paso-num">3</span><span>Recibes también un enlace de acceso en tu correo para volver cuando quieras.</span></li>' +
              '</ol>' +
              '<div class="guia-pago-autoria">' +
                '<p>Soy <strong>Laura Vidal Pastor</strong>, logopeda colegiada nº 46599 en el Colegio Oficial de Logopedas de la Comunitat Valenciana (COLCV)</p>' +
                '<p>¿Tienes dudas antes o después? Escríbeme a <a href="mailto:laura.vidal.pastor@gmail.com">laura.vidal.pastor@gmail.com</a> o al <a href="tel:+34670713243">670 713 243</a>.</p>' +
              '</div>' +
            '</div>' +
          '</details>' +
          '<details class="guia-pago-incluye" data-guia-pago-incluye-asesoria hidden' + (window.matchMedia("(min-width: 920px)").matches ? " open" : "") + ">" +
            '<summary>Ver todo lo que incluye esta asesoría</summary>' +
            '<div class="guia-pago-incluye-cuerpo">' +
              '<h3>Qué incluye</h3>' +
              '<ul class="guia-pago-lista">' +
                '<li>Videollamada personalizada conmigo · Soy Laura Vidal Pastor · Núm. Colegiada 46599 · COLCV</li>' +
                '<li>Plan de pautas por escrito para casa</li>' +
                '<li>14 días de seguimiento por correo para resolver dudas y ajustar los ejercicios</li>' +
              '</ul>' +
              '<h3>Cómo funciona tras pagar</h3>' +
              '<ol class="guia-pago-pasos">' +
                '<li><span class="guia-pago-paso-num">1</span><span data-guia-pago-paso-metodos>Confirmas el pago (' + PAGO_METODOS_NEUTRO + ').</span></li>' +
                '<li><span class="guia-pago-paso-num">2</span><span>Recibes un correo con las instrucciones para reservar la videollamada.</span></li>' +
                '<li><span class="guia-pago-paso-num">3</span><span>Durante 14 días puedes escribir para resolver dudas y ajustar las pautas.</span></li>' +
              '</ol>' +
              '<div class="guia-pago-autoria">' +
                '<p>Soy <strong>Laura Vidal Pastor</strong>, logopeda colegiada nº 46599 en el Colegio Oficial de Logopedas de la Comunitat Valenciana (COLCV)</p>' +
                '<p>Si lo prefieres, escríbeme a <a href="mailto:laura.vidal.pastor@gmail.com">laura.vidal.pastor@gmail.com</a> o al <a href="tel:+34670713243">670 713 243</a>.</p>' +
              '</div>' +
            '</div>' +
          '</details>' +
        '</aside>' +
        '<section class="guia-pago-pasarela" aria-labelledby="guia-pago-pasarela-titulo">' +
          '<p class="guia-pago-confianza" id="guia-pago-pasarela-titulo">' + PADLOCK_SVG + '<span><strong>Pago seguro cifrado por Stripe</strong> · Tus datos bancarios nunca pasan por esta web.</span></p>' +
          '<div class="guia-pago-carga" data-guia-pago-carga>' +
            '<p>Preparando la pasarela segura…</p>' +
            '<div class="guia-pago-esqueleto" aria-hidden="true"><span></span><span></span><span></span></div>' +
          '</div>' +
          '<div class="guia-pago-mount" data-guia-pago-mount hidden></div>' +
          '<p class="guia-pago-nota">¿Tienes un código promocional? Puedes aplicarlo directamente en el resumen del pago.</p>' +
          '<p class="guia-pago-nota" data-guia-pago-nota-metodos>' + PAGO_METODOS_NEUTRO + '.</p>' +
          '<p class="guia-pago-estado" data-guia-pago-estado hidden role="status" aria-live="polite"></p>' +
        '</section>' +
      '</div>';

    dialog.insertBefore(close, dialog.firstChild);
    root.appendChild(backdrop);
    root.appendChild(dialog);
    document.body.appendChild(root);

    root.addEventListener("click", function (event) {
      if (event.target && event.target.closest("[data-guia-pago-cerrar]")) closePagoDialog();
    });
    var advisoryCheck = root.querySelector("[data-guia-pago-asesoria-check]");
    if (advisoryCheck) {
      advisoryCheck.addEventListener("change", function () {
        refreshEmbeddedCheckoutForAdvisory();
      });
    }
    dialog.addEventListener("keydown", function (event) {
      if (event.key !== "Tab") return;
      var items = pagoFocusables(dialog);
      if (!items.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    return root;
  }

  function openPagoDialog(slug, trigger) {
    var root = ensurePagoDialog();
    checkoutTrigger = trigger || document.activeElement;
    fillPagoGuide(slug);
    var advisoryCheck = root.querySelector("[data-guia-pago-asesoria-check]");
    if (advisoryCheck) advisoryCheck.checked = false;
    updatePagoTotal();
    setPagoMetodos("");
    setPagoStatus("");
    setPagoLoading(true);
    destroyEmbeddedCheckout();
    root.hidden = false;
    lockPagoScroll(true);
    var close = root.querySelector(".guia-pago-cerrar");
    if (close) close.focus();
    else root.querySelector(".guia-pago-dialogo").focus();
  }

  function closePagoDialog() {
    var root = pagoDialog();
    checkoutToken += 1;
    checkoutBusy = false;
    destroyEmbeddedCheckout();
    if (root) root.hidden = true;
    lockPagoScroll(false);
    if (checkoutTrigger && typeof checkoutTrigger.focus === "function") {
      checkoutTrigger.disabled = false;
      checkoutTrigger.focus();
    }
    checkoutTrigger = null;
  }

  function failCheckout(btn, status, message) {
    checkoutBusy = false;
    if (btn) btn.disabled = false;
    setStatus(status, message || CHECKOUT_FAIL);
    var root = pagoDialog();
    if (root && !root.hidden) {
      setPagoLoading(false);
      setPagoStatus(message || CHECKOUT_FAIL);
    }
  }

  function startHostedCheckout(slug, btn, status) {
    setStatus(status, CHECKOUT_WAIT);
    setPagoStatus("Te llevo a la pasarela segura…");
    return requestCheckout(slug, false, currentCheckoutOptions(slug)).then(function (result) {
      var data = result.data || {};
      if (result.response.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      if (result.response.status === 503) {
        failCheckout(btn, status, data.message || "El pago con tarjeta se está terminando de activar. Si tienes acceso de prueba, entra con tu correo.");
        return;
      }
      failCheckout(btn, status, data.message || CHECKOUT_FAIL);
    }).catch(function () {
      failCheckout(btn, status, CHECKOUT_FAIL);
    });
  }

  function mountEmbeddedCheckout(publishableKey, clientSecret, token) {
    return loadStripeJs().then(function (StripeCtor) {
      if (token !== checkoutToken) return;
      var stripe = StripeCtor(publishableKey);
      return stripe.initEmbeddedCheckout({ clientSecret: clientSecret }).then(function (checkout) {
        if (token !== checkoutToken) {
          if (checkout && typeof checkout.destroy === "function") checkout.destroy();
          return;
        }
        embeddedCheckout = checkout;
        setPagoLoading(false);
        checkout.mount("[data-guia-pago-mount]");
      });
    });
  }

  function mountCheckoutSession(slug, btn, status, token) {
    return requestCheckout(slug, true, currentCheckoutOptions(slug)).then(function (result) {
      if (token !== checkoutToken) return;
      var data = result.data || {};
      setPagoMetodos(data.country);
      if (result.response.ok && data.client_secret && data.publishable_key) {
        return mountEmbeddedCheckout(data.publishable_key, data.client_secret, token).catch(function () {
          if (token !== checkoutToken) return;
          return startHostedCheckout(slug, btn, status);
        });
      }
      return startHostedCheckout(slug, btn, status);
    }).catch(function () {
      if (token !== checkoutToken) return;
      return startHostedCheckout(slug, btn, status);
    });
  }

  function startEmbeddedCheckout(btn) {
    var slug = checkoutSlug(btn);
    var status = statusFor(btn);
    var token = checkoutToken + 1;
    checkoutToken = token;
    checkoutBusy = true;
    btn.disabled = true;
    setStatus(status, "");
    openPagoDialog(slug, btn);
    return mountCheckoutSession(slug, btn, status, token);
  }

  function refreshEmbeddedCheckoutForAdvisory() {
    var root = pagoDialog();
    if (!root || root.hidden) return;
    var slug = root.getAttribute("data-guia-pago-slug") || PRODUCT_SLUG;
    if (isAdvisorySlug(slug)) return;
    updatePagoTotal();
    var token = checkoutToken + 1;
    checkoutToken = token;
    checkoutBusy = true;
    destroyEmbeddedCheckout();
    setPagoLoading(true);
    setPagoStatus("");
    var btn = checkoutTrigger;
    var status = btn ? statusFor(btn) : null;
    return mountCheckoutSession(slug, btn, status, token);
  }

  function setupCheckoutDialogKeys() {
    if (document.documentElement.getAttribute("data-guia-pago-keys") === "true") return;
    document.documentElement.setAttribute("data-guia-pago-keys", "true");
    document.addEventListener("keydown", function (event) {
      var root = pagoDialog();
      if (!root || root.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closePagoDialog();
      }
    });
  }

  function setupCheckout() {
    applyCheckoutMode();
    setupCheckoutDialogKeys();
    checkoutButtons().forEach(function (btn) {
      if (btn.getAttribute("data-lv-checkout-bound") === "true") return;
      btn.setAttribute("data-lv-checkout-bound", "true");
      btn.addEventListener("click", function () {
        if (checkoutBusy) return;
        sendGuiaMetric("guia_clic_desbloquear", checkoutSlug(btn), guiaMetricSource());
        startEmbeddedCheckout(btn);
      });
    });
    setupAdvisoryCheckout();
  }

  function setupAdvisoryCheckout() {
    document.querySelectorAll("[data-guia-asesoria-checkout]").forEach(function (btn) {
      if (btn.getAttribute("data-lv-asesoria-bound") === "true") return;
      btn.setAttribute("data-lv-asesoria-bound", "true");
      btn.addEventListener("click", function () {
        if (checkoutBusy) return;
        sendGuiaMetric("guia_clic_desbloquear", ADVISORY_SLUG, guiaMetricSource());
        startEmbeddedCheckout(btn);
      });
    });
  }

  var FREE_UNLOCK_COPY = {
    sending: "Abriendo la guía…",
    success: "Guía desbloqueada. Os he enviado a vuestro correo el enlace reutilizable y las fichas A4 imprimibles.",
    invalid: "Revisad el correo: parece incompleto o mal escrito.",
    rate: "Hay demasiados intentos ahora. Esperad un momento y volved a probar.",
    network: "No he podido abrir la guía ahora. Probad de nuevo en un momento o escribidme al 670 713 243.",
    empty: "Escribid el correo con el que queréis abrir la guía."
  };

  function showEmailTypo(form, suggestion) {
    var box = form.querySelector("[data-guia-email-typo]");
    if (!box) return;
    box.hidden = false;
    box.innerHTML = "";
    var text = document.createElement("span");
    text.textContent = "¿Quisisteis decir ";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "guia-gratis-sugerencia";
    btn.textContent = suggestion;
    btn.addEventListener("click", function () {
      var input = form.querySelector('input[name="email"]');
      if (input) {
        input.value = suggestion;
        input.focus();
      }
      box.hidden = true;
      box.innerHTML = "";
    });
    var end = document.createElement("span");
    end.textContent = "? Pulsad para corregirlo.";
    box.appendChild(text);
    box.appendChild(btn);
    box.appendChild(end);
  }

  function hideEmailTypo(form) {
    var box = form.querySelector("[data-guia-email-typo]");
    if (!box) return;
    box.hidden = true;
    box.innerHTML = "";
  }

  function showFreeUnlockSuccess(email) {
    var imprimibles = GUIDE_PATH + "imprimibles/";
    setCompraBanner(
      "ok",
      "<p><strong>Guía desbloqueada.</strong> Os he enviado a " +
        (email || "vuestro correo") +
        " el enlace reutilizable y las fichas A4 imprimibles. También podéis abrirlas ahora en <a href=\"" +
        imprimibles +
        "\">las fichas imprimibles</a>.</p>"
    );
  }

  function finishFreeUnlock(email, data) {
    var session = data && data.authenticated === true
      ? data
      : {
          authenticated: true,
          email: email,
          entitlements: [PRODUCT_SLUG]
        };
    if (!session.email) session.email = email;
    if (!entitlementsOf(session).length) session.entitlements = [PRODUCT_SLUG];
    showFreeUnlockSuccess(emailOf(session) || email);
    return applyUnlockedAccess(session);
  }

  function setupFreeUnlock() {
    freeUnlockForms().forEach(function (form) {
      if (form.getAttribute("data-lv-gratis-bound") === "true") return;
      form.setAttribute("data-lv-gratis-bound", "true");
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var status = statusFor(form);
        var emailInput = form.querySelector('input[name="email"]');
        var websiteInput = form.querySelector('input[name="website"]');
        var submit = form.querySelector('button[type="submit"]');
        var email = emailInput ? String(emailInput.value || "").trim() : "";
        hideEmailTypo(form);
        if (!email) {
          setStatus(status, FREE_UNLOCK_COPY.empty);
          return;
        }
        if (submit) submit.disabled = true;
        setStatus(status, FREE_UNLOCK_COPY.sending);
        sendGuiaMetric("guia_clic_desbloquear", PRODUCT_SLUG, guiaMetricSource());
        jsonFetch(GUIDE_API + "/free-unlock", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email,
            guide_slug: PRODUCT_SLUG,
            consent_cadence: true,
            name: "",
            source_path: window.location.pathname,
            website: websiteInput ? String(websiteInput.value || "") : ""
          })
        })
          .then(function (result) {
            var data = result.data || {};
            if (submit) submit.disabled = false;
            if (result.response.status === 200) {
              setStatus(status, "");
              return jsonFetch(GUIDE_API + "/me", { credentials: "include" })
                .then(function (me) {
                  var session = me.data || {};
                  if (session.authenticated === true && isEntitled(session)) {
                    return finishFreeUnlock(email, session);
                  }
                  return finishFreeUnlock(email, data);
                })
                .catch(function () {
                  return finishFreeUnlock(email, data);
                });
            }
            if (result.response.status === 400 && data.error === "email_typo" && data.suggestion) {
              setStatus(status, "Revisad el correo: hay una letra de más o de menos.");
              showEmailTypo(form, String(data.suggestion));
              return;
            }
            if (result.response.status === 400 && data.error === "invalid_email") {
              setStatus(status, FREE_UNLOCK_COPY.invalid);
              return;
            }
            if (result.response.status === 429 || data.error === "rate_limited") {
              setStatus(status, FREE_UNLOCK_COPY.rate);
              return;
            }
            setStatus(status, FREE_UNLOCK_COPY.network);
          })
          .catch(function () {
            if (submit) submit.disabled = false;
            setStatus(status, FREE_UNLOCK_COPY.network);
          });
      });
    });
  }

  function setupMagicLink() {
    magicForms().forEach(function (form) {
      if (form.getAttribute("data-lv-magic-bound") === "true") return;
      form.setAttribute("data-lv-magic-bound", "true");
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var status = statusFor(form);
        var emailInput = form.querySelector('input[type="email"]');
        var email = emailInput ? String(emailInput.value || "").trim() : "";
        if (!email) {
          setStatus(status, "Escribe el correo con el que tienes acceso a la guía.");
          return;
        }
        setStatus(status, "Enviando el enlace de acceso…");
        jsonFetch(GUIDE_API + "/auth/request-link", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email,
            product_slug: PRODUCT_SLUG,
            redirect: window.location.pathname
          })
        })
          .then(function (result) {
            var data = result.data || {};
            if (data.message) {
              setStatus(status, data.message);
              return;
            }
            if (result.response.ok) {
              setStatus(status, "Si hay un acceso activo con ese correo, te acabamos de enviar el enlace de acceso.");
              return;
            }
            setStatus(status, "No he podido enviar el enlace ahora. Prueba de nuevo o escríbeme al 670 713 243.");
          })
          .catch(function () {
            setStatus(status, "No he podido enviar el enlace ahora. Prueba de nuevo o escríbeme al 670 713 243.");
          });
      });
    });
  }

  function protectedModule() {
    var marked = document.body.getAttribute("data-lv-protected-module") ||
      (document.querySelector("[data-lv-protected-module]") &&
        document.querySelector("[data-lv-protected-module]").getAttribute("data-lv-protected-module"));
    if (marked) return marked;
    var moduleId = document.body.getAttribute("data-module");
    if (moduleId && Number(moduleId) >= 2) return "modulo-" + moduleId;
    return "";
  }

  function lockedZone() {
    return document.querySelector("[data-guia-locked], [data-lv-protected-module]");
  }

  function unlockedTarget(zone) {
    return document.getElementById("lv-unlocked-content") ||
      (zone && zone.querySelector("#lv-unlocked-content, [data-guia-unlocked]"));
  }

  var OPINION_MAX = 1500;
  var OPINION_SCORES = [
    { value: 1, label: "1 · Poco útil" },
    { value: 2, label: "2 · Algo útil" },
    { value: 3, label: "3 · Útil" },
    { value: 4, label: "4 · Bastante útil" },
    { value: 5, label: "5 · Muy útil" }
  ];

  function hideOpinionForm() {
    document.querySelectorAll("[data-guia-opinion]").forEach(function (card) {
      card.remove();
    });
  }

  function clipOpinionText(value) {
    return String(value || "").slice(0, OPINION_MAX);
  }

  function selectedOpinionRating(form) {
    var pressed = form.querySelector('[data-guia-opinion-rating][aria-pressed="true"]');
    var value = pressed ? Number(pressed.getAttribute("data-guia-opinion-rating")) : 0;
    return Number.isInteger(value) && value >= 1 && value <= 5 ? value : 0;
  }

  function paintOpinionRating(form, rating) {
    form.querySelectorAll("[data-guia-opinion-rating]").forEach(function (btn) {
      var value = Number(btn.getAttribute("data-guia-opinion-rating"));
      var selected = value === rating;
      btn.setAttribute("aria-pressed", selected ? "true" : "false");
      btn.classList.toggle("is-selected", selected);
    });
  }

  function setOpinionStatus(card, message, kind) {
    var status = card.querySelector("[data-guia-opinion-status]");
    if (!status) return;
    status.hidden = !message;
    status.textContent = message || "";
    status.classList.toggle("is-error", kind === "error");
    status.classList.toggle("is-ok", kind === "ok");
  }

  function applySavedOpinion(card, opinion) {
    var form = card.querySelector("[data-guia-opinion-form]");
    var saved = card.querySelector("[data-guia-opinion-saved]");
    var submit = card.querySelector("[data-guia-opinion-submit]");
    if (!form || !opinion) return;
    var rating = Number(opinion.rating);
    if (Number.isInteger(rating) && rating >= 1 && rating <= 5) {
      paintOpinionRating(form, rating);
    }
    var useful = form.querySelector('[name="most_useful"]');
    var improvements = form.querySelector('[name="improvements"]');
    var allow = form.querySelector('[name="allow_testimonial"]');
    if (useful) useful.value = clipOpinionText(opinion.most_useful);
    if (improvements) improvements.value = clipOpinionText(opinion.improvements);
    if (allow) allow.checked = opinion.allow_testimonial === true;
    if (saved) saved.hidden = false;
    if (submit) submit.textContent = "Actualizar opinión";
    card.setAttribute("data-submitted", "true");
  }

  function loadOpinion(card) {
    jsonFetch(GUIDE_API + "/opinion?slug=" + encodeURIComponent(PRODUCT_SLUG), {
      credentials: "include"
    }).then(function (result) {
      var data = result.data || {};
      if (!result.response.ok || data.ok !== true) return;
      if (data.submitted === true && data.opinion) applySavedOpinion(card, data.opinion);
    }).catch(function () {});
  }

  function bindOpinionForm(card) {
    var form = card.querySelector("[data-guia-opinion-form]");
    var submit = card.querySelector("[data-guia-opinion-submit]");
    if (!form || form.getAttribute("data-guia-opinion-bound") === "true") return;
    form.setAttribute("data-guia-opinion-bound", "true");
    form.querySelectorAll("[data-guia-opinion-rating]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        paintOpinionRating(form, Number(btn.getAttribute("data-guia-opinion-rating")));
        setOpinionStatus(card, "", "");
      });
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var rating = selectedOpinionRating(form);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        setOpinionStatus(card, "Elige una puntuación del 1 al 5 antes de enviar.", "error");
        return;
      }
      var useful = form.querySelector('[name="most_useful"]');
      var improvements = form.querySelector('[name="improvements"]');
      var allow = form.querySelector('[name="allow_testimonial"]');
      var payload = {
        slug: PRODUCT_SLUG,
        rating: rating,
        most_useful: clipOpinionText(useful && useful.value),
        improvements: clipOpinionText(improvements && improvements.value),
        allow_testimonial: Boolean(allow && allow.checked)
      };
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Enviando…";
      }
      setOpinionStatus(card, "Enviando tu opinión…", "");
      jsonFetch(GUIDE_API + "/opinion", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (result) {
        var data = result.data || {};
        if (submit) submit.disabled = false;
        if (result.response.ok && data.ok === true && data.saved === true) {
          applySavedOpinion(card, payload);
          setOpinionStatus(card, "Opinión guardada. Gracias por compartirla.", "ok");
          return;
        }
        if (submit) {
          submit.textContent = card.getAttribute("data-submitted") === "true"
            ? "Actualizar opinión"
            : "Enviar opinión";
        }
        if (result.response.status === 401 || result.response.status === 403) {
          setOpinionStatus(card, "Hace falta entrar con tu acceso a la guía para guardar la opinión.", "error");
          return;
        }
        setOpinionStatus(card, "No he podido guardar tu opinión ahora. Prueba de nuevo en un momento.", "error");
      }).catch(function () {
        if (submit) {
          submit.disabled = false;
          submit.textContent = card.getAttribute("data-submitted") === "true"
            ? "Actualizar opinión"
            : "Enviar opinión";
        }
        setOpinionStatus(card, "No he podido guardar tu opinión ahora. Prueba de nuevo en un momento.", "error");
      });
    });
  }

  function mountOpinionForm() {
    if (!guideEntitled) return;
    if (protectedModule() !== "modulo-6") return;
    var zone = document.querySelector("[data-guia-locked]") || lockedZone();
    var unlocked = (zone && zone.getAttribute("data-unlocked") === "true") ||
      document.body.getAttribute("data-unlocked") === "true";
    if (!zone || !unlocked) return;
    if (document.querySelector("[data-guia-opinion]")) return;

    var card = document.createElement("section");
    card.className = "guia-opinion";
    card.setAttribute("data-guia-opinion", "");
    card.setAttribute("aria-labelledby", "guia-opinion-title");

    var title = document.createElement("h2");
    title.id = "guia-opinion-title";
    title.textContent = "¿Qué te ha parecido esta guía?";
    var lead = document.createElement("p");
    lead.className = "guia-opinion-lead";
    lead.textContent = "Tu opinión me ayuda a mejorarla para otras familias. Te llevará menos de un minuto.";
    var saved = document.createElement("p");
    saved.className = "guia-opinion-saved";
    saved.setAttribute("data-guia-opinion-saved", "");
    saved.hidden = true;
    saved.textContent = "Gracias por compartir tu opinión. Puedes actualizarla cuando quieras.";

    var form = document.createElement("form");
    form.setAttribute("data-guia-opinion-form", "");
    form.setAttribute("novalidate", "");

    var fieldset = document.createElement("fieldset");
    var legend = document.createElement("legend");
    legend.textContent = "Del 1 al 5";
    var ratingWrap = document.createElement("div");
    ratingWrap.className = "guia-opinion-rating";
    ratingWrap.setAttribute("role", "radiogroup");
    ratingWrap.setAttribute("aria-label", "Puntuación de la guía, del 1 al 5");
    OPINION_SCORES.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-guia-opinion-rating", String(item.value));
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", item.label);
      var score = document.createElement("span");
      score.textContent = String(item.value);
      var hint = document.createElement("span");
      hint.textContent = item.label;
      btn.appendChild(score);
      btn.appendChild(hint);
      ratingWrap.appendChild(btn);
    });
    fieldset.appendChild(legend);
    fieldset.appendChild(ratingWrap);

    function addTextarea(name, labelText) {
      var wrap = document.createElement("div");
      var label = document.createElement("label");
      label.setAttribute("for", "guia-opinion-" + name);
      label.textContent = labelText;
      var area = document.createElement("textarea");
      area.id = "guia-opinion-" + name;
      area.name = name;
      area.maxLength = OPINION_MAX;
      area.rows = 4;
      wrap.appendChild(label);
      wrap.appendChild(area);
      return wrap;
    }

    var checkWrap = document.createElement("label");
    checkWrap.className = "guia-opinion-check";
    var check = document.createElement("input");
    check.type = "checkbox";
    check.name = "allow_testimonial";
    var checkText = document.createElement("span");
    checkText.textContent = "Autorizo a que se publique mi comentario de forma anónima como testimonio en la web.";
    checkWrap.appendChild(check);
    checkWrap.appendChild(checkText);

    var submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "guia-button";
    submit.setAttribute("data-guia-opinion-submit", "");
    submit.textContent = "Enviar opinión";

    var status = document.createElement("p");
    status.className = "guia-opinion-status";
    status.setAttribute("data-guia-opinion-status", "");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.hidden = true;

    form.appendChild(fieldset);
    form.appendChild(addTextarea("most_useful", "¿Qué te ha resultado más útil?"));
    form.appendChild(addTextarea("improvements", "¿Qué mejorarías o echarías en falta?"));
    form.appendChild(checkWrap);
    form.appendChild(submit);
    form.appendChild(status);

    card.appendChild(title);
    card.appendChild(lead);
    card.appendChild(saved);
    card.appendChild(form);

    var target = unlockedTarget(zone);
    if (target && target.parentNode) target.parentNode.insertBefore(card, target.nextSibling);
    else zone.appendChild(card);
    bindOpinionForm(card);
    loadOpinion(card);
    mountAdvisoryOffer();
  }

  function hideAdvisoryOffer() {
    document.querySelectorAll("[data-guia-asesoria]").forEach(function (card) {
      card.remove();
    });
  }

  function advisoryOfferHost() {
    var reader = document.querySelector(".guia-reader");
    if (reader) return reader;
    var indice = document.getElementById("indice");
    if (indice) return indice;
    return document.getElementById("main-content") || document.body;
  }

  function mountAdvisoryOffer() {
    if (!guideEntitled || isAdvisoryPage()) return;
    if (!GUIDE_CHECKOUT[PRODUCT_SLUG]) return;
    if (document.querySelector("[data-guia-asesoria]")) {
      setupAdvisoryCheckout();
      return;
    }
    var zone = document.querySelector("[data-guia-locked]") || lockedZone();
    if (zone) {
      var unlocked = zone.getAttribute("data-unlocked") === "true" ||
        document.body.getAttribute("data-unlocked") === "true";
      if (!unlocked) return;
    }

    var card = document.createElement("section");
    card.className = "guia-asesoria";
    card.setAttribute("data-guia-asesoria", "");
    card.setAttribute("aria-labelledby", "guia-asesoria-title");
    card.innerHTML =
      '<p class="guia-asesoria-ceja">Asesoría personalizada</p>' +
      '<h2 id="guia-asesoria-title">¿Quieres que revisemos vuestro caso en directo?</h2>' +
      '<p class="guia-asesoria-precio">Asesoría personalizada conmigo (videollamada + pautas por escrito + 14 días de seguimiento) — 69 €</p>' +
      '<p>Videollamada individual conmigo. Soy Laura Vidal Pastor, logopeda colegiada nº 46599 en el Colegio Oficial de Logopedas de la Comunitat Valenciana (COLCV). Os enviaré un plan de pautas por escrito y 14 días de seguimiento por correo para resolver dudas y ajustar los ejercicios en casa.</p>' +
      '<button type="button" class="guia-button" data-guia-asesoria-checkout="1">Pedir asesoría personalizada · 69 €</button>';

    var host = advisoryOfferHost();
    var opinion = document.querySelector("[data-guia-opinion]");
    var pager = host.querySelector(".guia-pager");
    if (opinion && opinion.parentNode) opinion.parentNode.insertBefore(card, opinion.nextSibling);
    else if (pager && pager.parentNode) pager.parentNode.insertBefore(card, pager.nextSibling);
    else if (host.id === "indice" && host.parentNode) host.parentNode.insertBefore(card, host.nextSibling);
    else host.appendChild(card);
    setupAdvisoryCheckout();
  }

  function showLockedState() {
    var zone = lockedZone();
    hideOpinionForm();
    hideAdvisoryOffer();
    if (!zone) return;
    var loading = zone.querySelector("[data-guia-loading]");
    var wall = zone.querySelector("[data-guia-wall], .guia-wall");
    if (loading) loading.hidden = true;
    if (wall) wall.hidden = false;
    zone.removeAttribute("data-unlocked");
  }

  function showLoadingState() {
    var zone = lockedZone();
    if (!zone) return;
    var loading = zone.querySelector("[data-guia-loading]");
    var wall = zone.querySelector("[data-guia-wall], .guia-wall");
    if (loading) loading.hidden = false;
    if (wall) wall.hidden = true;
  }

  function hideLockedShellChrome(reader) {
    if (!reader) return;
    var shellTldr = reader.querySelector("#tldr");
    if (shellTldr && !shellTldr.closest("[data-guia-unlocked]")) {
      shellTldr.hidden = true;
    }
    Array.prototype.slice.call(reader.children).forEach(function (child) {
      if (child.tagName !== "P") return;
      var text = (child.textContent || "").toLowerCase();
      if (
        text.indexOf("se desbloquea con el acceso") !== -1 ||
        child.hasAttribute("data-guia-locked-intro")
      ) {
        child.hidden = true;
      }
    });
  }

  function rebuildUnlockedRail(target) {
    var railNav = document.querySelector(".guia-rail [data-guia-spy]");
    if (!railNav || !target) return;
    var items = [];
    var seen = {};
    target.querySelectorAll("section[id], details[id]").forEach(function (el) {
      var id = el.getAttribute("id");
      if (!id || seen[id]) return;
      var labelEl = el.querySelector("h2, summary, .lv-atajo-label");
      if (!labelEl) return;
      var label = (labelEl.textContent || "").replace(/\s+/g, " ").trim();
      if (!label) return;
      seen[id] = true;
      items.push({ id: id, label: label });
    });
    if (!items.length) return;
    railNav.innerHTML = "";
    items.forEach(function (item) {
      var a = document.createElement("a");
      a.href = "#" + item.id;
      a.textContent = item.label;
      railNav.appendChild(a);
    });
    setupSpy();
  }

  function unlockProtectedContent(html, moduleId) {
    var zone = lockedZone();
    var target = unlockedTarget(zone);
    if (!target) {
      target = document.createElement("div");
      target.id = "lv-unlocked-content";
      target.className = "guia-unlocked-content";
      target.setAttribute("data-guia-unlocked", "");
      (zone || document.querySelector(".guia-reader") || document.body).appendChild(target);
    }
    target.hidden = false;
    target.innerHTML = sanitizeHtml(html);
    var reader = document.querySelector(".guia-reader");
    hideLockedShellChrome(reader);
    if (reader && reader.querySelector(":scope > h1")) {
      target.querySelectorAll("h1").forEach(function (dupH1) { dupH1.remove(); });
    }
    target.querySelectorAll(".guia-reto, [data-guia-reto]").forEach(function (el) { el.remove(); });
    if (zone) {
      zone.setAttribute("data-unlocked", "true");
      var loading = zone.querySelector("[data-guia-loading]");
      var wall = zone.querySelector("[data-guia-wall], .guia-wall");
      var fade = zone.querySelector(".guia-fade-wrap");
      if (loading) loading.hidden = true;
      if (wall) wall.hidden = true;
      if (fade) fade.hidden = true;
    }
    var lockedEl = document.querySelector("[data-guia-locked]");
    if (lockedEl) lockedEl.setAttribute("data-unlocked", "true");
    markModuleUnlocked(moduleId);
    initUnlockedWidgets(target);
    rebuildUnlockedRail(target);
    mountOpinionForm();
    mountAdvisoryOffer();
  }

  function fetchProtectedContent(moduleId) {
    showLoadingState();
    return fetch(GUIDE_API + "/content/" + PRODUCT_SLUG + "/" + encodeURIComponent(moduleId), {
      credentials: "include"
    }).then(function (response) {
      if (response.status !== 200) {
        showLockedState();
        return;
      }
      var type = (response.headers.get("content-type") || "").toLowerCase();
      if (type.indexOf("application/json") !== -1) {
        return response.json().then(function (data) {
          if (data && typeof data.html === "string") {
            unlockProtectedContent(data.html, moduleId);
            return;
          }
          showLockedState();
        });
      }
      return response.text().then(function (html) {
        unlockProtectedContent(html, moduleId);
      });
    }).catch(function () {
      showLockedState();
    });
  }

  var ADVISORY_CLAIM_COPY = {
    activating: "<p>Confirmando el pago de la asesoría…</p>",
    success: "<p><strong>Pago recibido.</strong> Te he enviado un correo con las instrucciones para reservar la videollamada. Si quieres, escríbeme ya por WhatsApp al <a href=\"https://wa.me/34670713243\">670 713 243</a> o a <a href=\"mailto:laura.vidal.pastor@gmail.com\">laura.vidal.pastor@gmail.com</a>.</p>",
    already: "<p>El pago de la asesoría ya está confirmado. Revisa el correo con las instrucciones para reservar la videollamada, o escríbeme por WhatsApp al 670 713 243.</p>",
    fallback: "<p>No he podido confirmar el pago en esta página. Revisa el correo con las instrucciones o escríbeme por WhatsApp al 670 713 243.</p>",
    expired: "<p>La confirmación desde esta página ya no está disponible. Revisa el correo con las instrucciones o escríbeme por WhatsApp al 670 713 243.</p>"
  };

  function showAdvisoryPurchaseBanners() {
    var flag = purchaseReturnFlag();
    if (flag === "ok") {
      setCompraBanner("ok", ADVISORY_CLAIM_COPY.success);
    } else if (flag === "cancelada") {
      setCompraBanner("cancel", "<p>El pago se ha cancelado. Podéis pedir la asesoría cuando queráis, sin prisa.</p>");
    }
  }

  function finishAdvisoryCheckoutClaim(result) {
    var status = result && result.response ? result.response.status : 0;
    if (status === 200) {
      setCompraBanner("ok", ADVISORY_CLAIM_COPY.success);
      return Promise.resolve();
    }
    if (status === 409) {
      setCompraBanner("ok", ADVISORY_CLAIM_COPY.already);
      return Promise.resolve();
    }
    if (status === 410) {
      setCompraBanner("ok", ADVISORY_CLAIM_COPY.expired);
    } else {
      setCompraBanner("ok", ADVISORY_CLAIM_COPY.fallback);
    }
    return Promise.resolve();
  }

  function startAdvisoryCheckoutClaim(sessionId) {
    setCompraBanner("ok", ADVISORY_CLAIM_COPY.activating);
    return claimCheckoutSession(sessionId)
      .then(function (result) {
        stripCheckoutSessionFromUrl();
        return finishAdvisoryCheckoutClaim(result);
      })
      .catch(function () {
        stripCheckoutSessionFromUrl();
        setCompraBanner("ok", ADVISORY_CLAIM_COPY.fallback);
      });
  }

  function setupAdvisoryAccess() {
    var sessionId = checkoutSessionIdFromUrl();
    if (sessionId) return startAdvisoryCheckoutClaim(sessionId);
    if (new URLSearchParams(window.location.search).has("session_id")) {
      stripCheckoutSessionFromUrl();
    }
    showAdvisoryPurchaseBanners();
    return Promise.resolve();
  }

  function setupGuideAccess() {
    if (!onGuiasPath()) return Promise.resolve();
    setupCheckout();
    setupMagicLink();
    setupFreeUnlock();

    if (isAdvisoryPage()) return setupAdvisoryAccess();

    var sessionId = checkoutSessionIdFromUrl();
    if (sessionId) return startCheckoutClaim(sessionId);
    if (new URLSearchParams(window.location.search).has("session_id")) {
      stripCheckoutSessionFromUrl();
    }

    showPurchaseBanners();
    return loadGuideAccessFromMe().then(function (data) {
      var params = new URLSearchParams(window.location.search);
      if (purchaseReturnFlag(params) === "ok" && isEntitled(data)) {
        setCompraBanner("ok", CLAIM_COPY.success);
      }
    });
  }

  ready(function () {
    bindGuideContext();
    document.addEventListener("lv-guia-selector-painted", function () {
      setupCheckout();
      setupFreeUnlock();
    });
    setupCatalogHash();
    setupTriage();
    setupDrawer();
    setupSpy();
    setupQuiz();
    setupSecuencia();
    setupComplete();
    renderProgress();
    setupGuideMetrics();
    setupGuideAccess();
  });
})();
