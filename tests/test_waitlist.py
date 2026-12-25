from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import shutil
import subprocess
import threading
import unittest

ROOT = Path(__file__).resolve().parents[1]


class CheckoutLiveTests(unittest.TestCase):
    def test_checkout_live_starts_purchase_and_keeps_contacto_prefill(self):
        chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
        self.assertTrue(chrome, "Hace falta Chrome para comprobar el pago de las guías")

        unlock_hits = []

        class QuietHandler(SimpleHTTPRequestHandler):
            def __init__(self, *args, **kwargs):
                super().__init__(*args, directory=str(ROOT), **kwargs)

            def log_message(self, format, *args):
                return

            def do_GET(self):
                if self.path.startswith("/api/guias/me"):
                    payload = json.dumps({"authenticated": False}).encode("utf-8")
                    self.send_response(401)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Content-Length", str(len(payload)))
                    self.end_headers()
                    self.wfile.write(payload)
                    return
                return super().do_GET()

            def do_POST(self):
                if self.path.startswith("/api/guias/free-unlock"):
                    length = int(self.headers.get("Content-Length") or 0)
                    body = self.rfile.read(length).decode("utf-8", "replace") if length else ""
                    unlock_hits.append({"path": self.path, "body": body})
                    payload = json.dumps({
                        "ok": True,
                        "authenticated": True,
                        "email": "familia@example.com",
                        "entitlements": ["habla-18-48-meses"],
                    }).encode("utf-8")
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Content-Length", str(len(payload)))
                    self.end_headers()
                    self.wfile.write(payload)
                    return
                self.send_error(404)

        server = ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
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
                        "--virtual-time-budget=20000",
                        "--dump-dom",
                        f"http://127.0.0.1:{port}/tests/waitlist_runner.html",
                    ],
                    cwd=ROOT,
                    capture_output=True,
                    text=True,
                    timeout=60,
                    check=False,
                )
                stdout = result.stdout
            except subprocess.TimeoutExpired as exc:
                stdout = (exc.stdout or b"").decode("utf-8", "replace") if isinstance(exc.stdout, bytes) else (exc.stdout or "")
        finally:
            server.shutdown()
            server.server_close()

        self.assertIn("<title>PASS</title>", stdout, stdout[stdout.find("<pre"):stdout.find("<pre") + 1800] if "<pre" in stdout else stdout[:1800])
        self.assertNotIn("<title>FAIL</title>", stdout)


if __name__ == "__main__":
    unittest.main()
