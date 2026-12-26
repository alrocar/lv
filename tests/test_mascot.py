from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
MASCOT_MARK = "/assets/mascot/"
LIBRARY = sorted((ROOT / "assets/mascot").glob("buho-*.webp"))


def html_pages(base: Path, skip_preview: bool = True):
    for path in sorted(base.rglob("*.html")):
        parts = set(path.relative_to(base).parts)
        if parts & {".git", "tools", "tests", "docs", "node_modules"}:
            continue
        if skip_preview and "_preview" in path.parts:
            continue
        yield path


class MascotPlacementTests(unittest.TestCase):
    def test_library_keeps_twenty_two_owl_illustrations(self):
        self.assertEqual(len(LIBRARY), 22)
        for path in LIBRARY:
            self.assertGreater(path.stat().st_size, 0, path.name)

    def test_no_html_page_has_more_than_one_mascot(self):
        pages = list(html_pages(ROOT))
        preview = ROOT / "_preview"
        if preview.is_dir():
            pages.extend(html_pages(preview, skip_preview=False))
        offenders = []
        for path in pages:
            count = path.read_text(encoding="utf-8").count(MASCOT_MARK)
            if count > 1:
                offenders.append(f"{path.relative_to(ROOT)}: {count}")
        self.assertEqual(offenders, [])

    def test_key_pages_keep_one_owl_next_to_the_primary_cta(self):
        expected = {
            "index.html": "buho-telefono.webp",
            "guias/index.html": "buho-pensando.webp",
            "guias/habla-18-48-meses/index.html": "buho-saludo.webp",
            "guias/habla-18-48-meses/modulo-1/index.html": "buho-celebrando.webp",
            "guias/habla-18-48-meses/modulo-2/index.html": "buho-bano.webp",
            "guias/habla-18-48-meses/modulo-3/index.html": "buho-cuento.webp",
            "guias/habla-18-48-meses/modulo-4/index.html": "buho-escuchando.webp",
            "guias/habla-18-48-meses/modulo-5/index.html": "buho-bilinguismo.webp",
            "guias/habla-18-48-meses/modulo-6/index.html": "buho-senales.webp",
            "guias/habla-18-48-meses/imprimibles/index.html": "buho-notas.webp",
            "logopeda-infantil-valencia/index.html": "buho-saludo.webp",
            "dislalia/index.html": "buho-dislalia.webp",
            "que-es-la-dislexia/index.html": "buho-dislexia.webp",
            "deglucion/index.html": "buho-deglucion.webp",
            "tartamudez-2/index.html": "buho-tartamudez.webp",
            "dano-cerebral-ictus/index.html": "buho-ictus.webp",
            "logopeda-voz/index.html": "buho-voz.webp",
            "logopeda-online/index.html": "buho-online.webp",
            "blog/index.html": "buho-notas.webp",
            "glosario/index.html": "buho-leyendo.webp",
        }
        for name, owl in expected.items():
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertEqual(source.count(MASCOT_MARK), 1, name)
            self.assertIn(owl, source, name)
            self.assertIn("lv-owl-cta", source, name)
        for path in (ROOT / "glosario").glob("*/index.html"):
            source = path.read_text(encoding="utf-8")
            self.assertEqual(source.count(MASCOT_MARK), 1, path.name)
            self.assertIn("buho-leyendo.webp", source, path.name)
            self.assertIn("lv-owl-cta", source, path.name)

    def test_guides_stay_noindex_and_public_urls_enter_sitemap(self):
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertIn("https://logopedavalencia.com/guias/</loc>", sitemap)
        self.assertIn("/guias/habla-18-48-meses/", sitemap)
        hub = (ROOT / "guias/index.html").read_text(encoding="utf-8")
        self.assertNotIn('name="robots"', hub)
        for name in [
            "guias/habla-18-48-meses/index.html",
            "guias/habla-18-48-meses/modulo-1/index.html",
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertNotIn("noindex", source, name)
            self.assertNotIn('name="robots"', source, name)
        for name in [
            "guias/habla-18-48-meses/modulo-2/index.html",
            "guias/habla-18-48-meses/imprimibles/index.html",
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('<meta name="robots" content="noindex, nofollow">', source, name)


if __name__ == "__main__":
    unittest.main()
