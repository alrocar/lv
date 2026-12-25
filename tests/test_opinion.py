from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse
import json
import shutil
import subprocess
import threading
import unittest

ROOT = Path(__file__).resolve().parents[1]
SLUGS = [
    "habla-18-48-meses",
    "rotacismo-sonidos-dificiles",
    "deglucion-atipica-respiracion-oral",
    "tartamudez",
    "dislexia-lectoescritura",
    "familiares-ictus-afasia-disfagia",
]


class OpinionFormTests(unittest.TestCase):
    def _chrome(self):
        chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
        self.assertTrue(chrome, "Hace falta Chrome para comprobar el formulario de opinión")
        return chrome

    def _serve(self, entitled, submitted):
        state = {"posts": [], "gets": []}

        class Handler(SimpleHTTPRequestHandler):
            def __init__(self, *args, **kwargs):
                super().__init__(*args, directory=str(ROOT), **kwargs)

            def log_message(self, format, *args):
                return

            def _json(self, code, payload):
                body = json.dumps(payload).encode("utf-8")
                self.send_response(code)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                parsed = urlparse(self.path)
                if parsed.path == "/api/guias/me":
                    if not entitled:
                        self._json(401, {"authenticated": False})
                        return
                    self._json(200, {
                        "authenticated": True,
                        "email": "familia@example.com",
                        "entitlements": [{"product_slug": slug, "status": "active"} for slug in SLUGS],
                    })
                    return
                if parsed.path.startswith("/api/guias/content/"):
                    if not entitled:
                        self._json(401, {"ok": False})
                        return
                    self._json(200, {"html": "<p>Contenido de prueba del módulo.</p>"})
                    return
                if parsed.path == "/api/guias/opinion":
                    query = parse_qs(parsed.query)
                    state["gets"].append({
                        "slug": (query.get("slug") or [""])[0],
                        "cookie": self.headers.get("Cookie") or "",
                    })
                    if not entitled:
                        self._json(401, {"ok": False})
                        return
                    opinion = None
                    if submitted:
                        opinion = {
                            "rating": 5,
                            "most_useful": "La hoja resumen",
                            "improvements": "Un ejemplo más",
                            "allow_testimonial": True,
                            "updated_at": "2026-12-25T09:00:00Z",
                        }
                    self._json(200, {"ok": True, "submitted": bool(submitted), "opinion": opinion})
                    return
                return super().do_GET()

            def do_POST(self):
                parsed = urlparse(self.path)
                length = int(self.headers.get("Content-Length") or 0)
                raw = self.rfile.read(length).decode("utf-8", "replace") if length else ""
                if parsed.path == "/api/guias/opinion":
                    state["posts"].append({
                        "body": raw,
                        "content_type": self.headers.get("Content-Type") or "",
                    })
                    self._json(200, {"ok": True, "saved": True})
                    return
                self.send_error(404)

        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        return server, state

    def _dump(self, chrome, url):
        try:
            result = subprocess.run(
                [
                    chrome,
                    "--headless=new",
                    "--no-sandbox",
                    "--disable-gpu",
                    "--virtual-time-budget=12000",
                    "--dump-dom",
                    url,
                ],
                cwd=ROOT,
                capture_output=True,
                text=True,
                timeout=40,
                check=False,
            )
            return result.stdout
        except subprocess.TimeoutExpired as exc:
            stdout = exc.stdout or ""
            return stdout.decode("utf-8", "replace") if isinstance(stdout, bytes) else stdout

    def test_locked_module_six_hides_opinion_form(self):
        chrome = self._chrome()
        server, _state = self._serve(entitled=False, submitted=False)
        try:
            port = server.server_address[1]
            stdout = self._dump(chrome, f"http://127.0.0.1:{port}/tests/opinion_runner.html?mode=locked&slug=tartamudez")
        finally:
            server.shutdown()
            server.server_close()
        self.assertIn("<title>PASS</title>", stdout, stdout[stdout.find("<pre"):stdout.find("<pre") + 1800] if "<pre" in stdout else stdout[:1800])
        self.assertNotIn("<title>FAIL</title>", stdout)

    def test_unlocked_module_six_renders_and_posts_integer_rating(self):
        chrome = self._chrome()
        server, state = self._serve(entitled=True, submitted=False)
        try:
            port = server.server_address[1]
            stdout = self._dump(chrome, f"http://127.0.0.1:{port}/tests/opinion_runner.html?mode=open&slug=dislexia-lectoescritura")
        finally:
            server.shutdown()
            server.server_close()
        self.assertTrue(state["gets"], "No se pidió GET /api/guias/opinion al abrir el módulo")
        self.assertEqual(state["gets"][0]["slug"], "dislexia-lectoescritura")
        self.assertTrue(state["posts"], "No se recibió POST /api/guias/opinion")
        payload = json.loads(state["posts"][0]["body"])
        self.assertIsInstance(payload["rating"], int)
        self.assertEqual(payload["rating"], 4)
        self.assertEqual(payload["slug"], "dislexia-lectoescritura")
        self.assertIs(payload["allow_testimonial"], True)
        self.assertIn("application/json", state["posts"][0]["content_type"])
        self.assertIn("<title>PASS</title>", stdout, stdout[stdout.find("<pre"):stdout.find("<pre") + 2200] if "<pre" in stdout else stdout[:2200])
        self.assertNotIn("<title>FAIL</title>", stdout)

    def test_submitted_opinion_is_prefilled_for_update(self):
        chrome = self._chrome()
        server, state = self._serve(entitled=True, submitted=True)
        try:
            port = server.server_address[1]
            stdout = self._dump(chrome, f"http://127.0.0.1:{port}/tests/opinion_runner.html?mode=prefill&slug=habla-18-48-meses")
        finally:
            server.shutdown()
            server.server_close()
        self.assertTrue(state["gets"], "No se pidió la opinión guardada")
        self.assertEqual(state["gets"][0]["slug"], "habla-18-48-meses")
        self.assertIn("<title>PASS</title>", stdout, stdout[stdout.find("<pre"):stdout.find("<pre") + 1800] if "<pre" in stdout else stdout[:1800])
        self.assertNotIn("<title>FAIL</title>", stdout)


if __name__ == "__main__":
    unittest.main()
