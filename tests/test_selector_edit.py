from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import shutil
import subprocess
import threading
import unittest

ROOT = Path(__file__).resolve().parents[1]


class SelectorEditTests(unittest.TestCase):
    def test_shared_selector_is_on_home_guias_and_contacto(self):
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        guias = (ROOT / "guias/index.html").read_text(encoding="utf-8")
        contacto = (ROOT / "contacto/index.html").read_text(encoding="utf-8")
        shared = (ROOT / "assets/ayuda-selector.js").read_text(encoding="utf-8")
        css = (ROOT / "assets/ayuda-selector.css").read_text(encoding="utf-8")

        self.assertIn('data-guia-selector-variant="home"', home)
        self.assertIn("data-guia-selector-chips", home)
        self.assertIn("Empezar de nuevo", home)
        self.assertIn("data-guia-selector-chips", guias)
        self.assertIn("data-lv-triage-chips", contacto)
        self.assertIn("data-lv-triage-chips", home)
        self.assertIn("data-lv-contact-triage", home)
        self.assertIn("/assets/ayuda-selector.js", home)
        self.assertIn("/assets/ayuda-selector.js", guias)
        self.assertIn("/assets/ayuda-selector.js", contacto)
        self.assertNotIn("contacto-triage.js", contacto)
        self.assertIn("Escribirme con este caso", shared)
        self.assertIn("Pedir valoración", shared)
        self.assertIn("applyQueryPrefill", shared)
        self.assertIn("lv-home-selector-context", shared)
        self.assertIn("min-height: 44px", css)
        self.assertIn("#f2b705", css)
        self.assertIn("#8f6200", css)
        self.assertFalse((ROOT / "assets/contacto-triage.js").exists())
        self.assertNotIn("SELECTOR_RESULTS", (ROOT / "assets/guias.js").read_text(encoding="utf-8"))

    def test_browser_can_edit_any_step_restart_and_prefill_contacto(self):
        chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
        self.assertTrue(chrome, "Hace falta Chrome para comprobar el selector en el navegador")

        server = ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            port = server.server_address[1]
            try:
                result = subprocess.run(
                    [
                        chrome,
                        "--headless=new",
                        "--no-sandbox",
                        "--disable-gpu",
                        "--virtual-time-budget=8000",
                        "--dump-dom",
                        f"http://127.0.0.1:{port}/tests/selector_edit_runner.html",
                    ],
                    cwd=ROOT,
                    capture_output=True,
                    text=True,
                    timeout=25,
                    check=False,
                )
                stdout = result.stdout
            except subprocess.TimeoutExpired as exc:
                stdout = (exc.stdout or b"").decode("utf-8", "replace") if isinstance(exc.stdout, bytes) else (exc.stdout or "")
        finally:
            server.shutdown()
            server.server_close()

        self.assertIn("<title>PASS</title>", stdout, stdout[stdout.find("<pre"):stdout.find("<pre") + 1500] if "<pre" in stdout else stdout[:1500])
        self.assertNotIn("<title>FAIL</title>", stdout)


if __name__ == "__main__":
    unittest.main()
