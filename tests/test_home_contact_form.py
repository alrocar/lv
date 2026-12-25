from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
HOME = ROOT / "index.html"
CONTACTO = ROOT / "contacto/index.html"


class FormCollector(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_form = False
        self.depth = 0
        self.chunks = []
        self.options = []
        self.fields = []

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "form" and attributes.get("id") == "contacto-form":
            self.in_form = True
            self.depth = 1
            self.chunks.append(self.get_starttag_text())
            return
        if not self.in_form:
            return
        if tag not in {"input", "img", "br", "hr", "meta", "link"}:
            self.depth += 1
        self.chunks.append(self.get_starttag_text())
        if tag == "button":
            option = (
                attributes.get("data-lv-triage-audience")
                or attributes.get("data-lv-triage-symptom")
                or attributes.get("data-lv-triage-modality")
                or ("skip" if "data-lv-triage-skip" in attributes else "")
            )
            if option:
                group = attributes.get("data-lv-triage-symptoms") or ""
                self.options.append((tag, option, group, attributes.get("data-lv-triage-label", "")))
        if tag in {"input", "textarea", "select"}:
            self.fields.append(
                (
                    tag,
                    attributes.get("name", ""),
                    attributes.get("type", ""),
                    attributes.get("value", ""),
                    "required" in attributes,
                )
            )

    def handle_endtag(self, tag):
        if not self.in_form:
            return
        self.chunks.append(f"</{tag}>")
        self.depth -= 1
        if self.depth <= 0:
            self.in_form = False

    def handle_data(self, data):
        if self.in_form:
            self.chunks.append(data)


def parse_form(path: Path) -> FormCollector:
    parser = FormCollector()
    parser.feed(path.read_text(encoding="utf-8"))
    return parser


def form_html(path: Path) -> str:
    source = path.read_text(encoding="utf-8")
    start = source.index('<form id="contacto-form"')
    end = source.index("</form>", start) + len("</form>")
    return source[start:end]


class HomeContactFormParityTests(unittest.TestCase):
    def test_homepage_form_matches_contacto_markup_and_options(self):
        home_html = form_html(HOME)
        contacto_html = form_html(CONTACTO)
        self.assertEqual(home_html, contacto_html)

        home = parse_form(HOME)
        contacto = parse_form(CONTACTO)
        self.assertTrue(home.options)
        self.assertEqual(home.options, contacto.options)
        self.assertEqual(home.fields, contacto.fields)
        self.assertIn(("button", "bebe", "", ""), home.options)
        self.assertIn(("button", "adulto", "", ""), home.options)
        self.assertIn(("button", "skip", "", ""), home.options)
        self.assertIn(("button", "tartamudez", "", "Tartamudez / fluidez"), home.options)
        self.assertIn(("button", "Online", "", "Online"), home.options)
        self.assertIn(("input", "consentimiento", "checkbox", "si", True), home.fields)
        self.assertIn(("input", "nombre", "text", "", True), home.fields)
        self.assertIn(("input", "telefono", "tel", "", True), home.fields)

        home_page = HOME.read_text(encoding="utf-8")
        contacto_page = CONTACTO.read_text(encoding="utf-8")
        for page in (home_page, contacto_page):
            self.assertIn("/assets/contact-form.js", page)
            self.assertIn("/assets/ayuda-selector.js", page)
            self.assertIn("data-lv-turnstile", page)
            self.assertIn("He leído y acepto la", page)
            self.assertNotIn("Cloudflare", form_html(HOME if page is home_page else CONTACTO))
            self.assertNotIn("Turnstile", form_html(HOME if page is home_page else CONTACTO))
        self.assertEqual(home_page.count('id="contacto-form"'), 1)
        self.assertEqual(contacto_page.count('id="contacto-form"'), 1)
        self.assertNotIn("Correo (opcional)", home_page)
        self.assertIn("Email (opcional)", home_page)


if __name__ == "__main__":
    unittest.main()
