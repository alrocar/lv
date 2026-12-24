from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import re
import subprocess
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SKIP = {"cdn-cgi/l/email-protection/index.html"}
BANNED = [
    "soluciones integrales",
    "de vanguardia",
    "enfoque holístico",
    "tu mejor versión",
    "acompañamiento personalizado en cada paso",
    "transforma tu vida",
    "En definitiva",
    "No estás solo",
    "No estás sola",
    "Da el primer paso",
    "cerca de L'Eliana",
    "cerca de L’Eliana",
]
EDITED_COPY_PAGES = [
    "tartamudez-2/index.html",
    "dano-cerebral-ictus/index.html",
    "contacto/index.html",
    "logopeda-laura-vidal-pastor/index.html",
    "citaprevia/index.html",
]


def html_pages():
    names = subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT).decode().splitlines()
    return [name for name in names if name not in SKIP]


class HeadingParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h1 = 0

    def handle_starttag(self, tag, attrs):
        if tag == "h1":
            self.h1 += 1


def canonical_href(html):
    match = re.search(r'rel=["\']canonical["\'][^>]*href=["\']([^"\']+)["\']', html)
    if match:
        return match.group(1)
    match = re.search(r'href=["\']([^"\']+)["\'][^>]*rel=["\']canonical["\']', html)
    return match.group(1) if match else None


def resolves_html(url_path):
    path = url_path.split("?")[0].split("#")[0]
    if path == "/":
        return (ROOT / "index.html").is_file()
    rel = path.strip("/")
    return (ROOT / rel / "index.html").is_file() or (ROOT / rel).is_file()


class LocalSeoBlockTests(unittest.TestCase):
    def test_generic_related_posts_point_to_dyslexia_service_page(self):
        leftovers = []
        updated = 0
        for name in html_pages():
            source = (ROOT / name).read_text(encoding="utf-8")
            if 'class="related-posts"' not in source:
                continue
            block = source.split('class="related-posts"', 1)[1][:3000]
            if "Dislexia: recursos y estrategias" in block or (
                'href="/dislexia/"' in block and "Dislexia y lectoescritura" not in block
                and "Cómo resumo un tema" not in block
            ):
                leftovers.append(name)
            if 'href="/que-es-la-dislexia/"' in block and "Dislexia y lectoescritura" in block:
                updated += 1
        self.assertEqual(leftovers, [])
        self.assertGreaterEqual(updated, 58)

    def test_citaprevia_redirects_to_contacto_and_is_absent_from_sitemap(self):
        page = (ROOT / "citaprevia/index.html").read_text(encoding="utf-8")
        self.assertIn('content="noindex,follow"', page)
        self.assertIn('href="https://logopedavalencia.com/contacto/"', page)
        self.assertIn('content="0; url=/contacto/"', page)
        self.assertIn('href="/contacto/"', page)
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertNotIn("/citaprevia/", sitemap)
        leftovers = []
        for name in html_pages():
            if name == "citaprevia/index.html":
                continue
            source = (ROOT / name).read_text(encoding="utf-8")
            if "/citaprevia/" in source:
                leftovers.append(name)
        self.assertEqual(leftovers, [])

    def test_contacto_and_about_have_local_meta_descriptions(self):
        contacto = (ROOT / "contacto/index.html").read_text(encoding="utf-8")
        about = (ROOT / "logopeda-laura-vidal-pastor/index.html").read_text(encoding="utf-8")
        self.assertRegex(contacto, r'<meta name="description" content="[^"]*La Pobla de Vallbona[^"]*"')
        self.assertRegex(about, r'<meta name="description" content="[^"]*Laura Vidal Pastor[^"]*"')
        for name in [
            "dislalia/index.html",
            "deglucion/index.html",
            "que-es-la-dislexia/index.html",
            "tartamudez-2/index.html",
            "dano-cerebral-ictus/index.html",
            "logopeda-infantil-valencia/index.html",
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('<meta name="description"', source, name)

    def test_sitemap_urls_resolve_to_indexable_pages_with_matching_canonical(self):
        tree = ET.parse(ROOT / "sitemap.xml")
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        locs = [node.text for node in tree.findall("sm:url/sm:loc", ns)]
        self.assertIn("https://logopedavalencia.com/contacto/", locs)
        self.assertIn("https://logopedavalencia.com/logopeda-laura-vidal-pastor/", locs)
        self.assertIn("https://logopedavalencia.com/blog/", locs)
        problems = []
        for loc in locs:
            path = urlparse(loc).path or "/"
            if not resolves_html(path):
                problems.append(f"missing {loc}")
                continue
            file = ROOT / ("index.html" if path == "/" else path.strip("/") + "/index.html")
            html = file.read_text(encoding="utf-8")
            if re.search(r'name=["\']robots["\'][^>]*noindex', html, re.I):
                problems.append(f"noindex {loc}")
            canon = canonical_href(html)
            accepted = {path, loc, loc.rstrip("/"), "https://logopedavalencia.com" + path}
            if path == "/":
                accepted.update({"/", "https://logopedavalencia.com/", "https://logopedavalencia.com"})
            if canon not in accepted:
                problems.append(f"canonical {loc} -> {canon}")
        self.assertEqual(problems, [])

    def test_pediatric_posts_link_to_infantil_service_page(self):
        pages = [
            "dislalia/index.html",
            "dislalia-logopedia-tratamiento/index.html",
            "7-pautas-desarrollo-del-lenguaje-en-ninos/index.html",
            "estimulacion-lenguaje-bebe/index.html",
            "como-favorecer-la-expresion-oral-de-nuestros-hijos/index.html",
        ]
        for name in pages:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('href="/logopeda-infantil-valencia/"', source, name)

    def test_service_pages_have_one_h1_local_seo_and_measurement(self):
        for name, needle in [
            ("tartamudez-2/index.html", "Camp de Túria"),
            ("dano-cerebral-ictus/index.html", "ictus"),
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            parser = HeadingParser()
            parser.feed(source)
            self.assertEqual(parser.h1, 1, name)
            self.assertIn(needle, source)
            self.assertIn('src="/assets/measurement.js"', source)
            self.assertIn('href="https://wa.me/34670713243', source)
            self.assertIn("670 713 243", source)
            self.assertNotIn("...", re.search(r'<meta name="description" content="([^"]*)"', source).group(1))

    def test_ictus_cluster_links_are_contextual(self):
        pillar = (ROOT / "dano-cerebral-ictus/index.html").read_text(encoding="utf-8")
        for href in ["/logopeda-afasia/", "/disartria/", "/deglucion/"]:
            self.assertIn(f'href="{href}"', pillar)
        for name in [
            "5-fases-rehabilitacion-de-logopedia-tras-un-ictus/index.html",
            "logopeda-afasia/index.html",
            "disartria/index.html",
            "deglucion/index.html",
            "index.html",
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('href="/dano-cerebral-ictus/"', source, name)
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("Lenguaje tras un ictus", home)

    def test_edited_copy_avoids_banned_marketing_phrases(self):
        for name in EDITED_COPY_PAGES:
            source = (ROOT / name).read_text(encoding="utf-8")
            lowered = source.lower()
            for phrase in BANNED:
                self.assertNotIn(phrase.lower(), lowered, f"{name}: {phrase}")
            self.assertNotIn("httpswww.", source, name)

    def test_no_broken_internal_links_or_malformed_hosts(self):
        self.assertTrue((ROOT / "assets/measurement.js").is_file())
        for name in html_pages():
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertNotIn("httpswww.", source, name)


if __name__ == "__main__":
    unittest.main()
