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
]
PAID_SHELLS = GUIDE_PAGES[3:]
FORBIDDEN = [
    "primera visita gratuita",
    "cerca de la eliana",
    "cerca de l'eliana",
    "cerca de l’eliana",
    "dni",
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
        self.assertNotIn("Cuchara llena", module2)
        self.assertNotIn("Otra página", module2)
        self.assertNotIn("¿Llegamos ya?", module2)
        for name in PAID_SHELLS:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('data-guide="habla-18-48-meses"', source, name)
            self.assertIn("data-guia-locked", source, name)
            self.assertIn("Desbloquear guía completa (39 €)", source, name)
            self.assertIn("¿Ya compraste? Accede con tu email", source, name)
            self.assertIn('data-guia-checkout', source, name)
            self.assertIn('data-guia-magic', source, name)

    def test_shared_js_implements_paywall_contract(self):
        script = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        self.assertIn('/api/guias', script)
        self.assertIn("/content?guide=", script)
        self.assertIn('credentials: "include"', script)
        self.assertIn("/checkout", script)
        self.assertIn("/magic-link", script)
        self.assertIn("checkoutUrl", script)
        self.assertIn("Desbloqueado", script)

    def test_module1_has_light_gamification_and_complete_guide_mentions_sticker_board(self):
        module1 = (ROOT / "guias/habla-18-48-meses/modulo-1/index.html").read_text(encoding="utf-8")
        self.assertIn("Marcar módulo como completado", module1)
        self.assertIn("¿Qué responderías en esta situación?", module1)
        self.assertEqual(module1.count("data-guia-quiz="), 3)
        self.assertIn("data-guia-racha", module1)
        self.assertIn("data-guia-reto-refuerzo", module1)
        landing = (ROOT / "guias/habla-18-48-meses/index.html").read_text(encoding="utf-8")
        module2 = (ROOT / "guias/habla-18-48-meses/modulo-2/index.html").read_text(encoding="utf-8")
        for source in (landing, module2):
            self.assertIn("tablero imprimible A4 de pegatinas o estrellas", source)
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


if __name__ == "__main__":
    unittest.main()
