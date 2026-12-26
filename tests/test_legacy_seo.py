from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlparse
import subprocess
import unittest
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
SKIP = {"cdn-cgi/l/email-protection/index.html", "tests/selector_edit_runner.html", "tests/selector_single_cta_runner.html", "tests/waitlist_runner.html", "tests/opinion_runner.html", "tests/claim_checkout_runner.html", "tests/embedded_checkout_runner.html", "tests/blog_grid_runner.html", "tests/guias_print_runner.html", "tests/fixtures/imprimibles/deglucion-atipica-respiracion-oral.html", "tests/fixtures/imprimibles/dislexia-lectoescritura.html", "tests/fixtures/imprimibles/familiares-ictus-afasia-disfagia.html", "tests/fixtures/imprimibles/habla-18-48-meses.html", "tests/fixtures/imprimibles/lenguaje-infantil-comprension-tdl.html", "tests/fixtures/imprimibles/rotacismo-sonidos-dificiles.html", "tests/fixtures/imprimibles/tartamudez.html", "tests/fixtures/imprimibles/deglucion-adultos.html", "tests/fixtures/imprimibles/disfonia-infantil.html", "tests/fixtures/imprimibles/pronunciacion-adultos.html", "tests/fixtures/imprimibles/tartamudez-adultos.html", "tests/fixtures/imprimibles/voz-disfonia-fatiga-vocal.html"}
INTERNAL_HOSTS = {"logopedavalencia.com", "www.logopedavalencia.com"}


def html_pages():
    names = subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT).decode().splitlines()
    cookie = "politica-de-cookies/index.html"
    if cookie not in names and (ROOT / cookie).is_file():
        names.append(cookie)
    return [name for name in names if name not in SKIP]


def nfc(value):
    return unicodedata.normalize("NFC", value)


def resolves(url_path):
    path = nfc(unquote(url_path.split("?")[0].split("#")[0]))
    if not path.startswith("/"):
        return False
    rel = path.lstrip("/")
    if path == "/":
        candidates = ["index.html"]
    elif path.endswith("/"):
        candidates = [rel + "index.html", rel + "index.xml", rel.rstrip("/")]
    else:
        candidates = [rel, rel + "/index.html", rel + "/index.xml", rel + ".html"]
    return any(candidate and (ROOT / candidate).is_file() for candidate in candidates)


class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        for attr in ("href", "src"):
            if data.get(attr):
                self.links.append(data[attr])
        if data.get("srcset"):
            for part in data["srcset"].split(","):
                url = part.strip().split(" ")[0]
                if url:
                    self.links.append(url)


def internal_path(raw, page_url):
    value = raw.strip()
    if not value or value.startswith(("mailto:", "tel:", "javascript:", "data:", "#")):
        return None
    if value.startswith("//"):
        value = "https:" + value
    parsed = urlparse(value)
    if parsed.scheme in ("http", "https"):
        if parsed.netloc.lower() not in INTERNAL_HOSTS:
            return None
        return parsed.path or "/"
    if value.startswith("/"):
        return urlparse(value).path or "/"
    return urlparse(urljoin(page_url, value)).path or "/"


class LegacySeoCleanupTests(unittest.TestCase):
    def test_no_malformed_protocol_missing_urls(self):
        for name in html_pages():
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertNotIn("httpswww.", source, name)
            self.assertNotIn("httpwww.", source, name)
            self.assertNotIn("https:///", source, name)

    def test_no_sharethis_or_wordpress_comment_forms(self):
        for name in html_pages():
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertNotIn("sharethis", source.lower(), name)
            self.assertNotIn("wp-comments-post.php", source, name)
            self.assertNotIn("ajax.googleapis.com/ajax/libs/jquery", source, name)
            self.assertNotIn("lauravidalpastor.com", source, name)

    def test_internal_href_and_src_resolve_to_repo_files(self):
        broken = []
        for name in html_pages():
            parser = LinkParser()
            parser.feed((ROOT / name).read_text(encoding="utf-8"))
            page_url = "/" + name.replace("index.html", "")
            for raw in parser.links:
                path = internal_path(raw, page_url)
                if path is None:
                    continue
                if not resolves(path):
                    broken.append(f"{name}: {raw}")
        self.assertEqual(broken, [])

    def test_measurement_and_homepage_identity_are_preserved(self):
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('["MedicalBusiness", "LocalBusiness"]', home)
        self.assertIn("Sobre mí", home)
        self.assertIn("Maravisa", home)
        self.assertIn("Montesano", home)
        self.assertIn("Política de cookies", home)
        self.assertIn("Cambiar cookies", home)
        self.assertTrue((ROOT / "assets/measurement.js").is_file())
        self.assertTrue((ROOT / "assets/measurement-policy.js").is_file())
        self.assertTrue((ROOT / "assets/measurement.css").is_file())
        self.assertTrue((ROOT / "politica-de-cookies/index.html").is_file())
        self.assertTrue((ROOT / "sitemap.xml").is_file())
        for name in html_pages():
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertEqual(source.count('src="/assets/measurement.js"'), 1, name)
            self.assertIn('href="/politica-de-cookies/"', source, name)
            self.assertIn("data-lv-consent-reopen", source, name)


if __name__ == "__main__":
    unittest.main()
