from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
GUIDE_PAGES = [
    "guias/index.html",
    "guias/habla-18-48-meses/index.html",
    "guias/habla-18-48-meses/modulo-1/index.html",
    "guias/habla-18-48-meses/modulo-2/index.html",
    "guias/habla-18-48-meses/modulo-3/index.html",
    "guias/habla-18-48-meses/modulo-4/index.html",
    "guias/habla-18-48-meses/modulo-5/index.html",
    "guias/habla-18-48-meses/modulo-6/index.html",
    "guias/habla-18-48-meses/imprimibles/index.html",
]
PAID_SHELLS = GUIDE_PAGES[3:]
FORBIDDEN = [
    "primera visita gratuita",
    "cerca de la eliana",
    "cerca de l'eliana",
    "cerca de l’eliana",
    "dni",
]
PAID_LEAKS = [
    "Cuchara llena",
    "Otra página",
    "¿Llegamos ya?",
    "PEER:",
    "CROWD:",
    "semana 1 · día",
    "lv_guia_habla_6w_v1_seed",
]


class GuiasSliceTests(unittest.TestCase):
    def test_guide_pages_exist_with_noindex_and_brand_chrome(self):
        for name in GUIDE_PAGES:
            path = ROOT / name
            self.assertTrue(path.is_file(), name)
            source = path.read_text(encoding="utf-8")
            if name in {
                "guias/index.html",
                "guias/habla-18-48-meses/index.html",
                "guias/habla-18-48-meses/modulo-1/index.html",
            }:
                self.assertNotIn("noindex", source, name)
                self.assertNotIn('name="robots"', source, name)
            else:
                self.assertIn('<meta name="robots" content="noindex, nofollow">', source, name)
            self.assertIn("Laura Vidal Pastor", source, name)
            self.assertIn("46599", source, name)
            self.assertIn("670 713 243", source, name)
            self.assertIn('href="/assets/guias.css', source, name)
            self.assertIn('src="/assets/measurement.js"', source, name)
            self.assertIn('href="/politica-de-cookies/"', source, name)
            self.assertIn("logopedavalencia.com ↗", source, name)
            self.assertIn('class="guia-topbar"', source, name)
            self.assertIn('class="guia-footer"', source, name)
            self.assertNotIn('class="lv-header"', source, name)
            self.assertNotIn('class="lv-contact"', source, name)
            self.assertNotIn("lv-sticky-cta", source, name)
            self.assertNotIn("guia-preview-banner", source, name)
            self.assertNotIn("Consulta tu caso", source, name)
            sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
            self.assertIn("https://logopedavalencia.com/guias/</loc>", sitemap)
            self.assertIn("/guias/habla-18-48-meses/", sitemap)

    def test_guides_are_in_homepage_main_menu(self):
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="/guias/"', home)
        self.assertIn(">Guías</a>", home)
        self.assertNotIn('href="/glosario/"', home.split("Navegación principal", 1)[1].split("</nav>", 1)[0])

    def test_forbidden_policy_phrases_are_absent(self):
        for name in GUIDE_PAGES:
            lowered = (ROOT / name).read_text(encoding="utf-8").lower()
            for phrase in FORBIDDEN:
                self.assertNotIn(phrase, lowered, f"{name}: {phrase}")

    def test_guias_have_no_internal_technical_copy(self):
        forbidden = [
            "repositorio público",
            "carcasa pública",
            "el lector lo pide",
            "acceso privado",
            "se sirve desde",
            "llega desde el acceso",
        ]
        files = sorted((ROOT / "guias").rglob("*.html")) + [ROOT / "assets/guias.js"]
        self.assertTrue(files, "expected guide HTML files")
        for path in files:
            source = path.read_text(encoding="utf-8").lower()
            rel = path.relative_to(ROOT).as_posix()
            for phrase in forbidden:
                self.assertNotIn(phrase, source, f"{rel}: {phrase}")

    def test_public_repo_keeps_paid_lesson_content_out(self):
        module2 = (ROOT / "guias/habla-18-48-meses/modulo-2/index.html").read_text(encoding="utf-8")
        self.assertIn("MUESTRA GRATUITA · RUTINA DEL BAÑO", module2)
        self.assertIn("Agua caliente.", module2)
        for leak in PAID_LEAKS:
            self.assertNotIn(leak, module2)
        for name in PAID_SHELLS:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('data-guide="habla-18-48-meses"', source, name)
            self.assertIn("data-guia-locked", source, name)
            self.assertIn("data-lv-protected-module=", source, name)
            self.assertIn('id="lv-unlocked-content"', source, name)
            self.assertIn("Desbloquear gratis con tu correo", source, name)
            self.assertNotIn("Avísame cuando salga la guía completa", source, name)
            self.assertNotIn("La guía completa abre en breve", source, name)
            self.assertNotIn("data-guia-aviso-lanzamiento", source, name)
            self.assertIn("Gratis · acceso inmediato con tu correo · sin tarjeta", source, name)
            self.assertNotIn(">Pago seguro con Stripe", source, name)
            self.assertIn("data-guia-gratis", source, name)
            self.assertNotIn("consent_cadence", source, name)
            self.assertNotIn("guia-gratis-consent", source, name)
            self.assertNotIn("Nombre (opcional)", source, name)
            self.assertIn("Os enviaré el enlace de la guía y unos correos prácticos de apoyo.", source, name)
            self.assertIn('href="/politica-de-privacidad/"', source, name)
            self.assertNotIn('data-guia-checkout="habla-18-48-meses"', source, name)
            self.assertNotIn("29 €", source, name)
            self.assertNotIn("Comprar por 29 €", source, name)
            self.assertNotIn("pago único", source, name)
            for leak in PAID_LEAKS:
                self.assertNotIn(leak, source, f"{name}: {leak}")
        imprimibles = (ROOT / "guias/habla-18-48-meses/imprimibles/index.html").read_text(encoding="utf-8")
        self.assertIn('data-lv-protected-module="imprimibles"', imprimibles)
        self.assertIn("Fichas A4 imprimibles", imprimibles)

    def test_shared_js_implements_paywall_contract(self):
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        self.assertIn("/api/guias", script)
        self.assertIn("/me", script)
        self.assertIn("/content/", script)
        self.assertIn("habla-18-48-meses", script)
        self.assertIn('credentials: "include"', script)
        self.assertIn("/checkout", script)
        self.assertIn("const CHECKOUT_LIVE = true;", script)
        self.assertNotIn("const CHECKOUT_LIVE = false;", script)
        self.assertIn("Desbloquear gratis con tu correo", script)
        self.assertIn("/free-unlock", script)
        self.assertIn("consent_cadence: true", script)
        self.assertNotIn("consentInput", script)
        self.assertIn("guide_slug", script)
        self.assertIn("source_path", script)
        self.assertIn('website: websiteInput ? String(websiteInput.value || "") : ""', script)
        self.assertIn("email_typo", script)
        self.assertIn("invalid_email", script)
        self.assertIn("rate_limited", script)
        self.assertNotIn("29 €", script)
        self.assertNotIn("98 €", script)
        self.assertNotIn("Avísame cuando salga la guía completa", script)
        self.assertNotIn("WAITLIST_", script)
        self.assertNotIn("/contacto/?para=bebe&motivo=guia-habla-18-48", script)
        self.assertIn("product_slug", script)
        self.assertIn("/auth/request-link", script)
        self.assertIn("/auth/logout", script)
        self.assertIn("data.url", script)
        self.assertIn("Acceso completo activo", script)
        self.assertIn("lv-unlocked-content", script)
        self.assertIn("lv_guia_habla_6w_v1", script)
        self.assertIn("window.print()", script)
        self.assertIn("Desbloqueado", script)
        self.assertIn("Empezar la guía (Módulo 1)", script)
        self.assertIn("Continuar la guía", script)
        self.assertIn("applyEntitledUi", script)
        self.assertIn("/auth/claim-checkout", script)
        self.assertIn("Activando tu acceso a la guía…", script)
        self.assertIn("Tu guía ya está desbloqueada.", script)
        self.assertIn("enlace de acceso", script)
        self.assertNotIn("enlace mágico", script)
        self.assertNotIn("/magic-link", script)
        self.assertNotIn("/content?guide=", script)

    def test_checkout_live_covers_client_purchase_flow(self):
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        self.assertIn("const CHECKOUT_LIVE = true;", script)
        self.assertNotIn("const CHECKOUT_LIVE = false;", script)
        self.assertIn("function applyCheckoutMode()", script)
        self.assertIn("function setupCheckout()", script)
        self.assertIn('var FREE_UNLOCK_LABEL = "Desbloquear gratis con tu correo";', script)
        self.assertIn("btn.textContent = FREE_UNLOCK_LABEL;", script)
        self.assertIn('el.innerHTML = el.getAttribute("data-guia-live-copy")', script)
        self.assertIn('link.getAttribute("data-guia-live-href")', script)
        self.assertIn('link.getAttribute("data-guia-live-label") || FREE_UNLOCK_LABEL', script)
        self.assertIn("Preparando el pago…", script)
        self.assertIn('jsonFetch(GUIDE_API + "/checkout"', script)
        self.assertIn('method: "POST"', script)
        self.assertIn('payload.ui_mode = "embedded"', script)
        self.assertIn("product_slug: slug", script)
        self.assertIn("window.location.href = data.url;", script)
        self.assertIn("initEmbeddedCheckout", script)
        self.assertIn("checkout.destroy()", script)
        self.assertIn("https://js.stripe.com/v3/", script)
        self.assertIn("Preparando la pasarela segura…", script)
        self.assertIn('query.get("checkout") === "ok"', script)
        self.assertNotIn("if (!CHECKOUT_LIVE)", script)
        self.assertNotIn("WAITLIST_", script)
        landing = (ROOT / "guias/habla-18-48-meses/index.html").read_text(encoding="utf-8")
        self.assertIn('data-guia-live-copy="Desbloquea la guía completa, gratis"', landing)
        self.assertIn('data-guia-live-href="#desbloquear"', landing)
        self.assertIn('data-guia-live-label="Desbloquear gratis con tu correo"', landing)
        self.assertIn("data-guia-gratis", landing)
        self.assertNotIn('data-guia-checkout="habla-18-48-meses"', landing)
        module2 = (ROOT / "guias/habla-18-48-meses/modulo-2/index.html").read_text(encoding="utf-8")
        self.assertIn("data-guia-live-copy=", module2)
        self.assertIn("data-guia-gratis", module2)
        self.assertNotIn('data-guia-checkout="habla-18-48-meses"', module2)

    def test_guide_pages_cache_bust_unlocked_script(self):
        hub = (ROOT / "guias/index.html").read_text(encoding="utf-8")
        self.assertIn('src="/assets/guias.js?v=20261225-gratis"', hub)
        self.assertIn('href="/assets/guias.css?v=20261226-ficha-plana"', hub)
        for name in GUIDE_PAGES[1:]:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('src="/assets/guias.js?v=20261225-gratis"', source, name)
            self.assertIn('href="/assets/guias.css?v=20261226-ficha-plana"', source, name)
            self.assertNotIn("20261224-magiclink", source, name)
            self.assertNotIn("20261224-unlocked", source, name)
            self.assertNotIn("20261224-triage", source, name)

    def test_landing_has_launch_pricing_need_copy_and_us_references(self):
        landing = (ROOT / "guias/habla-18-48-meses/index.html").read_text(encoding="utf-8")
        self.assertIn("gratis", landing.lower())
        self.assertIn("sin tarjeta", landing)
        self.assertIn("fichas A4", landing)
        self.assertNotIn("29 €", landing)
        self.assertNotIn("39 €", landing)
        self.assertNotIn("pago único", landing)
        self.assertIn("Por qué «ya hablará» suele haceros perder meses", landing)
        self.assertIn("ASHA 2023", landing)
        self.assertIn("CDC 2022", landing)
        self.assertIn("percentil 75", landing)
        self.assertIn("Hanen", landing)
        self.assertIn("Kaiser y Roberts", landing)
        self.assertIn("Whitehurst", landing)
        self.assertIn("PEER", landing)
        self.assertIn("CROWD", landing)
        self.assertIn("Rescorla", landing)
        self.assertIn("AAP 2016", landing)
        self.assertIn("Byers-Heinlein", landing)
        self.assertIn("data-guia-gratis", landing)
        self.assertIn("Desbloquear gratis con tu correo", landing)
        self.assertIn('href="#desbloquear"', landing)
        self.assertNotIn("Avísame cuando salga la guía completa", landing)
        self.assertNotIn("La guía completa abre en breve", landing)
        self.assertNotIn("/contacto/?para=bebe&amp;motivo=guia-habla-18-48", landing)
        self.assertIn("Gratis · acceso inmediato con tu correo · sin tarjeta", landing)
        self.assertNotIn(">Pago seguro con Stripe", landing)
        self.assertNotIn("data-guia-magic", landing)
        self.assertNotIn("Comprar por 29 €", landing)
        self.assertIn("data-lv-compra-banner", landing)
        self.assertIn("tablero imprimible A4 de pegatinas o estrellas", landing)

    def test_hub_uses_step_by_step_selector_and_collapsed_catalog(self):
        hub = (ROOT / "guias/index.html").read_text(encoding="utf-8")
        self.assertIn("data-guia-selector", hub)
        self.assertIn("¿Para quién buscas ayuda?", hub)
        self.assertIn("Bebé o peque (0–4 años)", hub)
        self.assertIn("Niño, niña o adolescente (5–17 años)", hub)
        self.assertIn("Para mí u otro adulto", hub)
        self.assertIn("Familiar tras ictus, daño cerebral o enfermedad neurológica", hub)
        self.assertIn("Habla tardía, pocas palabras o no se le entiende bien", hub)
        self.assertIn("Lenguaje: vocabulario, frases, comprensión o TDL", hub)
        self.assertIn("Tartamudez o bloqueos al hablar", hub)
        self.assertIn("Pronunciación (la /r/, /s/ u otros sonidos)", hub)
        self.assertIn("Deglución atípica, ortodoncia o respiración oral", hub)
        self.assertIn("Lectura, escritura o dislexia", hub)
        self.assertIn("Voz infantil (ronquera o afonía frecuente)", hub)
        self.assertIn("Voz: disfonía, fatiga vocal, nódulos o uso profesional", hub)
        self.assertIn("Pronunciación, la /r/ o dicción", hub)
        self.assertIn("Deglución atípica u ortodoncia en adultos", hub)
        self.assertIn("Afasia, habla poco clara o dificultad para tragar (disfagia)", hub)
        self.assertIn("Otro motivo", hub)
        self.assertIn("¿Qué os encaja mejor ahora?", hub)
        self.assertIn("data-guia-selector-progress", hub)
        self.assertIn("data-guia-selector-chips", hub)
        self.assertIn("Empezar de nuevo", hub)
        self.assertNotIn("← Cambiar", hub)
        self.assertIn("Guías de logopedia para casa", hub)
        visible = __import__("re").sub(r"<(script|style)\b.*?</\1>|<[^>]+>", " ", hub, flags=__import__("re").S)
        self.assertNotIn("gratis", visible.lower())
        self.assertIn("retraso del habla, rotacismo, tartamudez", hub)
        self.assertNotIn("guías clínicas", hub.lower())
        self.assertNotIn("guia-eyebrow", hub)
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertNotIn('name="robots"', hub)
        self.assertIn("lv-guias-home", hub)
        self.assertIn("/assets/guias-home.css", hub)
        self.assertFalse((ROOT / "guias/preview-home").exists())
        self.assertNotIn("/guias/preview-home/", sitemap)
        self.assertIn('<h2 id="catalogo-title">Las 12 guías</h2>', hub)
        self.assertNotIn("todas gratis", hub)
        self.assertIn("Núm. Colegiada 46599", hub)
        self.assertIn("Colegio Oficial de Logopedas de la Comunitat Valenciana (COLCV)", hub)
        self.assertNotIn("Soy Laura Vidal Pastor", hub)
        self.assertNotIn("guia-credenciales", hub)
        self.assertNotIn("con Laura", hub)
        self.assertNotIn("que Laura", hub)
        self.assertNotIn("69 €", hub)
        self.assertNotIn("asesor", hub.lower())
        self.assertNotIn('href="/guias/asesoria-personalizada/"', hub)
        self.assertLess(hub.find('id="para-quien"'), hub.find('id="catalogo"'))
        self.assertNotIn("Ver todo el catálogo de guías", hub)
        self.assertNotIn("<details class=\"guia-catalog-fold\">", hub)
        self.assertNotIn("Adulto o familiar (ictus, voz)", hub)
        self.assertNotIn("Peque de 18 meses a 4 años", hub)
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        selector = (ROOT / "assets/ayuda-selector.js").read_text(encoding="utf-8")
        self.assertIn('src="/assets/ayuda-selector.js?v=20261226-selector"', hub)
        self.assertIn("Empezar Módulo 1 gratis", selector)
        self.assertNotIn("Desbloquear gratis con tu correo", selector)
        self.assertNotIn("29 €", selector)
        self.assertNotIn("Avísame cuando salga la guía completa", selector)
        self.assertIn("habla-18-48-meses", selector)
        self.assertNotIn("#desbloquear", selector)
        self.assertNotIn("data-guia-checkout=", selector)
        self.assertNotIn("Hablar conmigo sin compromiso", selector)
        self.assertNotIn("Si lo preferís, escribidme y lo vemos", selector)
        self.assertIn("/guias/habla-18-48-meses/", selector)
        self.assertIn("bebe-consulta", selector)
        self.assertIn("adulto-tartamudez", selector)
        self.assertIn("data-guia-edit-step", selector)
        self.assertIn("Empezar de nuevo", hub)
        self.assertIn("resetFromStep", selector)
        self.assertNotIn("Hablar con Laura sin compromiso", selector)
        self.assertNotIn("SELECTOR_RESULTS", script)
        self.assertNotIn("primera visita gratuita", hub.lower())

    def test_module1_has_light_gamification_and_complete_guide_mentions_sticker_board(self):
        module1 = (ROOT / "guias/habla-18-48-meses/modulo-1/index.html").read_text(encoding="utf-8")
        self.assertNotIn("data-guia-checkout", module1)
        self.assertNotIn("data-guia-locked", module1)
        self.assertIn("Marcar módulo como completado", module1)
        self.assertIn("¿Qué responderías en esta situación?", module1)
        self.assertEqual(module1.count("data-guia-quiz="), 3)
        self.assertNotIn("data-guia-racha", module1)
        self.assertNotIn("data-guia-reto", module1)
        landing = (ROOT / "guias/habla-18-48-meses/index.html").read_text(encoding="utf-8")
        self.assertIn("tablero imprimible A4 de pegatinas o estrellas", landing)
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        self.assertIn("lv_guia_habla_progreso", script)
        self.assertIn("Completado", script)
        self.assertIn("data-guia-nav-toggle", module1)
        self.assertIn("Módulos", module1)
        css = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        self.assertNotIn("box-shadow: 8px 8px 0 #a58000", css)
        self.assertIn("#30302e", css)
        self.assertNotIn("#111111", css)
        self.assertNotIn("#000000", css)
        self.assertIn("#fcfcf8", css)
        self.assertIn("--line: #c8c8bf;", css)
        self.assertIn("--yellow: #f2b705;", css)
        self.assertIn("max-width: 720px", css)
        self.assertIn("#f2b705", css)
        self.assertIn("rgba(217, 155, 0, 0.45)", css)
        self.assertIn("guia-module-card.is-start", css)
        self.assertIn("guia-icon-btn.is-locked", css)
        self.assertIn("border-left-color: var(--guia-bar)", css)
        self.assertNotIn("border-radius: 12px", css)
        self.assertNotIn("border-radius: 10px", css)
        self.assertIn(".lv-atajo", css)
        self.assertIn(".lv-compare-card", css)
        self.assertIn(".lv-onepager", css)
        self.assertIn("guia-module-card is-start", landing)
        self.assertIn("guia-rail-badge", module1)
        self.assertIn("@media print", css)

    def test_habla_public_pages_drop_editorial_leftovers(self):
        import re

        guide = ROOT / "guias/habla-18-48-meses"
        leftovers = []
        for path in sorted(guide.rglob("*.html")):
            source = path.read_text(encoding="utf-8")
            name = str(path.relative_to(ROOT))
            if re.search(r"(?<!aria-)[Ee]xpanded", source):
                leftovers.append(f"{name}: expanded")
            if "TL;DR" in source:
                leftovers.append(f"{name}: TL;DR")
            if '<figure class="guia-diagram">' in source:
                leftovers.append(f"{name}: guia-diagram")
            if "guia-compare-table" in source:
                leftovers.append(f"{name}: guia-compare-table")
        self.assertEqual(leftovers, [])
        module1 = (guide / "modulo-1/index.html").read_text(encoding="utf-8")
        self.assertIn("Añadid una palabra, sin corregir.", module1)
        self.assertIn("Si solo tienes 2 minutos", module1)
        self.assertIn("lv-compare-card", module1)
        self.assertIn("1 · Esperar 5 segundos", module1)
        self.assertNotIn("<svg class=\"guia-diagram-wide\"", module1)
        module2 = (guide / "modulo-2/index.html").read_text(encoding="utf-8")
        self.assertIn("en el baño, esperad y añadid una palabra.", module2)
        imprimibles = (guide / "imprimibles/index.html").read_text(encoding="utf-8")
        self.assertIn("Hoja resumen en una página", imprimibles)
        self.assertIn("4 fichas imprimibles en A4", imprimibles)
        landing = (guide / "index.html").read_text(encoding="utf-8")
        self.assertIn("hoja resumen en una página", landing)
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        selector = (ROOT / "assets/ayuda-selector.js").read_text(encoding="utf-8")
        self.assertIn("por videollamada", selector)
        self.assertIn("las 4 fichas imprimibles en A4 (incluida la hoja resumen en una página)", script)

    def test_editorial_square_cards_drop_left_accent_bars(self):
        import re

        sheets = [
            "assets/guias.css",
            "assets/ayuda-selector.css",
            "assets/conversion.css",
            "assets/interiors.css",
            "assets/home.css",
        ]
        for name in sheets:
            css = (ROOT / name).read_text(encoding="utf-8")
            self.assertNotRegex(css, r"border-left:\s*[34]px\s+solid", name)
            for radius in re.findall(r"border-radius:\s*([^;}{]+)", css):
                value = radius.strip()
                self.assertIn(value, {"0", "0!important", "50%"}, f"{name}: {value}")
        guias = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        self.assertIn(".lv-atajo {\n  background: #fffcf0;\n  border: 2px solid #30302e;", guias)
        self.assertIn("border-bottom: 7px solid #d99b00;", guias)
        self.assertIn(".lv-compare-avoid {\n  padding: 14px 16px;\n  background: #fcfcf8;\n  border-bottom: 2px solid #30302e;", guias)
        self.assertIn(".lv-compare-try {\n  padding: 16px;\n  background: #fcfcf8;", guias)
        self.assertIn("background: #30302e;\n  color: #ffffff;", guias)
        self.assertIn("background: #F2B705;\n  color: #30302e;", guias)
        self.assertNotIn("#111111", guias)
        self.assertIn("--guia-ink: #30302e;", guias)
        self.assertNotIn("border-left: 4px solid #F2B705", guias)
        self.assertNotIn("border-left: 3px solid #F2B705", guias)
        self.assertIn(".guia-rail-cta img {\n  width: 40px;\n  height: 40px;\n  object-fit: contain;\n  border-radius: 50%;", guias)
        interiors = (ROOT / "assets/interiors.css").read_text(encoding="utf-8")
        self.assertNotIn("border-left:6px solid", interiors)
        self.assertIn("border-top:4px solid var(--lv-ink)", interiors)

    def test_shared_typography_avoids_georgia_and_system_ui(self):
        sheets = [
            "assets/home.css",
            "assets/identity.css",
            "assets/ayuda-selector.css",
            "assets/guias.css",
            "assets/interiors.css",
            "assets/conversion.css",
            "assets/measurement.css",
        ]
        for name in sheets:
            css = (ROOT / name).read_text(encoding="utf-8")
            self.assertNotIn("Georgia", css, name)
            self.assertNotIn("system-ui", css, name)
        selector = (ROOT / "assets/ayuda-selector.css").read_text(encoding="utf-8")
        self.assertIn('"Work Sans", "LV Work Sans", Arial, sans-serif', selector)
        self.assertIn("Arial, Helvetica, sans-serif", selector)
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="/assets/identity.css?v=20261225-retrato"', home)
        self.assertNotIn("También online.", home)

    def test_module1_editorial_illustrations_and_sequence(self):
        import re

        editorial = ROOT / "assets/editorial"
        expected = [
            "habla-18-48-apertura.webp",
            "habla-18-48-paso-01.webp",
            "habla-18-48-paso-02.webp",
            "habla-18-48-paso-03.webp",
            "habla-18-48-paso-04.webp",
        ]
        for name in expected:
            path = editorial / name
            self.assertTrue(path.is_file(), name)
            self.assertGreater(path.stat().st_size, 0, name)

        module1 = (ROOT / "guias/habla-18-48-meses/modulo-1/index.html").read_text(encoding="utf-8")
        css = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        self.assertIn("lv-secuencia", module1)
        self.assertIn("data-lv-secuencia", module1)
        self.assertIn("/assets/editorial/habla-18-48-apertura.webp", module1)
        self.assertIn('width="1200" height="840"', module1)
        self.assertIn('loading="eager"', module1)
        self.assertIn("La regla de los 5 segundos en la rutina del vaso de agua", module1)
        self.assertIn("Baja a su altura", module1)
        self.assertIn("Cuenta cinco segundos en silencio", module1)
        self.assertIn("Dos opciones reales", module1)
        self.assertIn("Amplía sin corregir", module1)
        self.assertNotIn("lv-owl", "".join(re.findall(r"<img[^>]+assets/editorial/[^>]+>", module1)))
        secuencia = module1.split('data-lv-secuencia', 1)[1].split("</section>", 1)[0]
        self.assertNotIn("<svg", secuencia)
        visible = re.sub(r"<[^>]+>", " ", secuencia).lower()
        for anglicismo in [
            "sticky", "scroll", "click", "hover", "preview", "loading",
            "step", "card", "layout", "observer", "feedback", "email",
        ]:
            self.assertNotIn(anglicismo, visible, anglicismo)
        self.assertIn(".lv-secuencia", css)
        self.assertIn("[data-lv-secuencia]", script)
        self.assertIn("IntersectionObserver", script)
        self.assertIn("prefers-reduced-motion", css)
        self.assertIn("display: inline-block;", css)
        self.assertIn("font-size: 10px;", css)
        self.assertIn("letter-spacing: 1px;", css)
        self.assertIn("border-bottom: 7px solid #d99b00;", css)
        self.assertIn("padding-bottom: 9px;", css)
        self.assertIn("#fcfcf8", css)
        self.assertNotIn("width: 36px", css.split(".lv-atajo", 1)[1])
        self.assertNotRegex(css, r"\.lv-atajo[^{]*::after")
        self.assertNotRegex(css, r"\.lv-card-accent[^{]*::after")
        self.assertNotRegex(css, r"\.lv-onepager[^{]*::after")
        self.assertNotIn("prefers-color-scheme: dark", css)

    def test_catalog_base_guides_two_to_six_are_public_and_safe(self):
        import re

        guides = [
            ("habla-18-48-meses", "habla-18-48-apertura.webp", None),
            ("rotacismo-sonidos-dificiles", "g2-apertura.webp", "g2"),
            ("deglucion-atipica-respiracion-oral", "g3-apertura.webp", "g3"),
            ("tartamudez", "g4-apertura.webp", "g4"),
            ("dislexia-lectoescritura", "g5-apertura.webp", "g5"),
            ("familiares-ictus-afasia-disfagia", "g6-apertura.webp", "g6"),
        ]
        hub = (ROOT / "guias/index.html").read_text(encoding="utf-8")
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        selector = (ROOT / "assets/ayuda-selector.js").read_text(encoding="utf-8")
        editorial = ROOT / "assets/editorial"
        self.assertIn("const CHECKOUT_LIVE = true;", script)
        self.assertNotIn("const CHECKOUT_LIVE = false;", script)
        for alias in [
            "apertura-escucha.webp",
            "paso-01-altura.webp",
            "paso-02-pausa.webp",
            "paso-03-opciones.webp",
            "paso-04-eco.webp",
        ]:
            path = editorial / alias
            self.assertTrue(path.is_file(), alias)
            self.assertGreater(path.stat().st_size, 0, alias)

        leaks = [
            "Cuchara llena",
            "lv_guia_habla_6w_v1_seed",
            "PEER:",
            "CROWD:",
        ]
        anglicismos = [
            "sticky", "scroll", "click", "hover", "preview", "loading",
            "step", "card", "layout", "observer", "feedback", "email",
            "checkout", "whatsapp", "stripe", "online",
        ]

        for slug, apertura, prefix in guides:
            landing_path = ROOT / f"guias/{slug}/index.html"
            module_path = ROOT / f"guias/{slug}/modulo-1/index.html"
            self.assertTrue(landing_path.is_file(), slug)
            self.assertTrue(module_path.is_file(), f"{slug} modulo-1")
            landing = landing_path.read_text(encoding="utf-8")
            module1 = module_path.read_text(encoding="utf-8")
            self.assertIn(f'href="/guias/{slug}/"', hub)
            self.assertIn(f'<a class="guia-card-primary" href="/guias/{slug}/">Leer guía</a>', hub)
            self.assertNotIn(f'href="/guias/{slug}/modulo-1/"', hub)
            self.assertIn(f"/assets/editorial/{apertura}", hub)
            if slug != "habla-18-48-meses":
                self.assertIn(f"https://logopedavalencia.com/guias/{slug}/", sitemap)
                self.assertIn(f"https://logopedavalencia.com/guias/{slug}/modulo-1/", sitemap)
                self.assertIn(f"/guias/{slug}/", selector)
                self.assertNotIn("<svg", landing)
                # Las gráficas editoriales inline son el único SVG admitido en un Módulo 1.
                sin_graficas = re.sub(
                    r'<figure class="guia-grafica">.*?</figure>', "", module1, flags=re.S
                )
                self.assertNotIn("<svg", sin_graficas)
                self.assertNotIn("—", landing)
                self.assertNotIn("—", module1)
                self.assertIn(f"/assets/editorial/{apertura}", landing)
                self.assertIn(f"/assets/editorial/{apertura}", module1)
                if slug != "tartamudez":
                    self.assertIn("lv-secuencia", module1)
                    self.assertIn("data-lv-secuencia", module1)
                    self.assertIn("lv-cierre", module1)
                self.assertIn("<details", module1)
                self.assertIn("data-guia-gratis", landing)
                self.assertIn('href="#desbloquear"', landing)
                self.assertIn("Desbloquear gratis con tu correo", landing)
                self.assertNotIn("29 €", landing)
                self.assertNotIn(f"motivo=guia-{slug}", landing)
                self.assertNotIn("Avísame cuando salga la guía completa", landing)
                if slug != "tartamudez":
                    for i in range(1, 5):
                        name = f"{prefix}-paso-0{i}.webp"
                        self.assertTrue((editorial / name).is_file(), name)
                        self.assertIn(f"/assets/editorial/{name}", module1)
                for leak in leaks:
                    self.assertNotIn(leak, landing, leak)
                    self.assertNotIn(leak, module1, leak)
                for page_name, source in ((str(landing_path), landing), (str(module_path), module1)):
                    visible = re.sub(r"<[^>]+>", " ", source).lower()
                    for word in anglicismos:
                        self.assertNotIn(word, visible, f"{page_name}: {word}")
                for n in range(2, 7):
                    shell = (ROOT / f"guias/{slug}/modulo-{n}/index.html").read_text(encoding="utf-8")
                    self.assertIn("data-guia-locked", shell)
                    self.assertIn("El contenido completo no está en esta web pública", shell)
                    self.assertNotIn("<svg", shell)
                    for leak in leaks:
                        self.assertNotIn(leak, shell, leak)
            self.assertTrue((editorial / apertura).is_file(), apertura)

    def test_module_two_to_six_editorial_art_files_and_mobile_css(self):
        editorial = ROOT / "assets/editorial"
        css = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        names = [f"g{guide}-m{module}.webp" for guide in range(1, 7) for module in range(2, 7)]
        self.assertEqual(len(names), 30)
        payloads = []
        for name in names:
            path = editorial / name
            self.assertTrue(path.is_file(), name)
            size = path.stat().st_size
            self.assertGreater(size, 0, name)
            self.assertLess(size, 100 * 1024, f"{name}: {size} bytes")
            width, height = webp_dimensions(path)
            self.assertEqual((width, height), (1200, 840), name)
            payloads.append(path.read_bytes())
        self.assertEqual(len(set(payloads)), 30)

        self.assertIn(".lv-editorial-art", css)
        self.assertIn("max-width: 560px", css)
        self.assertIn("margin: 1.75rem auto", css)
        self.assertIn("max-height: 320px", css)
        self.assertIn("object-fit: contain", css)
        self.assertIn("border-radius: 0", css)
        self.assertIn("--paper: #fcfcf8;", css)
        self.assertIn("--line: #c8c8bf;", css)
        self.assertIn("--muted: #565650;", css)
        mobile = css.split("@media (max-width: 640px)", 2)[-1]
        self.assertIn(".lv-editorial-art", mobile)
        self.assertIn("margin: 1.25rem auto", mobile)
        self.assertIn("padding: 0.75rem", mobile)
        self.assertIn("max-width: 100%", mobile)
        self.assertIn("height: auto", mobile)
        self.assertIn("max-height: 210px", mobile)
        self.assertIn(".lv-apertura img", mobile)
        self.assertIn(".lv-secuencia-paso-img", mobile)
        self.assertNotRegex(css, r"\.lv-editorial-art[^{]*\{[^}]*border-left:")

    def test_opinion_form_contract_stays_private_until_module_six_unlocks(self):
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        css = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        self.assertIn("/opinion?slug=", script)
        self.assertIn('GUIDE_API + "/opinion"', script)
        self.assertIn('credentials: "include"', script)
        self.assertIn("¿Qué te ha parecido esta guía?", script)
        self.assertIn("Tu opinión me ayuda a mejorarla para otras familias. Te llevará menos de un minuto.", script)
        self.assertIn("1 · Poco útil", script)
        self.assertIn("5 · Muy útil", script)
        self.assertIn("¿Qué te ha resultado más útil?", script)
        self.assertIn("¿Qué mejorarías o echarías en falta?", script)
        self.assertIn("Autorizo a que se publique mi comentario de forma anónima como testimonio en la web.", script)
        self.assertIn("¿Quieres que revisemos vuestro caso en directo?", script)
        self.assertNotIn("¿Quieres que Laura revise", script)
        self.assertNotIn("con Laura", script)
        self.assertIn("Enviar opinión", script)
        self.assertIn("Actualizar opinión", script)
        self.assertIn("Gracias por compartir tu opinión. Puedes actualizarla cuando quieras.", script)
        self.assertIn("rating: rating", script)
        self.assertIn("Number.isInteger(rating)", script)
        self.assertIn('protectedModule() !== "modulo-6"', script)
        self.assertIn("mountOpinionForm()", script)
        opinion_copy = script.split("var OPINION_MAX", 1)[1].split("function showLockedState", 1)[0]
        self.assertNotIn("feedback", opinion_copy.lower())
        self.assertIn(".guia-opinion", css)
        self.assertIn("border-radius: 0", css)
        self.assertNotRegex(css, r"\.guia-opinion[^{]*\{[^}]*border-left:")
        slugs = [
            "habla-18-48-meses",
            "rotacismo-sonidos-dificiles",
            "deglucion-atipica-respiracion-oral",
            "tartamudez",
            "dislexia-lectoescritura",
            "familiares-ictus-afasia-disfagia",
            "voz-disfonia-fatiga-vocal",
            "lenguaje-infantil-comprension-tdl",
        ]
        for slug in slugs:
            module6 = (ROOT / f"guias/{slug}/modulo-6/index.html").read_text(encoding="utf-8")
            self.assertIn('data-lv-protected-module="modulo-6"', module6, slug)
            self.assertIn("data-guia-locked", module6, slug)
            self.assertNotIn("¿Qué te ha parecido esta guía?", module6, slug)
            self.assertNotIn("data-guia-opinion", module6, slug)
            self.assertIn('src="/assets/guias.js?v=20261225-gratis"', module6, slug)
            self.assertIn('href="/assets/guias.css?v=20261226-ficha-plana"', module6, slug)
            for other in range(2, 6):
                shell = (ROOT / f"guias/{slug}/modulo-{other}/index.html").read_text(encoding="utf-8")
                self.assertNotIn("data-guia-opinion", shell, f"{slug} modulo-{other}")

    def test_public_repo_does_not_publish_paid_module_art_copy(self):
        leaks = [
            "Cuchara llena",
            "Otra página",
            "¿Llegamos ya?",
            "PEER:",
            "CROWD:",
            "semana 1 · día",
            "lv_guia_habla_6w_v1_seed",
        ]
        public_roots = [
            ROOT / "guias",
            ROOT / "assets",
        ]
        scanned = []
        for folder in public_roots:
            for path in folder.rglob("*"):
                if path.suffix.lower() not in {".html", ".js", ".css", ".json", ".txt", ".md"}:
                    continue
                source = path.read_text(encoding="utf-8")
                scanned.append(str(path.relative_to(ROOT)))
                for leak in leaks:
                    self.assertNotIn(leak, source, f"{path.relative_to(ROOT)}: {leak}")
        self.assertTrue(scanned)
        for slug in [
            "habla-18-48-meses",
            "rotacismo-sonidos-dificiles",
            "deglucion-atipica-respiracion-oral",
            "tartamudez",
            "dislexia-lectoescritura",
            "familiares-ictus-afasia-disfagia",
        ]:
            for module in range(2, 7):
                source = (ROOT / f"guias/{slug}/modulo-{module}/index.html").read_text(encoding="utf-8")
                self.assertIn("data-guia-locked", source)
                self.assertIn("El contenido completo no está en esta web pública", source)
                self.assertNotIn(f"/assets/editorial/g{['habla-18-48-meses','rotacismo-sonidos-dificiles','deglucion-atipica-respiracion-oral','tartamudez','dislexia-lectoescritura','familiares-ictus-afasia-disfagia'].index(slug)+1}-m{module}.webp", source)

    def test_public_pages_never_show_waitlist_cta(self):
        leftovers = []
        for folder in (ROOT / "guias", ROOT / "assets"):
            for path in folder.rglob("*"):
                if path.suffix.lower() not in {".html", ".js"}:
                    continue
                source = path.read_text(encoding="utf-8")
                name = str(path.relative_to(ROOT))
                if "Avísame" in source:
                    leftovers.append(f"{name}: Avísame")
                if "WAITLIST_" in source:
                    leftovers.append(f"{name}: WAITLIST_")
                if "lista de espera" in source.lower():
                    leftovers.append(f"{name}: lista de espera")
                if "La guía completa abre en breve" in source:
                    leftovers.append(f"{name}: abre en breve")
        self.assertEqual(leftovers, [])


def webp_dimensions(path):
    data = path.read_bytes()
    if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        raise AssertionError(f"{path.name} is not a WebP file")
    chunk = data[12:16]
    if chunk == b"VP8X":
        width = 1 + int.from_bytes(data[24:27], "little")
        height = 1 + int.from_bytes(data[27:30], "little")
        return width, height
    if chunk == b"VP8 ":
        width = int.from_bytes(data[26:28], "little") & 0x3FFF
        height = int.from_bytes(data[28:30], "little") & 0x3FFF
        return width, height
    if chunk == b"VP8L":
        bits = int.from_bytes(data[21:25], "little")
        return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
    raise AssertionError(f"{path.name} has an unknown WebP chunk {chunk!r}")


class GuiaCardClickableTests(unittest.TestCase):
    def test_catalog_cards_use_stretched_primary_link(self):
        hub = (ROOT / "guias/index.html").read_text(encoding="utf-8")
        css = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        destinations = [
            "/guias/habla-18-48-meses/",
            "/guias/rotacismo-sonidos-dificiles/",
            "/guias/deglucion-atipica-respiracion-oral/",
            "/guias/tartamudez/",
            "/guias/dislexia-lectoescritura/",
            "/guias/familiares-ictus-afasia-disfagia/",
            "/guias/voz-disfonia-fatiga-vocal/",
            "/guias/lenguaje-infantil-comprension-tdl/",
        ]
        self.assertEqual(hub.count('data-guide-card='), 12)
        self.assertEqual(len(__import__("re").findall(r'class="guia-card(?:\s|")', hub)), 12)
        self.assertEqual(hub.count('class="guia-card-primary"'), 12)
        self.assertEqual(hub.count(">Leer guía</a>"), 12)
        self.assertEqual(hub.count(">Gratis</span>"), 0)
        self.assertEqual(hub.count("guia-tag-accent"), 0)
        self.assertNotIn("Abrir guía gratis", hub)
        self.assertNotIn("Empezar gratis", hub)
        for href in destinations:
            self.assertIn(
                f'<a class="guia-card-primary" href="{href}">Leer guía</a>',
                hub,
                href,
            )
            self.assertNotIn(f'{href}modulo-1/', hub, href)
        self.assertNotIn('<a href="/guias/habla-18-48-meses/">Leer guía</a>', hub)
        self.assertIn(".guia-card { position: relative; }", css)
        self.assertIn(".guia-card:has(.guia-card-primary) { cursor: pointer; }", css)
        self.assertRegex(
            css,
            r"\.guia-card-primary::after\s*\{[^}]*content:\s*\"\";[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*z-index:\s*1;",
        )
        self.assertRegex(
            css,
            r"\.guia-card-actions a:not\(\.guia-card-primary\)\s*\{[^}]*position:\s*relative;[^}]*z-index:\s*2;",
        )
        self.assertIn(".guia-card:has(.guia-card-primary:focus-visible)", css)
        self.assertIn(".lv-guias .guia-card-primary:focus-visible { outline: none; }", css)
        self.assertIn("border-radius: 0", css)
        self.assertIn("#30302e", css)
        self.assertIn("#fcfcf8", css)
        self.assertIn("#d99b00", css)

    def test_other_guide_cards_are_already_full_links(self):
        module_pages = [
            "guias/habla-18-48-meses/index.html",
            "guias/rotacismo-sonidos-dificiles/index.html",
            "guias/deglucion-atipica-respiracion-oral/index.html",
            "guias/tartamudez/index.html",
            "guias/dislexia-lectoescritura/index.html",
            "guias/familiares-ictus-afasia-disfagia/index.html",
        ]
        for name in module_pages:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('<a class="guia-module-card', source, name)
            self.assertNotIn('<article class="guia-card"', source, name)
            self.assertNotIn('<div class="guia-card"', source, name)
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("guia-card", home)
        self.assertNotIn("guia-icon-btn", home)


    def test_guides_have_no_recordatorio_reto_or_duplicate_card_titles(self):
        import re
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        css = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        self.assertNotIn("setupChallenge", script)
        self.assertNotIn("RETO_KEY", script)
        self.assertIn("hideLockedShellChrome", script)
        self.assertIn("rebuildUnlockedRail", script)
        self.assertIn("data-lv-print", script)
        self.assertNotIn(".guia-reto {", css)
        for path in sorted((ROOT / "guias").glob("*/modulo-1/index.html")):
            source = path.read_text(encoding="utf-8")
            self.assertNotIn("data-guia-reto", source, str(path))
            self.assertNotIn("data-guia-racha", source, str(path))
            for m in re.finditer(r'<p class="lv-card-eyebrow">([^<]+)</p>\s*<h3>([^<]+)</h3>', source):
                self.assertNotEqual(m.group(1).strip().lower(), m.group(2).strip().lower(), f"Duplicate card title in {path}: {m.group(1)}")


    def test_selector_result_has_one_direct_cta_and_no_gratis(self):
        selector = (ROOT / "assets/ayuda-selector.js").read_text(encoding="utf-8")
        self.assertEqual(selector.count("ctaHref:"), 17)
        self.assertEqual(selector.count("ctaLabel:"), 17)
        self.assertIn("var SELECTOR_RESULTS =", selector)
        for slug in (
            "habla-18-48-meses",
            "lenguaje-infantil-comprension-tdl",
            "tartamudez",
            "rotacismo-sonidos-dificiles",
            "deglucion-atipica-respiracion-oral",
            "dislexia-lectoescritura",
            "voz-disfonia-fatiga-vocal",
            "familiares-ictus-afasia-disfagia",
        ):
            landing = (ROOT / "guias" / slug / "index.html").read_text(encoding="utf-8")
            hero = landing.split('<section class="guia-hero">', 1)[1].split("</section>", 1)[0]
            self.assertNotIn("Soy Laura Vidal", hero, slug)
            self.assertNotIn("46599", hero, slug)
            self.assertNotIn("Vista previa", landing, slug)
            self.assertNotIn("Soy Laura Vidal", landing.split("</head>", 1)[0], slug)
            module1 = (ROOT / "guias" / slug / "modulo-1/index.html").read_text(encoding="utf-8")
            self.assertNotIn("Soy Laura Vidal", module1, slug)

GUIDE_SLUGS = [
    "habla-18-48-meses",
    "lenguaje-infantil-comprension-tdl",
    "tartamudez",
    "rotacismo-sonidos-dificiles",
    "deglucion-atipica-respiracion-oral",
    "dislexia-lectoescritura",
    "disfonia-infantil",
    "voz-disfonia-fatiga-vocal",
    "tartamudez-adultos",
    "pronunciacion-adultos",
    "deglucion-adultos",
    "familiares-ictus-afasia-disfagia",
]


class GuiasIndexingTests(unittest.TestCase):
    def test_public_guide_covers_and_module_one_are_indexable_and_in_sitemap(self):
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        hub = (ROOT / "guias/index.html").read_text(encoding="utf-8")
        self.assertNotIn("noindex", hub)
        self.assertNotIn('name="robots"', hub)
        self.assertIn("<loc>https://logopedavalencia.com/guias/</loc>", sitemap)
        self.assertEqual(len(GUIDE_SLUGS), 12)
        for slug in GUIDE_SLUGS:
            for rel, url in (
                ("index.html", f"https://logopedavalencia.com/guias/{slug}/"),
                ("modulo-1/index.html", f"https://logopedavalencia.com/guias/{slug}/modulo-1/"),
            ):
                source = (ROOT / f"guias/{slug}/{rel}").read_text(encoding="utf-8")
                self.assertNotIn("noindex", source, url)
                self.assertNotIn('name="robots"', source, url)
                self.assertEqual(
                    source.count(f'<link rel="canonical" href="{url}">'),
                    1,
                    url,
                )
                self.assertEqual(sitemap.count(f"<loc>{url}</loc>"), 1, url)

    def test_locked_modules_printables_and_advice_stay_noindex_and_out_of_sitemap(self):
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        for slug in GUIDE_SLUGS:
            private = [f"guias/{slug}/modulo-{n}/index.html" for n in range(2, 7)]
            private.append(f"guias/{slug}/imprimibles/index.html")
            for name in private:
                source = (ROOT / name).read_text(encoding="utf-8")
                self.assertIn(
                    '<meta name="robots" content="noindex, nofollow">',
                    source,
                    name,
                )
                url = "https://logopedavalencia.com/" + name[: -len("index.html")]
                self.assertNotIn(url, sitemap, name)
        advice = (ROOT / "guias/asesoria-personalizada/index.html").read_text(encoding="utf-8")
        self.assertIn('<meta name="robots" content="noindex, nofollow">', advice)
        for marker in ("/modulo-2/", "/modulo-3/", "/modulo-4/", "/modulo-5/", "/modulo-6/", "/imprimibles/"):
            self.assertNotIn(marker, sitemap, marker)



class GuiasMarkPerModuleTests(unittest.TestCase):
    def test_each_module_1_has_two_or_three_balanced_marks(self):
        self.assertEqual(len(GUIDE_SLUGS), 12)
        for slug in GUIDE_SLUGS:
            name = f"guias/{slug}/modulo-1/index.html"
            source = (ROOT / name).read_text(encoding="utf-8")
            opens = source.count("<mark>")
            closes = source.count("</mark>")
            self.assertEqual(opens, closes, name)
            self.assertGreaterEqual(opens, 2, name)
            self.assertLessEqual(opens, 3, name)
            depth = 0
            for token in re.finditer(r"</?mark>", source):
                depth += -1 if token.group(0).startswith("</") else 1
                self.assertIn(depth, (0, 1), name)
            self.assertEqual(depth, 0, name)
            self.assertIn('href="/assets/guias.css?v=20261226-ficha-plana"', source, name)
            # The first highlight must appear early in the reading flow.
            article = source.find('<article class="guia-reader">')
            pager = source.find('guia-pager')
            first = source.find("<mark>")
            self.assertGreater(article, -1, name)
            self.assertGreater(pager, article, name)
            self.assertLess((first - article) / (pager - article), 0.25, name)

    def test_guide_covers_have_no_editorial_marks(self):
        for slug in GUIDE_SLUGS:
            name = f"guias/{slug}/index.html"
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertNotIn("<mark", source, name)




class GuiasGraficasV3Tests(unittest.TestCase):
    EXPECTED_WEBPS = [
        "tartamudez-m1-cremallera.webp",
        "tdl-m3-ganchos.webp",
        "dislexia-m3-silabas.webp",
        "voz-m1-mecanismo.webp",
        "deglucion-m4-paladar.webp",
        "habla-m1-pausa.webp",
        "rotacismo-m1-tiempos.webp",
        "afasia-m2-puentes.webp",
        "voz-m4-descanso.webp",
        "tdl-m2-una-orden.webp",
        "tartamudez-adultos-m2-ciclo.webp",
        "pronunciacion-adultos-m2-umbral.webp",
        "deglucion-adultos-m2-capas.webp",
        "disfonia-infantil-m2-zona.webp",
        "habla-m2-turnos.webp",
        "rotacismo-m2-escalera.webp",
    ]

    def test_v3_editorial_graphics_assets_and_m1_figures(self):
        folder = ROOT / "assets/img/guias-graficas"
        for name in self.EXPECTED_WEBPS:
            path = folder / name
            self.assertTrue(path.is_file(), name)
            size = path.stat().st_size
            self.assertGreater(size, 10 * 1024, name)
            self.assertLess(size, 160 * 1024, f"{name}: {size} bytes")
            self.assertEqual(webp_dimensions(path), (1320, 840), name)

        css = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        self.assertIn(".guia-grafica img", css)
        self.assertIn("width: 100%;", css)
        self.assertIn("height: auto;", css)

        m1_expected = {
            "guias/habla-18-48-meses/modulo-1/index.html": "habla-m1-pausa.webp",
            "guias/tartamudez/modulo-1/index.html": "tartamudez-m1-cremallera.webp",
            "guias/rotacismo-sonidos-dificiles/modulo-1/index.html": "rotacismo-m1-tiempos.webp",
            "guias/voz-disfonia-fatiga-vocal/modulo-1/index.html": "voz-m1-mecanismo.webp",
        }
        for rel, webp in m1_expected.items():
            html = (ROOT / rel).read_text(encoding="utf-8")
            m = re.search(r'<figure class="guia-grafica">(.*?)</figure>', html, re.S)
            self.assertIsNotNone(m, rel)
            block = m.group(1)
            self.assertIn(f'/assets/img/guias-graficas/{webp}', block, rel)
            self.assertIn('width="1320" height="840"', block, rel)
            self.assertIn("<figcaption>", block, rel)
            self.assertNotIn("<svg", block, rel)


class GuiasModulo1GraficaPropiaTests(unittest.TestCase):
    """Los 12 Módulos 1 públicos (el gancho gratuito) llevan una gráfica editorial propia."""

    M1_GRAFICAS = {
        "tartamudez": "tartamudez-m1-cremallera.webp",
        "dislexia-lectoescritura": "dislexia-m1-dos-rutas.webp",
        "lenguaje-infantil-comprension-tdl": "tdl-m1-iceberg.webp",
        "habla-18-48-meses": "habla-m1-pausa.webp",
        "rotacismo-sonidos-dificiles": "rotacismo-m1-tiempos.webp",
        "voz-disfonia-fatiga-vocal": "voz-m1-mecanismo.webp",
        "deglucion-atipica-respiracion-oral": "deglucion-m1-nariz.webp",
        "familiares-ictus-afasia-disfagia": "afasia-m1-archivo.webp",
        "disfonia-infantil": "disfonia-infantil-m1.webp",
        "tartamudez-adultos": "tartamudez-adultos-m1.webp",
        "pronunciacion-adultos": "pronunciacion-adultos-m1.webp",
        "deglucion-adultos": "deglucion-adultos-m1.webp",
    }

    def test_twelve_module_1_pages_have_their_own_graphic(self):
        self.assertEqual(len(self.M1_GRAFICAS), 12)
        self.assertEqual(sorted(self.M1_GRAFICAS), sorted(GUIDE_SLUGS))
        self.assertEqual(len(set(self.M1_GRAFICAS.values())), 12, "gráfica repetida entre Módulos 1")
        folder = ROOT / "assets/img/guias-graficas"
        for slug, webp in self.M1_GRAFICAS.items():
            rel = f"guias/{slug}/modulo-1/index.html"
            html = (ROOT / rel).read_text(encoding="utf-8")
            figures = re.findall(r'<figure class="guia-grafica">(.*?)</figure>', html, re.S)
            self.assertEqual(len(figures), 1, rel)
            block = figures[0]
            self.assertIn(f'src="/assets/img/guias-graficas/{webp}"', block, rel)
            self.assertIn('width="1320" height="840"', block, rel)
            self.assertRegex(block, r'alt="[^"]{20,}"', rel)
            self.assertIn("<figcaption>", block, rel)
            self.assertNotIn("<svg", block, rel)
            path = folder / webp
            self.assertTrue(path.is_file(), webp)
            self.assertEqual(webp_dimensions(path), (1320, 840), webp)
            self.assertGreater(path.stat().st_size, 10 * 1024, webp)
            self.assertLess(path.stat().st_size, 160 * 1024, webp)

    def test_module_1_graphic_is_not_reused_in_another_public_module_of_same_guide(self):
        for slug, webp in self.M1_GRAFICAS.items():
            for page in sorted((ROOT / "guias" / slug).rglob("index.html")):
                if page.parent.name == "modulo-1":
                    continue
                html = page.read_text(encoding="utf-8")
                self.assertNotIn(f"guias-graficas/{webp}", html, f"{webp} repetida en {page.relative_to(ROOT)}")


if __name__ == "__main__":
    unittest.main()


class ResumenImprimibleA4Tests(unittest.TestCase):
    GUIAS = [
        "habla-18-48-meses",
        "lenguaje-infantil-comprension-tdl",
        "tartamudez",
        "rotacismo-sonidos-dificiles",
        "deglucion-atipica-respiracion-oral",
        "dislexia-lectoescritura",
        "disfonia-infantil",
        "voz-disfonia-fatiga-vocal",
        "tartamudez-adultos",
        "pronunciacion-adultos",
        "deglucion-adultos",
        "familiares-ictus-afasia-disfagia",
    ]

    def test_eight_printable_a4_pdfs_exist_and_are_single_page_pdfs(self):
        folder = ROOT / "assets/descargas/guias"
        found = sorted(p.name for p in folder.glob("*-resumen-a4.pdf"))
        self.assertEqual(found, sorted(f"{slug}-resumen-a4.pdf" for slug in self.GUIAS))
        for slug in self.GUIAS:
            pdf = folder / f"{slug}-resumen-a4.pdf"
            data = pdf.read_bytes()
            self.assertTrue(data.startswith(b"%PDF-"), pdf.name)
            self.assertLess(len(data), 1_500_000, pdf.name)
            self.assertEqual(len(re.findall(rb"/Type\s*/Page[^s]", data)), 1, pdf.name)

    def test_each_module_one_links_its_own_printable_without_broken_links(self):
        for slug in self.GUIAS:
            page = ROOT / f"guias/{slug}/modulo-1/index.html"
            source = page.read_text(encoding="utf-8")
            href = f"/assets/descargas/guias/{slug}-resumen-a4.pdf"
            self.assertEqual(source.count("data-lv-resumen-a4"), 1, slug)
            block = source.split("data-lv-resumen-a4", 1)[1].split("</section>", 1)[0]
            self.assertIn(f'href="{href}"', block, slug)
            self.assertIn("download", block, slug)
            self.assertIn('target="_blank" rel="noopener"', block, slug)
            self.assertIn("Resumen imprimible A4", block, slug)
            self.assertIn("Te he preparado", block, slug)
            self.assertIn("Descarga la ficha en PDF", block, slug)
            self.assertNotIn("cole.", block, slug)
            visible = re.sub(r"<[^>]+>", " ", block).lower()
            for anglicismo in ["one-pager", "onepager", "cheat sheet", "checklist", "download"]:
                self.assertNotIn(anglicismo, visible, f"{slug}: {anglicismo}")
            # El bloque va antes del cierre del módulo, sin recargar la portada.
            self.assertLess(source.index("data-lv-resumen-a4"), source.index('class="guia-complete'), slug)
            for link in re.findall(r'href="(/assets/descargas/[^"]+)"', source):
                self.assertTrue((ROOT / link.lstrip("/")).is_file(), f"{slug}: {link}")
            for other in self.GUIAS:
                if other != slug:
                    self.assertNotIn(f"/assets/descargas/guias/{other}-resumen-a4.pdf", source, slug)
