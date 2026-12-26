/* Shared guided selector for /, /guias/ and /contacto/. */
(function (root) {
  "use strict";

  var guideEntitled = false;
  var lastSelectorResultId = "";
  var lastSelectorMetricId = "";

  function selectorMetricSlug(id, data) {
    if (data && data.checkoutSlug) return data.checkoutSlug;
    var href = String((data && (data.guideHref || data.primaryHref)) || "");
    var match = href.match(/\/guias\/([^/#]+)/);
    if (match && match[1] && match[1] !== "") return match[1];
    if (href.indexOf("guia-voz") !== -1 || String(id || "").indexOf("voz") !== -1) return "voz";
    if (String(id || "").indexOf("lenguaje") !== -1) return "lenguaje";
    return "catalogo";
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
  var repaintSelectorResult = null;
  var selectorContext = { audience: "", symptom: "", ask: "" };
  var AUDIENCE_LABEL = {
    bebe: "Bebé o peque",
    nino: "Niño, niña o adolescente",
    adulto: "Adulto",
    familiar: "Familiar"
  };

  function ready(fn) {
    if (root.document.readyState === "loading") {
      root.document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function readStore(key) {
    try {
      var raw = root.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function completedCount(progress) {
    var count = 0;
    for (var i = 1; i <= 6; i += 1) {
      if (progress[String(i)]) count += 1;
    }
    return count;
  }

  function hasLocalGuideProgress() {
    if (completedCount(readStore("lv_guia_habla_progreso")) > 0) return true;
    function anyTrue(store) {
      return Object.keys(store || {}).some(function (key) { return Boolean(store[key]); });
    }
    return anyTrue(readStore("lv_guia_habla_reto_3dias")) ||
      anyTrue(readStore("lv_guia_habla_quiz_modulo1")) ||
      anyTrue(readStore("lv_guia_habla_6w_v1"));
  }

  function unlockedCtaHref() {
    var progress = readStore("lv_guia_habla_progreso");
    for (var i = 1; i <= 6; i += 1) {
      if (!progress[String(i)]) return "/guias/habla-18-48-meses/modulo-" + i + "/";
    }
    return "/guias/habla-18-48-meses/imprimibles/";
  }

  function unlockedCtaLabel() {
    return hasLocalGuideProgress() ? "Continuar la guía" : "Empezar la guía (Módulo 1)";
  }

  function contactHref() {
    var params = [];
    if (selectorContext.audience) params.push("para=" + encodeURIComponent(selectorContext.audience));
    if (selectorContext.symptom) params.push("motivo=" + encodeURIComponent(selectorContext.symptom));
    if (selectorContext.ask) params.push("elige=" + encodeURIComponent(selectorContext.ask));
    return "/contacto/" + (params.length ? "?" + params.join("&") : "");
  }

  function whatsappHref(title) {
    var text = "Hola Laura, busco ayuda";
    if (title) text += " por " + title;
    text += ".";
    return "https://wa.me/34670713243?text=" + encodeURIComponent(text);
  }

  var SELECTOR_RESULTS = {
    "bebe-habla": {
      kind: "available",
      title: "Habla y lenguaje de 18 a 48 meses",
      text: "Si dice pocas palabras o todavía no junta frases, os recomiendo empezar por esta guía. En el Módulo 1 veréis cómo esperar, mirar lo mismo y devolverle una palabra más.",
      primaryHref: "/guias/habla-18-48-meses/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/habla-18-48-meses/",
      guideLabel: "Ver la guía de 18 a 48 meses",
      pageHref: "/logopeda-infantil-valencia/",
      pageLabel: "Leer sobre logopedia infantil",
      glossaryHref: "/glosario/mi-hijo-no-habla-con-2-anos/",
      glossaryLabel: "Si dice pocas palabras o no habla con 2 años",
      unlock: true,
      ctaHref: "/guias/habla-18-48-meses/",
      ctaLabel: "Ir a la guía"
    },
    "bebe-entiende": {
      kind: "available",
      title: "Habla y lenguaje de 18 a 48 meses",
      text: "Si habla poco, tarde o cuesta entenderle, esta guía os deja rutinas cortas para casa. Empezad por el primer módulo e id a vuestro ritmo.",
      primaryHref: "/guias/habla-18-48-meses/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/habla-18-48-meses/",
      guideLabel: "Ver la guía de 18 a 48 meses",
      pageHref: "/logopeda-infantil-valencia/",
      pageLabel: "Leer sobre logopedia infantil",
      glossaryHref: "/glosario/habla-muy-rapido-y-no-se-le-entiende/",
      glossaryLabel: "Si habla muy rápido y no se le entiende",
      unlock: true,
      ctaHref: "/guias/habla-18-48-meses/",
      ctaLabel: "Ir a la guía"
    },
    "bebe-consulta": {
      kind: "contact",
      title: "Lo vemos en consulta",
      text: "Una guía ayuda, pero no sustituye una valoración. Si preferís que mire el caso con calma, escribidme y lo vemos en consulta o por videollamada.",
      guideHref: "/guias/habla-18-48-meses/",
      guideLabel: "Si luego queréis la guía de 18 a 48 meses",
      pageHref: "/contacto/",
      pageLabel: "Escribirme desde contacto",
      glossaryHref: "/glosario/mi-hijo-no-habla-con-2-anos/",
      glossaryLabel: "Si dice pocas palabras o no habla con 2 años",
      ctaHref: "/contacto/",
      ctaLabel: "Escribirme"
    },
    "bebe-tartamudez": {
      kind: "available",
      title: "Tartamudez",
      text: "Si se atasca, repite sílabas o se bloquea, os recomiendo la guía de tartamudez. Ahí veréis qué observar y cómo bajar la presión sin terminar sus frases.",
      primaryHref: "/guias/tartamudez/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/tartamudez/",
      guideLabel: "Ver la guía de tartamudez",
      checkoutSlug: "tartamudez",
      pageHref: "/tartamudez-2/",
      pageLabel: "Leer sobre tartamudez",
      glossaryHref: "/glosario/",
      glossaryLabel: "Ver el glosario de síntomas",
      unlock: true,
      ctaHref: "/guias/tartamudez/",
      ctaLabel: "Ir a la guía"
    },
    "bebe-masticacion": {
      kind: "available",
      title: "Masticación, deglución y respiración oral",
      text: "Si no mastica, empuja la comida o respira por la boca, os recomiendo la guía de deglución atípica. Primero miramos si la nariz está libre y qué se ve al tragar.",
      primaryHref: "/guias/deglucion-atipica-respiracion-oral/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/deglucion-atipica-respiracion-oral/",
      guideLabel: "Ver la guía de deglución",
      checkoutSlug: "deglucion-atipica-respiracion-oral",
      pageHref: "/deglucion/",
      pageLabel: "Leer sobre deglución",
      glossaryHref: "/glosario/mi-hijo-no-mastica-la-comida/",
      glossaryLabel: "Si no mastica la comida",
      unlock: true,
      ctaHref: "/guias/deglucion-atipica-respiracion-oral/",
      ctaLabel: "Ir a la guía"
    },
    "bebe-lectura": {
      kind: "soon",
      title: "Atención, comprensión y lectura temprana",
      text: "Todavía no tengo una guía de lectura temprana. Si le cuesta entenderos cuando le habláis, la de lenguaje infantil y TDL os orienta mejor desde ya.",
      guideHref: "/guias/#catalogo",
      guideLabel: "Ver el catálogo de guías",
      pageHref: "/logopeda-infantil-valencia/",
      pageLabel: "Leer sobre logopedia infantil",
      glossaryHref: "/glosario/mi-hijo-no-entiende-cuando-le-hablo/",
      glossaryLabel: "Si no entiende cuando le habláis",
      ctaHref: "/guias/lenguaje-infantil-comprension-tdl/",
      ctaLabel: "Ir a la guía"
    },
    "bebe-otro": {
      kind: "contact",
      title: "Cuéntamelo con tus palabras",
      text: "Si no encaja del todo, en el catálogo están las ocho guías. Elegid la que más se parezca a lo que veis en casa y empezad por ahí.",
      guideHref: "/guias/#catalogo",
      guideLabel: "Ver el catálogo de guías",
      pageHref: "/glosario/",
      pageLabel: "Abrir el glosario de síntomas",
      glossaryHref: "/logopeda-infantil-valencia/",
      glossaryLabel: "Leer sobre logopedia infantil",
      ctaHref: "/guias/#catalogo",
      ctaLabel: "Ver las 8 guías"
    },
    "nino-pronunciacion": {
      kind: "available",
      title: "Rotacismo y sonidos difíciles",
      text: "Si no sale la /r/, cambia sonidos o cuesta entenderle, os recomiendo la guía de rotacismo. Ahí veréis qué sonidos toca decir a cada edad y por qué no sirven los ejercicios de soplar velas.",
      primaryHref: "/guias/rotacismo-sonidos-dificiles/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/rotacismo-sonidos-dificiles/",
      guideLabel: "Ver la guía de sonidos difíciles",
      checkoutSlug: "rotacismo-sonidos-dificiles",
      pageHref: "/dislalia/",
      pageLabel: "Leer sobre habla y pronunciación",
      glossaryHref: "/glosario/apraxia-del-habla-infantil/",
      glossaryLabel: "Si sabe lo que quiere decir y no le sale",
      unlock: true,
      ctaHref: "/guias/rotacismo-sonidos-dificiles/",
      ctaLabel: "Ir a la guía"
    },
    "nino-lenguaje": {
      kind: "available",
      title: "Lenguaje infantil, comprensión y TDL",
      text: "Si le cuesta seguir órdenes, armar frases o contar su día, os recomiendo la guía de lenguaje infantil y TDL. Empieza explicando la diferencia entre habla y lenguaje.",
      primaryHref: "/guias/lenguaje-infantil-comprension-tdl/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/lenguaje-infantil-comprension-tdl/",
      guideLabel: "Ver la guía de lenguaje infantil y TDL",
      checkoutSlug: "lenguaje-infantil-comprension-tdl",
      pageHref: "/logopeda-infantil-valencia/",
      pageLabel: "Leer sobre logopedia infantil",
      glossaryHref: "/glosario/mi-hijo-no-entiende-cuando-le-hablo/",
      glossaryLabel: "Si no entiende cuando le habláis",
      unlock: true,
      ctaHref: "/guias/lenguaje-infantil-comprension-tdl/",
      ctaLabel: "Ir a la guía"
    },
    "nino-tartamudez": {
      kind: "available",
      title: "Tartamudez",
      text: "Si se atasca, repite o evita hablar, os recomiendo la guía de tartamudez. Veréis qué disfluencias son propias de la edad y qué señales piden orientación temprana.",
      primaryHref: "/guias/tartamudez/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/tartamudez/",
      guideLabel: "Ver la guía de tartamudez",
      checkoutSlug: "tartamudez",
      pageHref: "/tartamudez-2/",
      pageLabel: "Leer sobre tartamudez",
      glossaryHref: "/glosario/",
      glossaryLabel: "Ver el glosario de síntomas",
      unlock: true,
      ctaHref: "/guias/tartamudez/",
      ctaLabel: "Ir a la guía"
    },
    "nino-lectura": {
      kind: "available",
      title: "Dislexia y lectoescritura",
      text: "Si le cuesta leer, escribir o confunde letras, os recomiendo la guía de dislexia. Separa los mitos de las señales reales y os ayuda a leer en casa sin pelear.",
      primaryHref: "/guias/dislexia-lectoescritura/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/dislexia-lectoescritura/",
      guideLabel: "Ver la guía de dislexia",
      checkoutSlug: "dislexia-lectoescritura",
      pageHref: "/que-es-la-dislexia/",
      pageLabel: "Leer sobre dislexia",
      glossaryHref: "/glosario/lee-pero-no-entiende-lo-que-lee/",
      glossaryLabel: "Si lee pero no entiende lo que lee",
      unlock: true,
      ctaHref: "/guias/dislexia-lectoescritura/",
      ctaLabel: "Ir a la guía"
    },
    "nino-deglucion": {
      kind: "available",
      title: "Deglución atípica y respiración oral",
      text: "Si respira por la boca, empuja los dientes o lleva ortodoncia, os recomiendo la guía de deglución atípica. Veréis qué pistas mirar en casa y por qué empezar por la nariz.",
      primaryHref: "/guias/deglucion-atipica-respiracion-oral/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/deglucion-atipica-respiracion-oral/",
      guideLabel: "Ver la guía de deglución",
      checkoutSlug: "deglucion-atipica-respiracion-oral",
      pageHref: "/deglucion/",
      pageLabel: "Leer sobre deglución",
      glossaryHref: "/glosario/mi-hijo-tiene-la-lengua-pegada/",
      glossaryLabel: "Si tiene la lengua pegada",
      unlock: true,
      ctaHref: "/guias/deglucion-atipica-respiracion-oral/",
      ctaLabel: "Ir a la guía"
    },
    "nino-voz": {
      kind: "available",
      title: "Voz, disfonía y fatiga vocal",
      text: "Si habla ronco de forma seguida o se queda sin voz a menudo, os recomiendo la guía de voz. Explica cómo funciona la voz y cuándo conviene que la mire un especialista.",
      primaryHref: "/guias/voz-disfonia-fatiga-vocal/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/voz-disfonia-fatiga-vocal/",
      guideLabel: "Ver la guía de voz",
      checkoutSlug: "voz-disfonia-fatiga-vocal",
      pageHref: "/logopeda-voz/",
      pageLabel: "Leer sobre voz",
      glossaryHref: "/glosario/mi-hijo-tiene-la-voz-ronca/",
      glossaryLabel: "Si tiene la voz ronca",
      unlock: true,
      ctaHref: "/guias/voz-disfonia-fatiga-vocal/",
      ctaLabel: "Ir a la guía"
    },
    "nino-otro": {
      kind: "contact",
      title: "Cuéntamelo con tus palabras",
      text: "Si no encaja del todo, en el catálogo están las ocho guías. Elegid la que más se parezca a lo que veis en casa y empezad por ahí.",
      guideHref: "/guias/#catalogo",
      guideLabel: "Ver el catálogo de guías",
      pageHref: "/glosario/",
      pageLabel: "Abrir el glosario de síntomas",
      glossaryHref: "/logopeda-infantil-valencia/",
      glossaryLabel: "Leer sobre logopedia infantil",
      ctaHref: "/guias/#catalogo",
      ctaLabel: "Ver las 8 guías"
    },
    "adulto-tartamudez": {
      kind: "available",
      title: "Tartamudez en adultos",
      text: "Si te atascas, bloqueas o evitas situaciones, te recomiendo la guía de tartamudez. Verás qué observar y cómo bajar la tensión sin obligarte a hablar despacio.",
      primaryHref: "/guias/tartamudez/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/tartamudez/",
      guideLabel: "Ver la guía de tartamudez",
      checkoutSlug: "tartamudez",
      pageHref: "/tartamudez-2/",
      pageLabel: "Leer sobre tartamudez",
      glossaryHref: "/glosario/",
      glossaryLabel: "Ver el glosario de síntomas",
      unlock: true,
      ctaHref: "/guias/tartamudez/",
      ctaLabel: "Ir a la guía"
    },
    "adulto-lenguaje": {
      kind: "soon",
      title: "Lenguaje, expresión y encontrar palabras",
      text: "Si te cuesta expresarte o encontrar las palabras, puedo orientarte en consulta. Si empezó después de un ictus o una lesión, la guía para familiares es el mejor punto de partida.",
      guideHref: "/guias/#guia-ictus",
      guideLabel: "Ver la guía de ictus en el catálogo",
      pageHref: "/logopeda-afasia/",
      pageLabel: "Leer sobre afasia",
      glossaryHref: "/rehabilitar-afasia-en-adultos/",
      glossaryLabel: "Si hay que rehabilitar la afasia de adulto",
      ctaHref: "/guias/familiares-ictus-afasia-disfagia/",
      ctaLabel: "Ir a la guía"
    },
    "adulto-voz": {
      kind: "available",
      title: "Voz, disfonía y fatiga vocal",
      text: "Si te quedas sin voz, la fuerzas o la usas en el trabajo, te recomiendo la guía de voz. Explica cómo funciona, la regla de las dos semanas y una autoevaluación orientativa.",
      primaryHref: "/guias/voz-disfonia-fatiga-vocal/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/voz-disfonia-fatiga-vocal/",
      guideLabel: "Ver la guía de voz",
      checkoutSlug: "voz-disfonia-fatiga-vocal",
      pageHref: "/logopeda-voz/",
      pageLabel: "Leer sobre voz",
      glossaryHref: "/glosario/me-quedo-afonico-a-menudo/",
      glossaryLabel: "Si te quedas afónico a menudo",
      unlock: true,
      ctaHref: "/guias/voz-disfonia-fatiga-vocal/",
      ctaLabel: "Ir a la guía"
    },
    "adulto-pronunciacion": {
      kind: "available",
      title: "Pronunciación y dicción",
      text: "Si no te sale la erre u otro sonido, te recomiendo la guía de rotacismo. También de adulto se puede aprender un patrón nuevo, con práctica corta y trabajo de oído.",
      primaryHref: "/guias/rotacismo-sonidos-dificiles/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/rotacismo-sonidos-dificiles/",
      guideLabel: "Ver la guía de sonidos difíciles",
      checkoutSlug: "rotacismo-sonidos-dificiles",
      pageHref: "/dislalia/",
      pageLabel: "Leer sobre habla y pronunciación",
      glossaryHref: "/pronunciar-la-r-de-adultos/",
      glossaryLabel: "Si quieres pronunciar la r de adulto",
      unlock: true,
      ctaHref: "/guias/rotacismo-sonidos-dificiles/",
      ctaLabel: "Ir a la guía"
    },
    "adulto-deglucion": {
      kind: "available",
      title: "Deglución atípica o dificultad al tragar",
      text: "La deglución atípica y la dificultad al tragar no son lo mismo. Si empujas los dientes o respiras por la boca, te recomiendo la guía de deglución atípica.",
      primaryHref: "/guias/deglucion-atipica-respiracion-oral/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/deglucion-atipica-respiracion-oral/",
      guideLabel: "Ver la guía de deglución",
      checkoutSlug: "deglucion-atipica-respiracion-oral",
      pageHref: "/deglucion/",
      pageLabel: "Leer sobre deglución",
      glossaryHref: "/glosario/persona-mayor-se-atraganta/",
      glossaryLabel: "Si hay tos o atragantamiento al comer o beber",
      unlock: true,
      ctaHref: "/guias/deglucion-atipica-respiracion-oral/",
      ctaLabel: "Ir a la guía"
    },
    "adulto-neuro": {
      kind: "available",
      title: "Comunicación tras ictus, lesión o enfermedad neurológica",
      text: "Si de pronto cuesta hablar, entender o tragar, os recomiendo la guía para familiares tras un ictus. Explica la afasia, la disartria y la disfagia sin tecnicismos.",
      primaryHref: "/guias/familiares-ictus-afasia-disfagia/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/familiares-ictus-afasia-disfagia/",
      guideLabel: "Ver la guía para familiares",
      checkoutSlug: "familiares-ictus-afasia-disfagia",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre ictus",
      glossaryHref: "/glosario/arrastra-las-palabras-al-hablar/",
      glossaryLabel: "Si arrastra las palabras al hablar",
      unlock: true,
      ctaHref: "/guias/familiares-ictus-afasia-disfagia/",
      ctaLabel: "Ir a la guía"
    },
    "adulto-otro": {
      kind: "contact",
      title: "Cuéntamelo con tus palabras",
      text: "Si no encaja del todo, en el catálogo están las ocho guías. Elige la que más se parezca a lo que te pasa y empieza por ahí.",
      guideHref: "/guias/#catalogo",
      guideLabel: "Ver el catálogo de guías",
      pageHref: "/glosario/",
      pageLabel: "Abrir el glosario de síntomas",
      glossaryHref: "/logopeda-online/",
      glossaryLabel: "Si te encaja trabajar a distancia",
      ctaHref: "/guias/#catalogo",
      ctaLabel: "Ver las 8 guías"
    },
    "familiar-afasia": {
      kind: "available",
      title: "Afasia o pérdida del lenguaje",
      text: "Si de pronto no encuentra las palabras o no entiende lo que le decís, os recomiendo la guía para familiares. La afasia no borra la inteligencia adulta.",
      primaryHref: "/guias/familiares-ictus-afasia-disfagia/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/familiares-ictus-afasia-disfagia/",
      guideLabel: "Ver la guía para familiares",
      checkoutSlug: "familiares-ictus-afasia-disfagia",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre ictus",
      glossaryHref: "/logopeda-afasia/",
      glossaryLabel: "Leer sobre afasia",
      unlock: true,
      ctaHref: "/guias/familiares-ictus-afasia-disfagia/",
      ctaLabel: "Ir a la guía"
    },
    "familiar-disartria": {
      kind: "available",
      title: "Habla poco clara o lenta",
      text: "Si el habla se ha vuelto pastosa, lenta o poco clara, os recomiendo la guía para familiares. Ahí veréis por qué la disartria no es lo mismo que la afasia.",
      primaryHref: "/guias/familiares-ictus-afasia-disfagia/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/familiares-ictus-afasia-disfagia/",
      guideLabel: "Ver la guía para familiares",
      checkoutSlug: "familiares-ictus-afasia-disfagia",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre ictus",
      glossaryHref: "/glosario/arrastra-las-palabras-al-hablar/",
      glossaryLabel: "Si arrastra las palabras al hablar",
      unlock: true,
      ctaHref: "/guias/familiares-ictus-afasia-disfagia/",
      ctaLabel: "Ir a la guía"
    },
    "familiar-disfagia": {
      kind: "available",
      title: "Dificultad para tragar",
      text: "Si tose al beber o le cuesta tragar, os recomiendo la guía para familiares. La disfagia es prioritaria por el riesgo al comer y beber, y conviene saber qué vigilar.",
      primaryHref: "/guias/familiares-ictus-afasia-disfagia/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/familiares-ictus-afasia-disfagia/",
      guideLabel: "Ver la guía para familiares",
      checkoutSlug: "familiares-ictus-afasia-disfagia",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre ictus y disfagia",
      glossaryHref: "/glosario/persona-mayor-se-atraganta/",
      glossaryLabel: "Si una persona mayor se atraganta",
      unlock: true,
      ctaHref: "/guias/familiares-ictus-afasia-disfagia/",
      ctaLabel: "Ir a la guía"
    },
    "familiar-memoria": {
      kind: "available",
      title: "Memoria, atención y comunicación diaria",
      text: "Si cuesta seguir una conversación, recordar o atender en el día a día, os recomiendo la guía para familiares. Veréis cómo bajar el ruido y dejar tiempo extra.",
      primaryHref: "/guias/familiares-ictus-afasia-disfagia/modulo-1/",
      primaryLabel: "Empezar Módulo 1 gratis",
      guideHref: "/guias/familiares-ictus-afasia-disfagia/",
      guideLabel: "Ver la guía para familiares",
      checkoutSlug: "familiares-ictus-afasia-disfagia",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre daño cerebral e ictus",
      glossaryHref: "/glosario/",
      glossaryLabel: "Ver el glosario de síntomas",
      unlock: true,
      ctaHref: "/guias/familiares-ictus-afasia-disfagia/",
      ctaLabel: "Ir a la guía"
    },
    "familiar-otro": {
      kind: "contact",
      title: "Cuéntamelo con tus palabras",
      text: "Si no encaja del todo, os recomiendo empezar por la guía para familiares tras un ictus. Reúne pautas para la comunicación, las comidas y el día a día en casa.",
      guideHref: "/guias/#guia-ictus",
      guideLabel: "Ver la guía de ictus en el catálogo",
      pageHref: "/dano-cerebral-ictus/",
      pageLabel: "Leer sobre daño cerebral e ictus",
      glossaryHref: "/glosario/",
      glossaryLabel: "Ver el glosario de síntomas",
      ctaHref: "/guias/familiares-ictus-afasia-disfagia/",
      ctaLabel: "Ir a la guía"
    }
  };

  function setupGuideSelector() {
    var root = document.querySelector("[data-guia-selector]");
    if (!root) return;
    var step1 = root.querySelector("[data-guia-step='1']");
    var step2 = root.querySelector("[data-guia-step='2']");
    var stepAsk = root.querySelector("[data-guia-step='ask']");
    var step3 = root.querySelector("[data-guia-step='3']");
    var progress = root.querySelector("[data-guia-selector-progress]");
    var chipsHost = root.querySelector("[data-guia-selector-chips]");
    var restart = root.querySelector("[data-guia-selector-restart]");
    var groups = root.querySelectorAll("[data-guia-symptoms]");
    var resultHost = root.querySelector("[data-guia-selector-result]");
    var audience = "";
    var audienceLabel = "";
    var symptomId = "";
    var symptomLabel = "";
    var pendingAskId = "";
    var askChoice = "";
    var askLabel = "";
    var currentStep = 1;

    function shortAudienceLabel(btn) {
      var id = btn.getAttribute("data-guia-audience") || "";
      if (id === "bebe") return "Bebé o peque";
      if (id === "nino") return "Niño, niña o adolescente";
      if (id === "adulto") return "Adulto";
      if (id === "familiar") return "Familiar";
      return String(btn.textContent || "").trim();
    }

    function clearPressed(selector) {
      root.querySelectorAll(selector).forEach(function (btn) {
        btn.setAttribute("aria-pressed", "false");
      });
    }

    function paintProgress() {
      if (!progress || !chipsHost) return;
      chipsHost.innerHTML = "";
      var chips = [];
      if (audienceLabel && currentStep !== 1) {
        chips.push({ step: "1", kicker: "Paso 1", label: audienceLabel });
      }
      if (symptomLabel && currentStep !== 1 && currentStep !== 2) {
        chips.push({ step: "2", kicker: "Paso 2", label: symptomLabel });
      }
      if (askLabel && currentStep === 3) {
        chips.push({ step: "ask", kicker: "Paso 3", label: askLabel });
      }
      chips.forEach(function (chip) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "guia-selector-chip";
        btn.setAttribute("data-guia-edit-step", chip.step);
        btn.setAttribute("aria-label", "Cambiar " + chip.kicker.toLowerCase() + ": " + chip.label);
        btn.innerHTML = '<span class="guia-selector-chip-kicker">' + chip.kicker +
          '</span><span class="guia-selector-chip-value"></span><span class="guia-selector-chip-action">Cambiar</span>';
        btn.querySelector(".guia-selector-chip-value").textContent = chip.label;
        chipsHost.appendChild(btn);
      });
      var started = Boolean(audience) || currentStep !== 1;
      progress.hidden = !started;
      if (restart) restart.hidden = !started;
    }

    function showStep(step) {
      currentStep = step;
      if (step1) step1.hidden = step !== 1;
      if (step2) step2.hidden = step !== 2;
      if (stepAsk) stepAsk.hidden = step !== "ask";
      if (step3) step3.hidden = step !== 3;
      paintProgress();
    }

    function resetFromStep(step) {
      if (step === 1 || step === "1") {
        symptomId = "";
        symptomLabel = "";
        pendingAskId = "";
        askChoice = "";
        askLabel = "";
        lastSelectorResultId = "";
        if (resultHost) resultHost.innerHTML = "";
        clearPressed("[data-guia-symptom]");
        clearPressed("[data-guia-ask-choice]");
        showStep(1);
        if (step1) step1.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }
      if (step === 2 || step === "2") {
        pendingAskId = "";
        askChoice = "";
        askLabel = "";
        lastSelectorResultId = "";
        if (resultHost) resultHost.innerHTML = "";
        clearPressed("[data-guia-ask-choice]");
        groups.forEach(function (group) {
          group.hidden = group.getAttribute("data-guia-symptoms") !== audience;
        });
        showStep(2);
        if (step2) step2.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }
      if (step === "ask" || step === 3 || step === "3") {
        lastSelectorResultId = "";
        if (resultHost) resultHost.innerHTML = "";
        if (pendingAskId || askChoice) {
          showStep("ask");
          if (stepAsk) stepAsk.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return;
        }
        groups.forEach(function (group) {
          group.hidden = group.getAttribute("data-guia-symptoms") !== audience;
        });
        showStep(2);
        if (step2) step2.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }

    function restartSelector() {
      audience = "";
      audienceLabel = "";
      clearPressed("[data-guia-audience]");
      resetFromStep(1);
      syncHomeContactForm(true);
    }

    function syncHomeContactForm(reset) {
      if (root.getAttribute("data-guia-selector-variant") !== "home") return;
      selectorContext.audience = reset ? "" : audience;
      selectorContext.symptom = reset ? "" : symptomId;
      document.dispatchEvent(new CustomEvent("lv-home-selector-context", {
        detail: {
          reset: Boolean(reset) || !audience,
          para: audience,
          motivo: symptomId
        }
      }));
    }

    function paintResult(id) {
      var data = SELECTOR_RESULTS[id];
      if (!data || !resultHost) return;
      lastSelectorResultId = id;
      if (lastSelectorMetricId !== id) {
        lastSelectorMetricId = id;
        sendGuiaMetric("selector_resultado", selectorMetricSlug(id, data), "selector");
      }
      selectorContext.audience = audience;
      selectorContext.symptom = symptomId;
      selectorContext.ask = askChoice;
      var home = root.getAttribute("data-guia-selector-variant") === "home";
      var contactUrl = contactHref();
      var html = '<article class="guia-selector-card">';
      html += "<h2>" + data.title + "</h2>";
      html += "<p>" + (guideEntitled && data.kind === "available"
        ? "Ya tenéis la guía completa. Los seis módulos y las fichas A4 están abiertos."
        : data.text) + "</p>";
      if (home) {
        if (data.glossaryHref && data.glossaryLabel) {
          html += '<p class="guia-selector-more"><a href="' + data.glossaryHref + '">' + data.glossaryLabel + "</a></p>";
        }
        if (data.pageHref && data.pageLabel && data.pageHref !== "/contacto/" && data.pageHref !== data.guideHref && data.pageHref !== data.glossaryHref) {
          html += '<p class="guia-selector-more"><a href="' + data.pageHref + '">' + data.pageLabel + "</a></p>";
        }
      }
      html += '<div class="guia-selector-actions">';
      if (!home) {
        html += '<a class="guia-button" href="' + (data.ctaHref || data.guideHref || "/guias/#catalogo") + '">' + (data.ctaLabel || "Ir a la guía") + "</a>";
      } else {
        if (data.kind === "available") {
          html += '<a class="guia-button" href="' + (data.guideHref || "/guias/habla-18-48-meses/") + '">' + (data.guideLabel || "Ver la guía de 18 a 48 meses") + "</a>";
        } else if (data.guideHref) {
          html += '<a class="guia-button" href="' + data.guideHref + '">' + (data.guideLabel || "Ver esta guía en el catálogo") + "</a>";
        } else if (data.pageHref && data.pageHref !== "/contacto/") {
          html += '<a class="guia-button" href="' + data.pageHref + '">' + data.pageLabel + "</a>";
        }
        html += '<a class="guia-button' + (data.kind === "available" || data.guideHref || (data.pageHref && data.pageHref !== "/contacto/") ? " guia-button-secondary" : "") + '" href="#contacto-form">Pedir valoración</a>';
        html += '<a class="guia-button guia-button-secondary" href="' + contactUrl + '">Escribirme con este caso</a>';
        html += '<a class="guia-text-link" href="' + whatsappHref(data.title) + '">Hablar por WhatsApp</a>';
      }
      html += "</div>";
      html += '<p class="guia-paywall-status" data-guia-paywall-status hidden role="status" aria-live="polite"></p>';
      html += "</article>";
      resultHost.innerHTML = html;
      document.dispatchEvent(new CustomEvent("lv-guia-selector-painted"));
    }

    root.querySelectorAll("[data-guia-audience]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        audience = btn.getAttribute("data-guia-audience") || "";
        audienceLabel = shortAudienceLabel(btn);
        selectorContext.audience = audience;
        selectorContext.symptom = "";
        selectorContext.ask = "";
        symptomId = "";
        symptomLabel = "";
        pendingAskId = "";
        askChoice = "";
        askLabel = "";
        lastSelectorResultId = "";
        if (resultHost) resultHost.innerHTML = "";
        root.querySelectorAll("[data-guia-audience]").forEach(function (other) {
          other.setAttribute("aria-pressed", other === btn ? "true" : "false");
        });
        clearPressed("[data-guia-symptom]");
        clearPressed("[data-guia-ask-choice]");
        groups.forEach(function (group) {
          group.hidden = group.getAttribute("data-guia-symptoms") !== audience;
        });
        showStep(2);
        syncHomeContactForm(false);
        if (step2) step2.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    root.querySelectorAll("[data-guia-symptom]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        root.querySelectorAll("[data-guia-symptom]").forEach(function (other) {
          other.setAttribute("aria-pressed", other === btn ? "true" : "false");
        });
        symptomId = btn.getAttribute("data-guia-symptom") || "";
        symptomLabel = String(btn.textContent || "").trim();
        selectorContext.symptom = symptomId;
        selectorContext.ask = "";
        askChoice = "";
        askLabel = "";
        clearPressed("[data-guia-ask-choice]");
        if (btn.getAttribute("data-guia-ask") === "habla") {
          pendingAskId = symptomId;
          lastSelectorResultId = "";
          if (resultHost) resultHost.innerHTML = "";
          showStep("ask");
          syncHomeContactForm(false);
          if (stepAsk) stepAsk.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return;
        }
        pendingAskId = "";
        paintResult(symptomId);
        showStep(3);
        syncHomeContactForm(false);
        if (step3) step3.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    root.querySelectorAll("[data-guia-ask-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        root.querySelectorAll("[data-guia-ask-choice]").forEach(function (other) {
          other.setAttribute("aria-pressed", other === btn ? "true" : "false");
        });
        askChoice = btn.getAttribute("data-guia-ask-choice") || "";
        askLabel = String(btn.textContent || "").trim();
        selectorContext.ask = askChoice;
        paintResult(askChoice === "consulta" ? "bebe-consulta" : (pendingAskId || "bebe-habla"));
        showStep(3);
        syncHomeContactForm(false);
        if (step3) step3.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    if (chipsHost) {
      chipsHost.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-guia-edit-step]");
        if (!btn || !chipsHost.contains(btn)) return;
        resetFromStep(btn.getAttribute("data-guia-edit-step"));
        syncHomeContactForm(!audience);
      });
    }

    if (restart) {
      restart.addEventListener("click", restartSelector);
    }

    repaintSelectorResult = function () {
      if (lastSelectorResultId) paintResult(lastSelectorResultId);
    };

    showStep(1);
  }

  function setupContactoSelector() {
    var form = root.document.getElementById('contacto-form');
    var triage = form && form.querySelector('[data-lv-contact-triage]');
    if (!form || !triage) return;

    var step1 = triage.querySelector("[data-lv-triage-step='1']");
    var step2 = triage.querySelector("[data-lv-triage-step='2']");
    var step3 = triage.querySelector("[data-lv-triage-step='3']");
    var progress = triage.querySelector('[data-lv-triage-progress]');
    var chipsHost = triage.querySelector('[data-lv-triage-chips]');
    var restartBtn = triage.querySelector('[data-lv-triage-restart]');
    var groups = triage.querySelectorAll('[data-lv-triage-symptoms]');
    var motivo = form.querySelector('textarea[name="motivo"]');
    var motivoLabel = form.querySelector('[data-lv-motivo-label]');
    var audience = '';
    var audienceLabel = '';
    var concern = '';
    var concernLabel = '';
    var modalityLabel = '';
    var skipWrite = false;
    var currentStep = 1;
    var programmatic = false;

    triage.hidden = false;

    function maybeScroll(el, block) {
      if (programmatic || !el) return;
      el.scrollIntoView({ behavior: 'smooth', block: block || 'nearest' });
    }

    function setPressed(selector, active) {
      triage.querySelectorAll(selector).forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn === active ? 'true' : 'false');
      });
    }

    function paintProgress() {
      if (!progress || !chipsHost) return;
      chipsHost.innerHTML = '';
      var chips = [];
      if (skipWrite) {
        chips.push({ step: '1', kicker: 'Paso 1', label: 'Mensaje libre' });
      } else {
        if (audienceLabel && currentStep !== 1) {
          chips.push({ step: '1', kicker: 'Paso 1', label: audienceLabel });
        }
        if (concernLabel && currentStep !== 1 && currentStep !== 2) {
          chips.push({ step: '2', kicker: 'Paso 2', label: concernLabel });
        }
        if (modalityLabel && currentStep === 'done') {
          chips.push({ step: '3', kicker: 'Paso 3', label: modalityLabel });
        }
      }
      chips.forEach(function (chip) {
        var btn = root.document.createElement('button');
        btn.type = 'button';
        btn.className = 'lv-triage-chip';
        btn.setAttribute('data-lv-edit-step', chip.step);
        btn.setAttribute('aria-label', 'Cambiar ' + chip.kicker.toLowerCase() + ': ' + chip.label);
        btn.innerHTML = '<span class="lv-triage-chip-kicker">' + chip.kicker +
          '</span><span class="lv-triage-chip-value"></span><span class="lv-triage-chip-action">Cambiar</span>';
        btn.querySelector('.lv-triage-chip-value').textContent = chip.label;
        chipsHost.appendChild(btn);
      });
      var started = Boolean(audience || skipWrite || currentStep !== 1);
      progress.hidden = !started;
      if (restartBtn) restartBtn.hidden = !started;
    }

    function showStep(step) {
      currentStep = step;
      if (step1) step1.hidden = step !== 1;
      if (step2) step2.hidden = step !== 2;
      if (step3) step3.hidden = step !== 3;
      triage.hidden = false;
      paintPrefix();
      paintProgress();
    }

    function syncModality(value) {
      var radios = form.querySelectorAll('input[name="modalidad"]');
      radios.forEach(function (radio) {
        radio.checked = radio.value === value;
      });
    }

    function prefixText() {
      if (skipWrite || currentStep === 1 || !audienceLabel) return '';
      if (!concernLabel) return '[' + audienceLabel + ']';
      return '[' + audienceLabel + ' · ' + concernLabel + ']';
    }

    function paintPrefix() {
      var prefix = prefixText();
      if (prefix) form.setAttribute('data-lv-triage-prefix', prefix);
      else form.removeAttribute('data-lv-triage-prefix');
    }

    function highlightMotivo(on) {
      if (!motivo) return;
      motivo.classList.toggle('is-needed', Boolean(on));
      if (motivoLabel) {
        motivoLabel.textContent = on
          ? 'Mensaje · cuéntamelo con tus palabras'
          : 'Mensaje (opcional si ya has elegido arriba)';
      }
      if (on && !programmatic) {
        motivo.focus();
        motivo.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    function clearLaterFrom(step) {
      if (step <= 1) {
        concern = '';
        concernLabel = '';
        setPressed('[data-lv-triage-symptom]', null);
      }
      if (step <= 2) {
        modalityLabel = '';
        setPressed('[data-lv-triage-modality]', null);
        syncModality('Indiferente');
      }
      paintPrefix();
    }

    function resetTriage() {
      audience = '';
      audienceLabel = '';
      concern = '';
      concernLabel = '';
      modalityLabel = '';
      skipWrite = false;
      form.removeAttribute('data-lv-triage-prefix');
      setPressed('[data-lv-triage-audience]', null);
      setPressed('[data-lv-triage-symptom]', null);
      setPressed('[data-lv-triage-modality]', null);
      var skipBtn = triage.querySelector('[data-lv-triage-skip]');
      if (skipBtn) skipBtn.setAttribute('aria-pressed', 'false');
      syncModality('Indiferente');
      highlightMotivo(false);
      showStep(1);
    }

    function editStep(step) {
      skipWrite = false;
      highlightMotivo(false);
      if (step === '1' || step === 1) {
        clearLaterFrom(1);
        showStep(1);
        maybeScroll(step1);
        return;
      }
      if (step === '2' || step === 2) {
        clearLaterFrom(2);
        groups.forEach(function (group) {
          group.hidden = group.getAttribute('data-lv-triage-symptoms') !== audience;
        });
        showStep(2);
        maybeScroll(step2);
        return;
      }
      showStep(3);
      maybeScroll(step3);
    }

    triage.querySelectorAll('[data-lv-triage-audience]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        skipWrite = false;
        audience = btn.getAttribute('data-lv-triage-audience') || '';
        audienceLabel = AUDIENCE_LABEL[audience] || btn.textContent.trim();
        concern = '';
        concernLabel = '';
        modalityLabel = '';
        setPressed('[data-lv-triage-audience]', btn);
        setPressed('[data-lv-triage-symptom]', null);
        setPressed('[data-lv-triage-modality]', null);
        syncModality('Indiferente');
        groups.forEach(function (group) {
          group.hidden = group.getAttribute('data-lv-triage-symptoms') !== audience;
        });
        paintPrefix();
        highlightMotivo(false);
        showStep(2);
        maybeScroll(step2);
      });
    });

    var skipBtn = triage.querySelector('[data-lv-triage-skip]');
    if (skipBtn) {
      skipBtn.addEventListener('click', function () {
        skipWrite = true;
        audience = '';
        audienceLabel = '';
        concern = '';
        concernLabel = '';
        modalityLabel = '';
        setPressed('[data-lv-triage-audience]', skipBtn);
        setPressed('[data-lv-triage-symptom]', null);
        setPressed('[data-lv-triage-modality]', null);
        syncModality('Indiferente');
        paintPrefix();
        showStep('done');
        if (step1) step1.hidden = true;
        if (step2) step2.hidden = true;
        if (step3) step3.hidden = true;
        highlightMotivo(true);
      });
    }

    triage.querySelectorAll('[data-lv-triage-symptom]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        concern = btn.getAttribute('data-lv-triage-symptom') || '';
        concernLabel = btn.getAttribute('data-lv-triage-label') || btn.textContent.trim();
        modalityLabel = '';
        setPressed('[data-lv-triage-symptom]', btn);
        setPressed('[data-lv-triage-modality]', null);
        syncModality('Indiferente');
        paintPrefix();
        showStep(3);
        maybeScroll(step3);
      });
    });

    triage.querySelectorAll('[data-lv-triage-modality]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var value = btn.getAttribute('data-lv-triage-modality') || 'Indiferente';
        modalityLabel = btn.getAttribute('data-lv-triage-label') || btn.textContent.trim();
        setPressed('[data-lv-triage-modality]', btn);
        syncModality(value);
        paintPrefix();
        showStep('done');
        if (step1) step1.hidden = true;
        if (step2) step2.hidden = true;
        if (step3) step3.hidden = true;
        highlightMotivo(concern === 'otro');
      });
    });

    if (chipsHost) {
      chipsHost.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-lv-edit-step]');
        if (!btn || !chipsHost.contains(btn)) return;
        if (skipWrite) {
          resetTriage();
          return;
        }
        editStep(btn.getAttribute('data-lv-edit-step'));
      });
    }

    if (restartBtn) {
      restartBtn.addEventListener('click', resetTriage);
    }

    form.querySelectorAll('input[name="modalidad"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        if (radio.value === 'Presencial en La Pobla de Vallbona') modalityLabel = 'Presencial';
        else if (radio.value === 'Online') modalityLabel = 'Online';
        else modalityLabel = 'Aún no lo sé';
        if (currentStep === 'done' && !skipWrite) paintProgress();
      });
    });

    form.addEventListener('lv-contact-reset', resetTriage);

    function mapMotivo(raw, audienceId) {
      var value = String(raw || '');
      if (!value) return '';
      if (triage.querySelector('[data-lv-triage-symptoms="' + audienceId + '"] [data-lv-triage-symptom="' + value + '"]')) {
        return value;
      }
      var aliases = {
        'bebe-habla': 'habla',
        'bebe-entiende': 'pronunciacion',
        'bebe-tartamudez': 'tartamudez',
        'bebe-masticacion': 'deglucion',
        'bebe-lectura': 'lectura',
        'bebe-otro': 'otro',
        'bebe-consulta': 'habla',
        'nino-pronunciacion': 'pronunciacion',
        'nino-lenguaje': 'lenguaje',
        'nino-tartamudez': 'tartamudez',
        'nino-lectura': 'lectura',
        'nino-deglucion': 'deglucion',
        'nino-voz': 'voz',
        'nino-otro': 'otro',
        'adulto-tartamudez': 'tartamudez',
        'adulto-lenguaje': 'lenguaje',
        'adulto-voz': 'voz',
        'adulto-pronunciacion': 'pronunciacion',
        'adulto-deglucion': 'deglucion',
        'adulto-neuro': 'neuro',
        'adulto-otro': 'otro',
        'familiar-afasia': 'afasia',
        'familiar-disartria': 'disartria',
        'familiar-disfagia': 'disfagia',
        'familiar-memoria': 'memoria',
        'familiar-otro': 'otro'
      };
      return aliases[value] || '';
    }

    function isGuideNoticeMotivo(raw) {
      return String(raw || '').indexOf('guia-') === 0;
    }

    function guideNoticeLabel(raw) {
      if (raw === 'guia-habla-18-48' || raw === 'guia-habla-18-48-meses') {
        return 'Aviso de la guía de 18 a 48 meses';
      }
      return 'Aviso de una guía';
    }

    function guideNoticeMessage(raw) {
      if (raw === 'guia-habla-18-48' || raw === 'guia-habla-18-48-meses') {
        return 'Quiero que me aviséis cuando salga la guía completa de habla de 18 a 48 meses.';
      }
      return 'Quiero que me aviséis cuando salga esta guía.';
    }

    function applyGuideNoticePrefill(motivoParam, para) {
      var audienceId = para;
      if (!audienceId && (motivoParam === 'guia-habla-18-48' || motivoParam.indexOf('habla-18-48') !== -1)) {
        audienceId = 'bebe';
      }
      skipWrite = false;
      audience = audienceId || '';
      audienceLabel = audience ? (AUDIENCE_LABEL[audience] || audience) : '';
      concern = motivoParam;
      concernLabel = guideNoticeLabel(motivoParam);
      modalityLabel = 'Aún no lo sé';
      var audienceBtn = audience
        ? triage.querySelector('[data-lv-triage-audience="' + audience + '"]')
        : null;
      setPressed('[data-lv-triage-audience]', audienceBtn);
      setPressed('[data-lv-triage-symptom]', null);
      setPressed('[data-lv-triage-modality]', null);
      syncModality('Indiferente');
      if (motivo && !String(motivo.value || '').trim()) {
        motivo.value = guideNoticeMessage(motivoParam);
      }
      paintPrefix();
      showStep('done');
      if (step1) step1.hidden = true;
      if (step2) step2.hidden = true;
      if (step3) step3.hidden = true;
      highlightMotivo(true);
    }

    function applyPrefill(para, motivoParam, modalidadParam, silent) {
      programmatic = Boolean(silent);
      try {
        if (isGuideNoticeMotivo(motivoParam)) {
          applyGuideNoticePrefill(motivoParam, para);
          return;
        }
        var audienceBtn = para ? triage.querySelector('[data-lv-triage-audience="' + para + '"]') : null;
        if (!audienceBtn) {
          if (silent) resetTriage();
          return;
        }
        audienceBtn.click();
        var mapped = mapMotivo(motivoParam, para);
        var symptomBtn = mapped
          ? triage.querySelector('[data-lv-triage-symptoms="' + para + '"] [data-lv-triage-symptom="' + mapped + '"]')
          : null;
        if (symptomBtn) symptomBtn.click();
        if (modalidadParam) {
          var modalityBtn = triage.querySelector('[data-lv-triage-modality="' + modalidadParam + '"]');
          if (modalityBtn) modalityBtn.click();
        }
      } finally {
        programmatic = false;
      }
    }

    function applyQueryPrefill() {
      var params = new URLSearchParams(root.location.search || '');
      applyPrefill(
        params.get('para') || '',
        params.get('motivo') || '',
        params.get('modalidad') || '',
        false
      );
    }

    root.document.addEventListener('lv-home-selector-context', function (event) {
      var detail = (event && event.detail) || {};
      if (detail.reset) {
        programmatic = true;
        resetTriage();
        programmatic = false;
        return;
      }
      applyPrefill(detail.para || '', detail.motivo || '', '', true);
    });

    showStep(1);
    applyQueryPrefill();
  }

  root.LVAyudaSelector = {
    setGuideEntitled: function (value) {
      guideEntitled = Boolean(value);
      if (repaintSelectorResult) repaintSelectorResult();
    },
    contactHref: contactHref
  };

  ready(function () {
    setupGuideSelector();
    setupContactoSelector();
  });
})(typeof window !== "undefined" ? window : globalThis);
