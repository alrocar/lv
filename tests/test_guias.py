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


if __name__ == "__main__":
    unittest.main()
