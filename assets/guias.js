(function () {
  "use strict";

  var GUIDE_API = "/api/guias";
  var PRODUCT_SLUG = "habla-18-48-meses";
  var GUIDE_PATH = "/guias/habla-18-48-meses/";
  var PROGRESS_KEY = "lv_guia_habla_progreso";
  var RETO_KEY = "lv_guia_habla_reto_3dias";
  var QUIZ_KEY = "lv_guia_habla_quiz_modulo1";
  var TRACKER_KEY = "lv_guia_habla_6w_v1";
  var MODULE_COUNT = 6;
  var PAID_MODULES = ["modulo-2", "modulo-3", "modulo-4", "modulo-5", "modulo-6", "imprimibles"];
  var OPEN_ARROW_SVG = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="square"/></svg>';
  var guideEntitled = false;
  var lastSelectorResultId = "";
  var repaintSelectorResult = null;

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  var SELECTOR_RESULTS = {
    "bebe-habla": {
      kind: "available",
      title: "Habla y lenguaje de 18 a 48 meses",
      text: "El Módulo 1 está abierto. En 8 minutos tenéis el ciclo de esperar, mirar lo mismo y devolver una palabra más.",
      primaryHref: "/guias/habla-18-48-meses/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      glossaryHref: "/glosario/mi-hijo-no-habla-con-2-anos/",
      glossaryLabel: "Si dice pocas palabras o no habla con 2 años",
      unlock: true
    },
    "bebe-entiende": {
      kind: "available",
      title: "Habla y lenguaje de 18 a 48 meses",
      text: "Si habla poco, tarde o no se le entiende, esta guía os deja rutinas cortas para casa. El Módulo 1 está abierto.",
      primaryHref: "/guias/habla-18-48-meses/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      glossaryHref: "/glosario/habla-muy-rapido-y-no-se-le-entiende/",
      glossaryLabel: "Si habla muy rápido y no se le entiende",
      unlock: true
    },
    "bebe-consulta": {
      kind: "contact",
      title: "Lo vemos en consulta",
      text: "Una guía ayuda, y no sustituye una valoración. Si preferís que mire el caso con calma, escribidme o llamadme. Os escucho y os digo lo que observo.",
      pageHref: "/contacto/",
      pageLabel: "Escribirme desde contacto",
      glossaryHref: "/guias/habla-18-48-meses/",
      glossaryLabel: "Si luego queréis la guía de 18 a 48 meses"
    },
    "bebe-tartamudez": {
      kind: "soon",
      title: "Tartamudez",
      text: "Esta guía todavía está en preparación. Mientras tanto, os dejo cómo trabajo la tartamudez, también cuando empieza en un peque.",
      pageHref: "/tartamudez-2/",
      pageLabel: "Leer sobre tartamudez"
    },
    "bebe-masticacion": {
      kind: "soon",
      title: "Masticación, deglución y respiración oral",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de deglución y lo que se nota al comer.",
      pageHref: "/deglucion/",
      pageLabel: "Leer sobre deglución",
      glossaryHref: "/glosario/mi-hijo-no-mastica-la-comida/",
      glossaryLabel: "Si no mastica la comida"
    },
    "bebe-lectura": {
      kind: "soon",
      title: "Atención, comprensión y lectura temprana",
      text: "Todavía no hay una guía abierta para esto. Mientras tanto, os dejo la página de logopedia infantil y, si no entiende cuando le habláis, esa entrada del glosario.",
      pageHref: "/logopeda-infantil-valencia/",
      pageLabel: "Leer sobre logopedia infantil",
      glossaryHref: "/glosario/mi-hijo-no-entiende-cuando-le-hablo/",
      glossaryLabel: "Si no entiende cuando le habláis"
    },
    "bebe-otro": {
      kind: "contact",
      title: "Cuéntamelo con tus palabras",
      text: "Si no encaja del todo en estas opciones, escribidme. Puedo ayudarte a ordenar lo que veis en casa.",
      pageHref: "/contacto/",
      pageLabel: "Escribirme desde contacto"
    },
    "nino-pronunciacion": {
      kind: "soon",
      title: "Rotacismo y sonidos difíciles",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de habla y pronunciación.",
      pageHref: "/dislalia/",
      pageLabel: "Leer sobre habla y pronunciación"
    },
    "nino-lenguaje": {
      kind: "soon",
      title: "Lenguaje, vocabulario y comprensión",
      text: "Todavía no hay una guía abierta de lenguaje escolar. Mientras tanto, os dejo la página de logopedia infantil.",
      pageHref: "/logopeda-infantil-valencia/",
      pageLabel: "Leer sobre logopedia infantil",
      glossaryHref: "/glosario/mi-hijo-no-entiende-cuando-le-hablo/",
      glossaryLabel: "Si no entiende cuando le habláis"
    },
    "nino-tartamudez": {
      kind: "soon",
      title: "Tartamudez",
      text: "Esta guía todavía está en preparación. Mientras tanto, os dejo cómo trabajo la tartamudez en niños y adolescentes.",
      pageHref: "/tartamudez-2/",
      pageLabel: "Leer sobre tartamudez"
    },
    "nino-lectura": {
      kind: "soon",
      title: "Dislexia y lectoescritura",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de dislexia y lectoescritura.",
      pageHref: "/que-es-la-dislexia/",
      pageLabel: "Leer sobre dislexia",
      glossaryHref: "/glosario/lee-pero-no-entiende-lo-que-lee/",
      glossaryLabel: "Si lee pero no entiende lo que lee"
    },
    "nino-deglucion": {
      kind: "soon",
      title: "Deglución atípica y respiración oral",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de deglución atípica.",
      pageHref: "/deglucion/",
      pageLabel: "Leer sobre deglución"
    },
    "nino-voz": {
      kind: "soon",
      title: "Voz y ronquera frecuente",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de logopedia de la voz.",
      pageHref: "/logopeda-voz/",
      pageLabel: "Leer sobre voz",
      glossaryHref: "/glosario/mi-hijo-tiene-la-voz-ronca/",
      glossaryLabel: "Si tiene la voz ronca"
    },
    "nino-otro": {
      kind: "contact",
      title: "Cuéntamelo con tus palabras",
      text: "Si no encaja del todo en estas opciones, escribidme. Puedo ayudarte a ver por dónde empezar.",
      pageHref: "/contacto/",
      pageLabel: "Escribirme desde contacto"
    },
    "adulto-tartamudez": {
      kind: "soon",
      title: "Tartamudez en adultos",
      text: "Esta guía todavía está en preparación. Mientras tanto, te dejo cómo trabajo la tartamudez de adulto: fluidez, tensión y las situaciones que ahora evitas.",
      pageHref: "/tartamudez-2/",
      pageLabel: "Leer sobre tartamudez"
    },
    "adulto-lenguaje": {
      kind: "contact",
      title: "Lenguaje, expresión y encontrar palabras",
      text: "Si te cuesta expresarte o encontrar las palabras, lo vemos en consulta o por videollamada. Si viene después de un ictus o una lesión, dímelo al escribirme.",
      pageHref: "/contacto/",
      pageLabel: "Escribirme desde contacto",
      glossaryHref: "/glosario/",
      glossaryLabel: "Ver la guía de síntomas"
    },
    "adulto-voz": {
      kind: "soon",
      title: "Voz y fatiga vocal",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de logopedia de la voz.",
      pageHref: "/logopeda-voz/",
      pageLabel: "Leer sobre voz",
      glossaryHref: "/glosario/me-quedo-afonico-a-menudo/",
      glossaryLabel: "Si te quedas afónico a menudo"
    },
    "adulto-pronunciacion": {
      kind: "soon",
      title: "Pronunciación y dicción",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de habla y pronunciación, también si eres adulto y no te sale la r u otro sonido.",
      pageHref: "/dislalia/",
      pageLabel: "Leer sobre habla y pronunciación",
      glossaryHref: "/pronunciar-la-r-de-adultos/",
      glossaryLabel: "Si quieres pronunciar la r de adulto"
    },
    "adulto-deglucion": {
      kind: "soon",
      title: "Deglución atípica o dificultad al tragar",
      text: "Esta guía todavía está en preparación. La deglución atípica y la disfagia no son lo mismo: te dejo la página de deglución y, si toses al beber, esa entrada del glosario.",
      pageHref: "/deglucion/",
      pageLabel: "Leer sobre deglución",
      glossaryHref: "/glosario/persona-mayor-se-atraganta/",
      glossaryLabel: "Si hay tos o atragantamiento al comer o beber"
    },
    "adulto-neuro": {
      kind: "soon",
      title: "Comunicación tras ictus, lesión o enfermedad neurológica",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de lenguaje y deglución tras un ictus.",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre ictus",
      glossaryHref: "/glosario/arrastra-las-palabras-al-hablar/",
      glossaryLabel: "Si arrastra las palabras al hablar"
    },
    "adulto-otro": {
      kind: "contact",
      title: "Cuéntamelo con tus palabras",
      text: "Si no encaja del todo en estas opciones, escríbeme. Puedo ayudarte.",
      pageHref: "/contacto/",
      pageLabel: "Escribirme desde contacto"
    },
    "familiar-afasia": {
      kind: "soon",
      title: "Afasia o pérdida del lenguaje",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de lenguaje tras un ictus.",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre ictus",
      glossaryHref: "/logopeda-afasia/",
      glossaryLabel: "Leer sobre afasia"
    },
    "familiar-disartria": {
      kind: "soon",
      title: "Habla poco clara o lenta",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de daño cerebral e ictus.",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre ictus",
      glossaryHref: "/glosario/arrastra-las-palabras-al-hablar/",
      glossaryLabel: "Si arrastra las palabras al hablar"
    },
    "familiar-disfagia": {
      kind: "soon",
      title: "Dificultad para tragar",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de ictus y la entrada de atragantamiento.",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre ictus y disfagia",
      glossaryHref: "/glosario/persona-mayor-se-atraganta/",
      glossaryLabel: "Si una persona mayor se atraganta"
    },
    "familiar-memoria": {
      kind: "soon",
      title: "Memoria, atención y comunicación diaria",
      text: "Esta guía todavía está en preparación. Mientras tanto, está la página de lenguaje y comunicación tras un ictus o daño cerebral.",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre daño cerebral e ictus"
    },
    "familiar-otro": {
      kind: "contact",
      title: "Cuéntamelo con tus palabras",
      text: "Si no encaja del todo en estas opciones, escribidme. Puedo ayudaros a ver el siguiente paso.",
      pageHref: "/contacto/",
      pageLabel: "Escribirme desde contacto"
    }
  };

  function setupGuideSelector() {
    var root = document.querySelector("[data-guia-selector]");
    if (!root) return;
    var step1 = root.querySelector("[data-guia-step='1']");
    var step2 = root.querySelector("[data-guia-step='2']");
    var stepAsk = root.querySelector("[data-guia-step='ask']");
    var step3 = root.querySelector("[data-guia-step='3']");
    var back = root.querySelector("[data-guia-selector-back]");
    var groups = root.querySelectorAll("[data-guia-symptoms]");
    var resultHost = root.querySelector("[data-guia-selector-result]");
    var audience = "";
    var pendingAskId = "";
    var currentStep = 1;

    function showStep(step) {
      currentStep = step;
      if (step1) step1.hidden = step !== 1;
      if (step2) step2.hidden = step !== 2;
      if (stepAsk) stepAsk.hidden = step !== "ask";
      if (step3) step3.hidden = step !== 3;
      if (back) back.hidden = step === 1;
    }

    function paintResult(id) {
      var data = SELECTOR_RESULTS[id];
      if (!data || !resultHost) return;
      lastSelectorResultId = id;
      var html = '<article class="guia-selector-card">';
      html += "<h2>" + data.title + "</h2>";
      html += "<p>" + (guideEntitled && data.kind === "available"
        ? "Ya tenéis la guía completa. Los seis módulos y las fichas A4 están abiertos."
        : data.text) + "</p>";
      if (data.glossaryHref && data.glossaryLabel) {
        html += '<p class="guia-selector-more"><a href="' + data.glossaryHref + '">' + data.glossaryLabel + "</a></p>";
      }
      html += '<div class="guia-selector-actions">';
      if (data.kind === "available") {
        if (guideEntitled) {
          html += '<a class="guia-button" href="' + unlockedCtaHref() + '">' + unlockedCtaLabel() + "</a>";
        } else {
          html += '<a class="guia-button" href="' + data.primaryHref + '">' + data.primaryLabel + "</a>";
          html += '<button type="button" class="guia-button guia-button-secondary" data-guia-checkout>Desbloquear guía completa · 29 €</button>';
        }
        html += '<a class="guia-text-link" href="/contacto/">Si lo preferís, escribidme y lo vemos</a>';
      } else {
        html += '<a class="guia-button" href="' + data.pageHref + '">' + data.pageLabel + "</a>";
        html += '<a class="guia-text-link" href="https://wa.me/34670713243?text=Hola%20Laura%2C%20quiero%20hablar%20sin%20compromiso.">Hablar conmigo sin compromiso</a>';
        if (data.kind === "soon") {
          html += '<a class="guia-text-link" href="/contacto/">O déjame tus datos</a>';
        }
      }
      html += "</div>";
      html += '<p class="guia-paywall-status" data-guia-paywall-status hidden role="status" aria-live="polite"></p>';
      html += "</article>";
      resultHost.innerHTML = html;
      setupCheckout();
    }

    root.querySelectorAll("[data-guia-audience]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        audience = btn.getAttribute("data-guia-audience") || "";
        root.querySelectorAll("[data-guia-audience]").forEach(function (other) {
          other.setAttribute("aria-pressed", other === btn ? "true" : "false");
        });
        groups.forEach(function (group) {
          group.hidden = group.getAttribute("data-guia-symptoms") !== audience;
        });
        showStep(2);
        if (step2) step2.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    root.querySelectorAll("[data-guia-symptom]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        root.querySelectorAll("[data-guia-symptom]").forEach(function (other) {
          other.setAttribute("aria-pressed", other === btn ? "true" : "false");
        });
        var symptomId = btn.getAttribute("data-guia-symptom") || "";
        if (btn.getAttribute("data-guia-ask") === "habla") {
          pendingAskId = symptomId;
          showStep("ask");
          if (stepAsk) stepAsk.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return;
        }
        pendingAskId = "";
        paintResult(symptomId);
        showStep(3);
        if (step3) step3.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    root.querySelectorAll("[data-guia-ask-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        root.querySelectorAll("[data-guia-ask-choice]").forEach(function (other) {
          other.setAttribute("aria-pressed", other === btn ? "true" : "false");
        });
        var choice = btn.getAttribute("data-guia-ask-choice");
        paintResult(choice === "consulta" ? "bebe-consulta" : (pendingAskId || "bebe-habla"));
        showStep(3);
        if (step3) step3.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    repaintSelectorResult = function () {
      if (lastSelectorResultId) paintResult(lastSelectorResultId);
    };

    if (back) {
      back.addEventListener("click", function () {
        if (currentStep === 3) {
          showStep(pendingAskId ? "ask" : 2);
          return;
        }
        if (currentStep === "ask") {
          pendingAskId = "";
          showStep(2);
          return;
        }
        audience = "";
        pendingAskId = "";
        showStep(1);
      });
    }

    showStep(1);
  }

  function setupTriage() {
    setupGuideSelector();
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

  function setupPrint(root) {
    var scope = root || document;
    scope.querySelectorAll("[data-lv-print], [data-guia-print], button.lv-print, .guia-print-btn").forEach(function (btn) {
      if (btn.getAttribute("data-lv-print-bound") === "true") return;
      btn.setAttribute("data-lv-print-bound", "true");
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        window.print();
      });
    });
  }

  function initUnlockedWidgets(root) {
    setupQuiz(root);
    setupTracker(root);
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
    var reto = readStore(RETO_KEY);
    var quiz = readStore(QUIZ_KEY);
    var tracker = readStore(TRACKER_KEY);
    function anyTrue(store) {
      return Object.keys(store || {}).some(function (key) { return Boolean(store[key]); });
    }
    return anyTrue(reto) || anyTrue(quiz) || anyTrue(tracker);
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
        if (text === "Incluido en la guía") tag.textContent = "Desbloqueado";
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
    document.querySelectorAll("[data-lv-imprimibles-link], a[href='/guias/habla-18-48-meses/imprimibles/']").forEach(function (link) {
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
      if (link.getAttribute("href") && link.getAttribute("href").indexOf("/guias/habla-18-48-meses/") !== 0) return;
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
    if (section.querySelector('a.guia-module-card[href="/guias/habla-18-48-meses/imprimibles/"]')) return;
    var group = document.createElement("div");
    group.className = "guia-group";
    group.textContent = "Imprimibles";
    var wrap = document.createElement("div");
    wrap.className = "guia-modules";
    wrap.innerHTML = '<a class="guia-module-card" data-unlocked="true" href="/guias/habla-18-48-meses/imprimibles/"><div class="guia-module-top"><div><p class="guia-mod-eyebrow">Extra</p><h3>Fichas A4 imprimibles</h3></div><span class="guia-icon-btn" aria-hidden="true">' + OPEN_ARROW_SVG + '</span></div><div class="guia-module-meta"><span class="guia-tag">4 fichas A4</span><span class="guia-tag">Desbloqueado</span></div></a>';
    section.appendChild(group);
    section.appendChild(wrap);
  }

  function hidePurchasePrompts() {
    document.querySelectorAll(".guia-offer, a[href='#desbloquear']").forEach(function (el) {
      el.hidden = true;
    });
    document.querySelectorAll("[data-guia-checkout]").forEach(function (btn) {
      btn.hidden = true;
    });
    magicForms().forEach(function (form) {
      form.hidden = true;
    });
  }

  function applyEntitledUi(data) {
    guideEntitled = true;
    renderAccessBar(emailOf(data));
    unlockSidebar();
    hidePurchasePrompts();
    rewriteUnlockedCtas();
    if (repaintSelectorResult) repaintSelectorResult();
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

  function showPurchaseBanners() {
    var params = new URLSearchParams(window.location.search);
    var compra = params.get("compra");
    if (!compra) return;
    var host = document.querySelector("[data-lv-compra-banner]") || document.getElementById("main-content") || document.body;
    var banner = document.createElement("div");
    banner.setAttribute("role", "status");
    if (compra === "ok") {
      banner.className = "guia-compra-banner is-ok";
      banner.innerHTML = "<p><strong>El acceso ya está activado.</strong> Abrid el enlace mágico que os ha llegado al correo, o pedid uno nuevo más abajo. Si no lo veis, mirad también en spam.</p>";
    } else if (compra === "cancelada") {
      banner.className = "guia-compra-banner is-cancel";
      banner.innerHTML = "<p>El pago se ha cancelado. Podéis volver a desbloquear la guía cuando queráis, sin prisa.</p>";
    } else {
      return;
    }
    if (host.hasAttribute && host.hasAttribute("data-lv-compra-banner")) {
      host.hidden = false;
      host.className = banner.className;
      host.innerHTML = banner.innerHTML;
      return;
    }
    var wrap = document.createElement("div");
    wrap.className = "guia-wrap";
    wrap.appendChild(banner);
    if (host.firstChild) host.insertBefore(wrap, host.firstChild);
    else host.appendChild(wrap);
  }

  function checkoutButtons() {
    return document.querySelectorAll("[data-guia-checkout], [data-lv-checkout]");
  }

  function magicForms() {
    return document.querySelectorAll("[data-guia-magic], [data-lv-magic]");
  }

  function statusFor(el) {
    var zone = el.closest("[data-guia-locked], [data-lv-paywall], .guia-wall, .guia-offer, form, section") || document;
    return zone.querySelector("[data-guia-paywall-status], [data-lv-paywall-status]") ||
      document.querySelector("[data-guia-paywall-status], [data-lv-paywall-status]");
  }

  function setupCheckout() {
    checkoutButtons().forEach(function (btn) {
      if (btn.getAttribute("data-lv-checkout-bound") === "true") return;
      btn.setAttribute("data-lv-checkout-bound", "true");
      btn.addEventListener("click", function () {
        var status = statusFor(btn);
        btn.disabled = true;
        setStatus(status, "Preparando el pago…");
        jsonFetch(GUIDE_API + "/checkout", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_slug: PRODUCT_SLUG })
        })
          .then(function (result) {
            var data = result.data || {};
            if (result.response.ok && data.url) {
              window.location.href = data.url;
              return;
            }
            btn.disabled = false;
            if (result.response.status === 503) {
              setStatus(status, data.message || "El pago con tarjeta se está terminando de activar. Si tienes acceso de prueba, entra con tu correo.");
              return;
            }
            setStatus(status, data.message || "No he podido abrir el pago ahora. Prueba de nuevo en un momento o escríbeme al 670 713 243.");
          })
          .catch(function () {
            btn.disabled = false;
            setStatus(status, "No he podido abrir el pago ahora. Prueba de nuevo en un momento o escríbeme al 670 713 243.");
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

  function showLockedState() {
    var zone = lockedZone();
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
    if (zone) {
      zone.setAttribute("data-unlocked", "true");
      var loading = zone.querySelector("[data-guia-loading]");
      var wall = zone.querySelector("[data-guia-wall], .guia-wall");
      var fade = zone.querySelector(".guia-fade-wrap");
      if (loading) loading.hidden = true;
      if (wall) wall.hidden = true;
      if (fade) fade.hidden = true;
    }
    markModuleUnlocked(moduleId);
    initUnlockedWidgets(target);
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

  function setupGuideAccess() {
    if (!onGuiasPath()) return Promise.resolve();
    setupCheckout();
    setupMagicLink();
    if (onGuidePath()) showPurchaseBanners();

    return jsonFetch(GUIDE_API + "/me", { credentials: "include" })
      .then(function (result) {
        var data = result.data || {};
        if (!isEntitled(data)) {
          if (onGuidePath()) showLockedState();
          return;
        }
        applyEntitledUi(data);
        if (!onGuidePath()) return;
        var moduleId = protectedModule();
        if (moduleId) return fetchProtectedContent(moduleId);
      })
      .catch(function () {
        if (onGuidePath()) showLockedState();
      });
  }

  ready(function () {
    setupTriage();
    setupDrawer();
    setupSpy();
    setupChallenge();
    setupQuiz();
    setupComplete();
    renderProgress();
    setupGuideAccess();
  });
})();
