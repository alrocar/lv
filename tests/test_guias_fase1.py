from pathlib import Path
import json
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]

PUBLIC_GUIDE_URLS = [
    "https://logopedavalencia.com/guias/",
    "https://logopedavalencia.com/guias/habla-18-48-meses/",
    "https://logopedavalencia.com/guias/habla-18-48-meses/modulo-1/",
    "https://logopedavalencia.com/guias/rotacismo-sonidos-dificiles/",
    "https://logopedavalencia.com/guias/rotacismo-sonidos-dificiles/modulo-1/",
    "https://logopedavalencia.com/guias/deglucion-atipica-respiracion-oral/",
    "https://logopedavalencia.com/guias/deglucion-atipica-respiracion-oral/modulo-1/",
    "https://logopedavalencia.com/guias/tartamudez/",
    "https://logopedavalencia.com/guias/tartamudez/modulo-1/",
    "https://logopedavalencia.com/guias/dislexia-lectoescritura/",
    "https://logopedavalencia.com/guias/dislexia-lectoescritura/modulo-1/",
    "https://logopedavalencia.com/guias/familiares-ictus-afasia-disfagia/",
    "https://logopedavalencia.com/guias/familiares-ictus-afasia-disfagia/modulo-1/",
    "https://logopedavalencia.com/guias/voz-disfonia-fatiga-vocal/",
    "https://logopedavalencia.com/guias/voz-disfonia-fatiga-vocal/modulo-1/",
    "https://logopedavalencia.com/guias/lenguaje-infantil-comprension-tdl/",
    "https://logopedavalencia.com/guias/lenguaje-infantil-comprension-tdl/modulo-1/",
    "https://logopedavalencia.com/guias/disfonia-infantil/",
    "https://logopedavalencia.com/guias/disfonia-infantil/modulo-1/",
    "https://logopedavalencia.com/guias/deglucion-adultos/",
    "https://logopedavalencia.com/guias/deglucion-adultos/modulo-1/",
    "https://logopedavalencia.com/guias/pronunciacion-adultos/",
    "https://logopedavalencia.com/guias/pronunciacion-adultos/modulo-1/",
    "https://logopedavalencia.com/guias/tartamudez-adultos/",
    "https://logopedavalencia.com/guias/tartamudez-adultos/modulo-1/",
]

OVERVIEW_PAGES = [
    "guias/habla-18-48-meses/index.html",
    "guias/rotacismo-sonidos-dificiles/index.html",
    "guias/deglucion-atipica-respiracion-oral/index.html",
    "guias/tartamudez/index.html",
    "guias/dislexia-lectoescritura/index.html",
    "guias/familiares-ictus-afasia-disfagia/index.html",
    "guias/voz-disfonia-fatiga-vocal/index.html",
    "guias/lenguaje-infantil-comprension-tdl/index.html",
    "guias/disfonia-infantil/index.html",
    "guias/deglucion-adultos/index.html",
    "guias/pronunciacion-adultos/index.html",
    "guias/tartamudez-adultos/index.html",
]

PRIORITY_PAGES = {
    "glosario/mi-hijo-no-habla-con-2-anos/index.html": "/guias/habla-18-48-meses/modulo-1/",
    "glosario/no-habla-pero-entiende-todo/index.html": "/guias/habla-18-48-meses/modulo-1/",
    "glosario/persona-mayor-se-atraganta/index.html": "/guias/familiares-ictus-afasia-disfagia/modulo-1/",
    "glosario/me-quedo-afonico-a-menudo/index.html": "/guias/voz-disfonia-fatiga-vocal/modulo-1/",
    "glosario/habla-en-casa-pero-no-en-el-colegio/index.html": "/guias/habla-18-48-meses/modulo-1/",
    "glosario/mi-hijo-tiene-la-voz-ronca/index.html": "/guias/disfonia-infantil/modulo-1/",
    "glosario/mi-hijo-escribe-al-reves/index.html": "/guias/dislexia-lectoescritura/modulo-1/",
    "glosario/habla-muy-rapido-y-no-se-le-entiende/index.html": "/guias/tartamudez/modulo-1/",
    "glosario/mi-hijo-tiene-la-lengua-pegada/index.html": "/guias/rotacismo-sonidos-dificiles/modulo-1/",
    "glosario/arrastra-las-palabras-al-hablar/index.html": "/guias/familiares-ictus-afasia-disfagia/modulo-1/",
    "glosario/lee-pero-no-entiende-lo-que-lee/index.html": "/guias/dislexia-lectoescritura/modulo-1/",
    "glosario/mi-hijo-habla-gangoso/index.html": "/guias/deglucion-atipica-respiracion-oral/modulo-1/",
    "glosario/mi-hijo-no-mastica-la-comida/index.html": "/guias/deglucion-atipica-respiracion-oral/modulo-1/",
    "glosario/mi-hijo-no-entiende-cuando-le-hablo/index.html": "/guias/lenguaje-infantil-comprension-tdl/modulo-1/",
    "glosario/apraxia-del-habla-infantil/index.html": "/guias/habla-18-48-meses/modulo-1/",
    "logopeda-infantil-valencia/index.html": "/guias/",
    "logopeda-online/index.html": "/guias/",
    "logopeda-voz/index.html": "/guias/voz-disfonia-fatiga-vocal/modulo-1/",
    "logopeda-afasia/index.html": "/guias/familiares-ictus-afasia-disfagia/",
    "estimulacion-lenguaje-bebe/index.html": "/guias/habla-18-48-meses/modulo-1/",
    "disfemia-que-es/index.html": "/guias/tartamudez/modulo-1/",
    "tartamudez-2/index.html": "/guias/tartamudez/modulo-1/",
    "dislexia/index.html": "/guias/dislexia-lectoescritura/modulo-1/",
    "que-es-la-dislexia/index.html": "/guias/dislexia-lectoescritura/modulo-1/",
    "dislalia/index.html": "/guias/rotacismo-sonidos-dificiles/modulo-1/",
    "deglucion/index.html": "/guias/deglucion-atipica-respiracion-oral/modulo-1/",
    "disartria/index.html": "/guias/familiares-ictus-afasia-disfagia/modulo-1/",
    "dano-cerebral-ictus/index.html": "/guias/familiares-ictus-afasia-disfagia/modulo-1/",
    "pronunciar-la-r-de-adultos/index.html": "/guias/rotacismo-sonidos-dificiles/",
    "juegos-para-ninos-con-dislexia/index.html": "/guias/dislexia-lectoescritura/",
    "el-agramatismo-y-el-paragramatismo-en-afasia/index.html": "/guias/familiares-ictus-afasia-disfagia/",
    "que-es-la-conciencia-fonologica/index.html": "/guias/dislexia-lectoescritura/modulo-1/",
    "5-fases-rehabilitacion-de-logopedia-tras-un-ictus/index.html": "/guias/familiares-ictus-afasia-disfagia/modulo-1/",
    "tartamudez-ejercicios-para-relajar-la-musculatura-fonadora/index.html": "/guias/tartamudez/",
    "dislalia-fonema-k-y-z/index.html": "/guias/rotacismo-sonidos-dificiles/modulo-1/",
    "uso-excesivo-del-biberon-y-la-logopedia/index.html": "/guias/deglucion-atipica-respiracion-oral/",
}


def json_ld_blocks(html: str):
    blocks = []
    for match in re.finditer(
        r'<script type="application/ld\+json">\s*(.*?)\s*</script>',
        html,
        re.S,
    ):
        blocks.append(json.loads(match.group(1)))
    return blocks


def graph_types(payload):
    nodes = payload.get("@graph") or [payload]
    types = []
    for node in nodes:
        value = node.get("@type")
        if isinstance(value, list):
            types.extend(value)
        elif value:
            types.append(value)
    return types, nodes


class GuiasFase1Tests(unittest.TestCase):
    def test_sitemap_lists_all_seventeen_public_guide_urls(self):
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertEqual(len(PUBLIC_GUIDE_URLS), 25)
        for url in PUBLIC_GUIDE_URLS:
            self.assertIn(f"<loc>{url}</loc>", sitemap, url)

    def test_overview_pages_have_product_course_and_breadcrumb_json_ld(self):
        for name in OVERVIEW_PAGES:
            html = (ROOT / name).read_text(encoding="utf-8")
            blocks = json_ld_blocks(html)
            self.assertTrue(blocks, name)
            types = []
            nodes = []
            for payload in blocks:
                found, graph = graph_types(payload)
                types.extend(found)
                nodes.extend(graph)
            self.assertIn("Product", types, name)
            self.assertIn("Course", types, name)
            self.assertIn("BreadcrumbList", types, name)
            product = next(node for node in nodes if node.get("@type") == "Product")
            self.assertEqual(product["offers"]["price"], "0.00")
            self.assertEqual(product["offers"]["priceCurrency"], "EUR")
            author = product.get("author") or product.get("brand")
            self.assertEqual(author["name"], "Laura Vidal Pastor")
            self.assertIn("46599", author["identifier"])

    def test_hub_has_collection_page_and_breadcrumb_json_ld(self):
        html = (ROOT / "guias/index.html").read_text(encoding="utf-8")
        blocks = json_ld_blocks(html)
        types = []
        nodes = []
        for payload in blocks:
            found, graph = graph_types(payload)
            types.extend(found)
            nodes.extend(graph)
        self.assertIn("CollectionPage", types)
        self.assertIn("BreadcrumbList", types)
        collection = next(node for node in nodes if node.get("@type") == "CollectionPage")
        self.assertEqual(collection["author"]["name"], "Laura Vidal Pastor")
        self.assertIn("46599", collection["author"]["identifier"])

    def test_priority_pages_link_to_guias_with_contextual_box(self):
        self.assertEqual(len(PRIORITY_PAGES), 36)
        for name, href in PRIORITY_PAGES.items():
            html = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('href="/guias/"', html, name)
            self.assertIn('class="lv-guia-cta"', html, name)
            self.assertIn(f'href="{href}"', html, name)
            self.assertNotIn("border-left", html.split('class="lv-guia-cta"', 1)[1][:400], name)

    def test_header_and_footer_link_guias_without_glosario_in_top_nav(self):
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        nav = home.split('aria-label="Navegación principal"', 1)[1].split("</nav>", 1)[0]
        self.assertIn('href="/guias/"', nav)
        self.assertNotIn("/glosario/", nav)
        self.assertIn('href="/guias/">Guías prácticas</a>', home)
        sample = (ROOT / "logopeda-infantil-valencia/index.html").read_text(encoding="utf-8")
        sample_nav = sample.split('aria-label="Navegación principal"', 1)[1].split("</nav>", 1)[0]
        self.assertIn('href="/guias/"', sample_nav)
        self.assertNotIn("/glosario/", sample_nav)
        self.assertIn('href="/guias/">Guías prácticas</a>', sample)

    def test_guias_css_meets_contrast_touch_and_print_rules(self):
        css = (ROOT / "assets/guias.css").read_text(encoding="utf-8")
        self.assertIn("--guia-muted: #6f6f69;", css)
        self.assertIn("--guia-lock-accent: #8f6200;", css)
        self.assertIn("--guia-lock: #6f6f69;", css)
        self.assertNotIn("--guia-muted: #787872;", css)
        self.assertNotIn("--guia-lock-accent: #9a7820;", css)
        self.assertNotIn("--guia-lock: #9a9a94;", css)
        self.assertRegex(css, r"\.lv-quick-nav a \{[^}]*min-height:\s*44px;")
        self.assertIn(".guia-rail-cta .guia-button { width: 100%; margin-top: 12px; min-height: 44px;", css)
        self.assertRegex(css, r"\.guia-magic button \{[^}]*min-height:\s*44px;")
        self.assertIn("@page { size: A4 portrait; margin: 12mm; }", css)
        self.assertNotIn("width: 210mm;", css)
        self.assertNotIn("min-height: 297mm;", css)
        self.assertIn("break-inside: avoid", css)

    def test_cta_box_css_is_square_and_unaccented(self):
        css = (ROOT / "assets/interiors.css").read_text(encoding="utf-8")
        self.assertIn(".lv-guia-cta{", css)
        self.assertIn("border:1px solid #c8c8bf", css)
        self.assertIn("background:#fdf8e6", css)
        self.assertIn("border-radius:0", css)
        self.assertIn("min-height:44px", css)
        self.assertNotIn("border-left", css.split(".lv-guia-cta", 1)[1][:500])

    def test_dual_funnel_instrumentation_is_present(self):
        guias = (ROOT / "assets/guias.js").read_text(encoding="utf-8")
        selector = (ROOT / "assets/ayuda-selector.js").read_text(encoding="utf-8")
        measurement = (ROOT / "assets/measurement.js").read_text(encoding="utf-8")
        self.assertIn("window.lvTrack", guias)
        self.assertIn("/api/guias/metricas", guias)
        self.assertIn("navigator.sendBeacon", guias)
        self.assertIn("keepalive: true", guias)
        self.assertIn("guia_ficha_vista", guias)
        self.assertIn("guia_m1_lectura_50", guias)
        self.assertIn("guia_m1_lectura_90", guias)
        self.assertIn("guia_clic_desbloquear", guias)
        self.assertIn("selector_resultado", selector)
        self.assertIn("/api/guias/metricas", selector)
        self.assertIn("root.lvTrack = lvTrack", measurement)
        self.assertIn(".catch(function () {})", guias)
        self.assertIn(".catch(function () {})", selector)


if __name__ == "__main__":
    unittest.main()
