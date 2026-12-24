from pathlib import Path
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
            self.assertNotIn("/guias/", (ROOT / "sitemap.xml").read_text(encoding="utf-8"))

    def test_guides_are_absent_from_homepage_main_menu(self):
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertNotIn('href="/guias/"', home)
        self.assertNotIn(">Guías</a>", home)

    def test_forbidden_policy_phrases_are_absent(self):
        for name in GUIDE_PAGES:
            lowered = (ROOT / name).read_text(encoding="utf-8").lower()
            for phrase in FORBIDDEN:
                self.assertNotIn(phrase, lowered, f"{name}: {phrase}")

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
            self.assertIn("Desbloquear guía completa · 29 €", source, name)
            self.assertIn("¿Ya la tienes o tienes acceso de prueba? Entra con tu correo", source, name)
            self.assertIn("data-guia-checkout", source, name)
            self.assertIn("data-guia-magic", source, name)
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
        self.assertNotIn("/magic-link", script)
        self.assertNotIn("/content?guide=", script)

    def test_guide_pages_cache_bust_unlocked_script(self):
        for name in GUIDE_PAGES:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('src="/assets/guias.js?v=20261224-unlocked"', source, name)
            self.assertNotIn("20261224-magiclink", source, name)

    def test_landing_has_launch_pricing_need_copy_and_us_references(self):
        landing = (ROOT / "guias/habla-18-48-meses/index.html").read_text(encoding="utf-8")
        self.assertIn("29 €", landing)
        self.assertIn("39 €", landing)
        self.assertIn("pago único", landing)
        self.assertIn("acceso de por vida", landing)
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
        self.assertIn("data-guia-checkout", landing)
        self.assertIn("data-guia-magic", landing)
        self.assertIn("data-lv-compra-banner", landing)
        self.assertIn("tablero imprimible A4 de pegatinas o estrellas", landing)

    def test_hub_uses_step_by_step_selector_and_collapsed_catalog(self):
        hub = (ROOT / "guias/index.html").read_text(encoding="utf-8")
        self.assertIn("data-guia-selector", hub)
        self.assertIn("¿Para quién buscas ayuda?", hub)
        self.assertIn("Peque de 18 meses a 4 años", hub)
        self.assertIn("Niño/a de 4 a 8 años", hub)
        self.assertIn("Adulto o familiar (ictus, voz)", hub)
        self.assertIn("Dice pocas palabras o aún no junta frases", hub)
        self.assertIn("No se le entiende bien al hablar", hub)
        self.assertIn("Se atasca o repite sílabas al empezar a hablar", hub)
        self.assertIn("No le sale la R o cambia sonidos", hub)
        self.assertIn("Respira por la boca / nos lo dijo el ortodoncista", hub)
        self.assertIn("Le cuesta leer o confunde letras", hub)
        self.assertIn("Tras un ictus le cuesta hablar o tragar", hub)
        self.assertIn("Se queda afónico/a o fuerza la voz", hub)
        self.assertIn("← Cambiar", hub)
        self.assertIn("Ver todo el catálogo de guías", hub)
        self.assertIn("<details class=\"guia-catalog-fold\">", hub)
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        self.assertIn("Empezar Módulo 1 gratis", script)
        self.assertIn("Desbloquear guía completa · 29 €", script)
        self.assertIn("Hablar con Laura sin compromiso", script)

    def test_module1_has_light_gamification_and_complete_guide_mentions_sticker_board(self):
        module1 = (ROOT / "guias/habla-18-48-meses/modulo-1/index.html").read_text(encoding="utf-8")
        self.assertIn("Marcar módulo como completado", module1)
        self.assertIn("¿Qué responderías en esta situación?", module1)
        self.assertEqual(module1.count("data-guia-quiz="), 3)
        self.assertIn("data-guia-racha", module1)
        self.assertIn("data-guia-reto-refuerzo", module1)
        landing = (ROOT / "guias/habla-18-48-meses/index.html").read_text(encoding="utf-8")
        self.assertIn("tablero imprimible A4 de pegatinas o estrellas", landing)
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        self.assertIn("lv_guia_habla_progreso", script)
        self.assertIn("Completado", script)
        self.assertIn("data-guia-nav-toggle", module1)
        self.assertIn("Módulos", module1)
        css = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        self.assertNotIn("box-shadow: 8px 8px 0 #a58000", css)
        self.assertNotIn("2px solid #30302e", css)
        self.assertIn("#f8f8f6", css)
        self.assertIn("max-width: 720px", css)
        self.assertIn("#f2b705", css)
        self.assertIn("rgba(217, 155, 0, 0.45)", css)
        self.assertIn("guia-module-card.is-start", css)
        self.assertIn("guia-icon-btn.is-locked", css)
        self.assertIn("border-left-color: var(--guia-bar)", css)
        self.assertNotIn("border-radius: 12px", css)
        self.assertNotIn("border-radius: 10px", css)
        self.assertIn("guia-module-card is-start", landing)
        self.assertIn("guia-rail-badge", module1)
        self.assertIn("@media print", css)


if __name__ == "__main__":
    unittest.main()
