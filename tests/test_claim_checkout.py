from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse
import json
import shutil
import subprocess
import threading
import unittest

ROOT = Path(__file__).resolve().parents[1]
SESSION_ID = "cs_live_claimTest01"


class ClaimCheckoutTests(unittest.TestCase):
    def _chrome(self):
        chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
        self.assertTrue(chrome, "Hace falta Chrome para comprobar la activación tras el pago")
        return chrome

    def _serve(self, mode):
        state = {"mode": mode, "claims": [], "me": 0, "content": 0, "entitled": mode == "claimed-in"}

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
                    state["me"] += 1
                    if not state["entitled"]:
                        self._json(401, {"authenticated": False})
                        return
                    self._json(200, {
                        "authenticated": True,
                        "email": "familia@example.com",
                        "entitlements": ["habla-18-48-meses"],
                    })
                    return
                if parsed.path.startswith("/api/guias/content/"):
                    state["content"] += 1
                    if not state["entitled"]:
                        self._json(401, {"ok": False})
                        return
                    self._json(200, {"html": "<p>Contenido de prueba del módulo.</p>"})
                    return
                return super().do_GET()

            def do_POST(self):
                parsed = urlparse(self.path)
                length = int(self.headers.get("Content-Length") or 0)
                raw = self.rfile.read(length).decode("utf-8", "replace") if length else ""
                if parsed.path == "/api/guias/auth/claim-checkout":
                    state["claims"].append({
                        "body": raw,
                        "content_type": self.headers.get("Content-Type") or "",
                    })
                    if state["mode"] == "network":
                        self.connection.close()
                        return
                    if state["mode"] == "retry" and len(state["claims"]) < 3:
                        self._json(202, {"ok": False, "ready": False, "error": "payment_pending"})
                        return
                    if state["mode"] == "timeout":
                        self._json(202, {"ok": False, "ready": False, "error": "payment_pending"})
                        return
                    if state["mode"] in {"claimed-in", "claimed-out"}:
                        self._json(409, {"ok": False, "error": "already_claimed"})
                        return
                    if state["mode"] == "expired":
                        self._json(410, {"ok": False, "error": "claim_window_expired"})
                        return
                    if state["mode"] == "forbidden":
                        self._json(403, {"ok": False, "error": "entitlement_inactive"})
                        return
                    state["entitled"] = True
                    self._json(200, {
                        "ok": True,
                        "authenticated": True,
                        "email": "familia@example.com",
                        "entitlements": ["habla-18-48-meses"],
                    })
                    return
                self.send_error(404)

        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        return server, state

    def _dump(self, chrome, url, timeout=40, budget=12000):
        try:
            result = subprocess.run(
                [
                    chrome,
                    "--headless=new",
                    "--no-sandbox",
                    "--disable-gpu",
                    f"--virtual-time-budget={budget}",
                    "--dump-dom",
                    url,
                ],
                cwd=ROOT,
                capture_output=True,
                text=True,
                timeout=timeout,
                check=False,
            )
            return result.stdout
        except subprocess.TimeoutExpired as exc:
            stdout = exc.stdout or ""
            return stdout.decode("utf-8", "replace") if isinstance(stdout, bytes) else stdout

    def _run_mode(self, mode, page="landing", timeout=40, budget=12000, retorno=""):
        chrome = self._chrome()
        server, state = self._serve(mode)
        try:
            port = server.server_address[1]
            flag = f"&retorno={retorno}" if retorno else ""
            stdout = self._dump(
                chrome,
                f"http://127.0.0.1:{port}/tests/claim_checkout_runner.html?mode={mode}&page={page}{flag}",
                timeout=timeout,
                budget=budget,
            )
        finally:
            server.shutdown()
            server.server_close()
        self.assertTrue(state["claims"], f"{mode}: no se llamó a claim-checkout")
        payload = json.loads(state["claims"][0]["body"])
        self.assertEqual(payload.get("session_id"), SESSION_ID)
        self.assertIn("application/json", state["claims"][0]["content_type"])
        snippet = stdout[stdout.find("<pre"):stdout.find("<pre") + 2200] if "<pre" in stdout else stdout[:2200]
        self.assertIn("<title>PASS</title>", stdout, snippet)
        self.assertNotIn("<title>FAIL</title>", stdout)
        return state

    def test_success_claims_session_and_unlocks_landing(self):
        self._run_mode("success", "landing")

    def test_success_claims_embedded_checkout_return(self):
        self._run_mode("success", "landing", retorno="checkout")

    def test_success_loads_protected_module_without_refresh(self):
        state = self._run_mode("success", "modulo")
        self.assertGreaterEqual(state["content"], 1)

    def test_pending_payment_retries_until_claimed(self):
        state = self._run_mode("retry", "landing", timeout=45, budget=16000)
        self.assertGreaterEqual(len(state["claims"]), 3)

    def test_already_claimed_unlocks_when_session_exists(self):
        state = self._run_mode("claimed-in", "landing")
        self.assertGreaterEqual(state["me"], 1)

    def test_already_claimed_falls_back_without_session(self):
        self._run_mode("claimed-out", "landing")

    def test_expired_claim_falls_back_to_email_link(self):
        self._run_mode("expired", "landing")

    def test_network_error_falls_back_to_email_link(self):
        self._run_mode("network", "landing")

    def test_pending_timeout_falls_back_to_email_link(self):
        state = self._run_mode("timeout", "landing", timeout=50, budget=22000)
        self.assertGreaterEqual(len(state["claims"]), 2)
        self.assertLessEqual(len(state["claims"]), 10)


if __name__ == "__main__":
    unittest.main()
