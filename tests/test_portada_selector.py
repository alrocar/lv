from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
SELECTOR_JS = ROOT / "assets/ayuda-selector.js"
HOME = ROOT / "index.html"
GUIDE_HUB = ROOT / "guias/index.html"

SYMPTOM_IDS = [
    "bebe-habla",
    "bebe-entiende",
    "bebe-tartamudez",
    "bebe-masticacion",
    "bebe-lectura",
    "bebe-otro",
    "nino-pronunciacion",
    "nino-lenguaje",
    "nino-tartamudez",
    "nino-lectura",
    "nino-deglucion",
    "nino-voz",
    "nino-otro",
    "adulto-tartamudez",
    "adulto-lenguaje",
    "adulto-voz",
    "adulto-pronunciacion",
    "adulto-deglucion",
    "adulto-neuro",
    "adulto-otro",
    "familiar-afasia",
    "familiar-disartria",
    "familiar-disfagia",
    "familiar-memoria",
    "familiar-otro",
    "bebe-consulta",
]
ASK_IDS = {"bebe-habla", "bebe-entiende"}
HREF_RE = re.compile(
    r"""(?:primaryHref|guideHref|pageHref|glossaryHref):\s*["']([^"']+)["']"""
)
GENERIC_DEAD_ENDS = [
    "puedo ayudarte.",
    "esta guía todavía está en preparación. mientras tanto, está la página",
]


def resolve_internal(href: str) -> Path:
    path = href.split("#", 1)[0].split("?", 1)[0]
    if path == "/":
        return ROOT / "index.html"
    relative = path.lstrip("/")
    candidate = ROOT / relative
    if path.endswith("/"):
        return candidate / "index.html"
    if candidate.is_file():
        return candidate
    return candidate / "index.html"


class PortadaSelectorTests(unittest.TestCase):
    def test_homepage_reviews_use_regular_weight(self):
        home = HOME.read_text(encoding="utf-8")
        identity = (ROOT / "assets/identity.css").read_text(encoding="utf-8")
        home_css = (ROOT / "assets/home.css").read_text(encoding="utf-8")
        interiors = (ROOT / "assets/interiors.css").read_text(encoding="utf-8")

        self.assertEqual(home.count("<blockquote>"), 3)
        self.assertNotIn("<blockquote><strong>", home)
        self.assertNotRegex(home, r"<blockquote>[^<]*<(strong|b)>")
        self.assertIn("font-weight: 400", identity)
        self.assertIn(
            ".option-identity .review-grid blockquote { font-family: Arial, Helvetica, sans-serif; font-weight: 400;",
            identity,
        )
        self.assertNotIn(
            ".option-identity blockquote { font-family: 'Work Sans'",
            identity,
        )
        self.assertIn("blockquote{font:400 25px/1.5 Arial,Helvetica,sans-serif;", home_css)
        self.assertIn("font-weight:400", interiors)
        self.assertIn(".lv-interior .lv-review-list blockquote{", interiors)

    def test_homepage_hero_keeps_one_modality_line_and_ctas(self):
        home = HOME.read_text(encoding="utf-8")
        self.assertIn(
            "Soy logopeda. Atiendo en consulta a familias de La Pobla de Vallbona, L’Eliana y San Antonio de Benagéber, y también por videollamada.",
            home,
        )
        self.assertIn('class="lv-hero-card"', home)
        self.assertIn("Logopeda en La Pobla de Vallbona.", home)
        self.assertNotIn("Soy logopeda en La Pobla de Vallbona.", home)
        self.assertNotIn("Soy logopeda en La Pobla de Vallbona (Valencia).", home)
        self.assertIn("Colegiada 46599 (COLCV)", home)
        self.assertIn("Consulta y videollamada", home)
        self.assertNotIn("Soy Laura Vidal Pastor. Atiendo en consulta", home)
        self.assertNotIn('portrait-caption">Laura Vidal Pastor', home)
        self.assertNotIn('class="lv-modality-choice"', home)
        self.assertIn("Escríbeme por WhatsApp", home)
        self.assertIn("Prefiero llamar", home)
        self.assertIn("¿Para quién buscas ayuda?", home)

    def test_every_selector_branch_has_real_pages_and_useful_copy(self):
        script = SELECTOR_JS.read_text(encoding="utf-8")
        home = HOME.read_text(encoding="utf-8")
        hub = GUIDE_HUB.read_text(encoding="utf-8")
        hub_ids = set(re.findall(r'\bid="([^"]+)"', hub))

        for symptom_id in SYMPTOM_IDS:
            self.assertIn(f'"{symptom_id}":', script, symptom_id)
            if symptom_id != "bebe-consulta":
                self.assertIn(f'data-guia-symptom="{symptom_id}"', home, symptom_id)
                self.assertIn(f'data-guia-symptom="{symptom_id}"', hub, symptom_id)

        for ask_id in ASK_IDS:
            self.assertIn(f'data-guia-symptom="{ask_id}" data-guia-ask="habla"', home)
            self.assertIn(f'data-guia-symptom="{ask_id}" data-guia-ask="habla"', hub)

        block = script.split("var SELECTOR_RESULTS = {", 1)[1].split("};", 1)[0]
        entries = re.findall(r'"([^"]+)":\s*\{(.*?)\n    \}', block, flags=re.S)
        found_ids = [entry_id for entry_id, _ in entries]
        self.assertEqual(sorted(found_ids), sorted(SYMPTOM_IDS))

        missing = []
        poor = []
        for entry_id, body in entries:
            text_match = re.search(r'text:\s*"([^"]+)"', body)
            self.assertIsNotNone(text_match, entry_id)
            text = text_match.group(1)
            if len(text) < 80:
                poor.append(f"{entry_id}: texto corto")
            lowered = text.lower()
            for phrase in GENERIC_DEAD_ENDS:
                if phrase in lowered:
                    poor.append(f"{entry_id}: {phrase}")
            hrefs = HREF_RE.findall(body)
            self.assertTrue(hrefs, entry_id)
            internal = [href for href in hrefs if href.startswith("/")]
            self.assertTrue(internal, entry_id)
            if entry_id in {"bebe-habla", "bebe-entiende", "bebe-consulta"}:
                self.assertTrue(
                    any(href.startswith("/guias/habla-18-48-meses/") for href in internal),
                    entry_id,
                )
            elif entry_id.endswith("-otro"):
                self.assertTrue(
                    any(href.startswith("/guias/") or href.startswith("/glosario/") for href in internal),
                    entry_id,
                )
            else:
                self.assertTrue(
                    any(href.startswith("/guias/") for href in internal),
                    f"{entry_id} no redirige a una guía",
                )
            for href in internal:
                target = resolve_internal(href)
                if not target.is_file():
                    missing.append(f"{entry_id}: {href} -> {target.relative_to(ROOT)}")
                    continue
                if "#" in href:
                    fragment = href.split("#", 1)[1]
                    if fragment not in hub_ids:
                        missing.append(f"{entry_id}: falta #{fragment} en /guias/")
        self.assertEqual(missing, [])
        self.assertEqual(poor, [])
        self.assertIn("Escribirme con este caso", script)
        self.assertIn("/contacto/", script)
        self.assertIn("setupCatalogHash", (ROOT / "assets/guias.js").read_text(encoding="utf-8"))

    def test_guides_share_homepage_washed_black_and_mustard_bar(self):
        guias = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        identity = (ROOT / "assets/identity.css").read_text(encoding="utf-8")
        selector = (ROOT / "assets/ayuda-selector.css").read_text(encoding="utf-8")
        self.assertIn("--ink: #30302e;", identity)
        self.assertIn("--guia-ink: #30302e;", guias)
        self.assertIn("--yellow-shadow: #d99b00;", identity)
        self.assertNotRegex(guias, r"#111111|#000000|#000\b|#111\b")
        self.assertNotRegex(selector, r"#111111|#000000|#000\b|#111\b")
        self.assertIn(".lv-atajo-label {", guias)
        self.assertIn("border-bottom: 7px solid #d99b00;", guias)
        self.assertIn(".lv-card-accent .lv-card-eyebrow {", guias)
        self.assertIn('.lv-onepager-head::before {', guias)
        self.assertNotIn("border-top: 4px solid #F2B705;", guias.split(".lv-onepager {", 1)[1][:180])


if __name__ == "__main__":
    unittest.main()
