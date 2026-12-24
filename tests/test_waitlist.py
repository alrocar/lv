from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import shutil
import subprocess
import threading
import unittest

ROOT = Path(__file__).resolve().parents[1]


class WaitlistModeTests(unittest.TestCase):
    def test_waitlist_switch_blocks_checkout_and_prefills_contacto(self):
        chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
        self.assertTrue(chrome, "Hace falta Chrome para comprobar la lista de espera")

        checkout_hits = []

        class QuietHandler(SimpleHTTPRequestHandler):
            def __init__(self, *args, **kwargs):
                super().__init__(*args, directory=str(ROOT), **kwargs)

            def log_message(self, format, *args):
                return

            def do_POST(self):
                if self.path.startswith("/api/guias/checkout"):
                    checkout_hits.append(self.path)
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
                        "--virtual-time-budget=10000",
                        "--dump-dom",
                        f"http://127.0.0.1:{port}/tests/waitlist_runner.html",
                    ],
                    cwd=ROOT,
                    capture_output=True,
                    text=True,
                    timeout=30,
                    check=False,
                )
                stdout = result.stdout
            except subprocess.TimeoutExpired as exc:
                stdout = (exc.stdout or b"").decode("utf-8", "replace") if isinstance(exc.stdout, bytes) else (exc.stdout or "")
        finally:
            server.shutdown()
            server.server_close()

        self.assertEqual(checkout_hits, [])
        self.assertIn("<title>PASS</title>", stdout, stdout[stdout.find("<pre"):stdout.find("<pre") + 1800] if "<pre" in stdout else stdout[:1800])
        self.assertNotIn("<title>FAIL</title>", stdout)


if __name__ == "__main__":
    unittest.main()
