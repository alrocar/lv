from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]
SKIP = {"cdn-cgi/l/email-protection/index.html", "tests/selector_edit_runner.html", "tests/selector_single_cta_runner.html", "tests/waitlist_runner.html", "tests/opinion_runner.html", "tests/claim_checkout_runner.html", "tests/embedded_checkout_runner.html", "tests/blog_grid_runner.html", "tests/guias_print_runner.html", "tests/fixtures/imprimibles/deglucion-atipica-respiracion-oral.html", "tests/fixtures/imprimibles/dislexia-lectoescritura.html", "tests/fixtures/imprimibles/familiares-ictus-afasia-disfagia.html", "tests/fixtures/imprimibles/habla-18-48-meses.html", "tests/fixtures/imprimibles/lenguaje-infantil-comprension-tdl.html", "tests/fixtures/imprimibles/rotacismo-sonidos-dificiles.html", "tests/fixtures/imprimibles/tartamudez.html", "tests/fixtures/imprimibles/deglucion-adultos.html", "tests/fixtures/imprimibles/disfonia-infantil.html", "tests/fixtures/imprimibles/pronunciacion-adultos.html", "tests/fixtures/imprimibles/tartamudez-adultos.html", "tests/fixtures/imprimibles/voz-disfonia-fatiga-vocal.html"}


def html_pages():
    names = subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT).decode().splitlines()
    cookie = "politica-de-cookies/index.html"
    if cookie not in names and (ROOT / cookie).is_file():
        names.append(cookie)
    return [name for name in names if name not in SKIP]


class MeasurementPagesTests(unittest.TestCase):
    def test_cookie_policy_page_exists_and_describes_real_behaviour(self):
        page = (ROOT / "politica-de-cookies/index.html").read_text(encoding="utf-8")
        self.assertIn("Política de cookies", page)
        self.assertIn("G-DCQ37P78SD", page)
        self.assertIn("click_whatsapp", page)
        self.assertIn("click_phone", page)
        self.assertIn("no es un certificado", page.lower())
        self.assertNotIn("cumplimiento legal garantizado", page.lower())
        self.assertIn('href="/assets/interiors.css', page)
        self.assertIn("lv-interior", page)

    def test_every_public_page_has_one_loader_and_cookie_links(self):
        for name in html_pages():
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertEqual(source.count('src="/assets/measurement.js"'), 1, name)
            self.assertEqual(source.count('src="/assets/measurement-policy.js"'), 1, name)
            self.assertEqual(source.count("/assets/measurement.css"), 1, name)
            self.assertNotIn("googletagmanager.com/gtag/js", source, name)
            self.assertNotIn("googleanalytics_get_script", source, name)
            self.assertIn('href="/politica-de-cookies/"', source, name)
            self.assertIn("data-lv-consent-reopen", source, name)

    def test_measurement_id_is_not_hardcoded_into_html_pages(self):
        for name in html_pages():
            if name == "politica-de-cookies/index.html":
                continue
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertNotIn("G-DCQ37P78SD", source, name)


if __name__ == "__main__":
    unittest.main()
