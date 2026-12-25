from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import shutil
import subprocess
import threading
import unittest

ROOT = Path(__file__).resolve().parents[1]


class BlogGridVisibilityTests(unittest.TestCase):
    def test_blog_grid_posts_are_forced_visible(self):
        blog = (ROOT / "blog/index.html").read_text(encoding="utf-8")
        css = (ROOT / "assets/interiors.css").read_text(encoding="utf-8")
        divi = (ROOT / "wp-content/themes/Divi3/style.css").read_text(encoding="utf-8")

        self.assertIn("document.documentElement.className = 'js'", blog)
        self.assertIn("et_pb_blog_grid", blog)
        self.assertIn("data-columns", blog)
        self.assertGreaterEqual(blog.count("<article "), 120)
        self.assertIn(".js .et_pb_blog_grid[data-columns] .et_pb_post", divi)
        self.assertIn(
            ".lv-interior #main-content .et_pb_blog_grid[data-columns]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px}",
            css,
        )
        self.assertIn(
            ".lv-interior #main-content .et_pb_blog_grid[data-columns]>.column{display:contents}",
            css,
        )
        self.assertIn(
            ".lv-interior #main-content .et_pb_blog_grid[data-columns] .et_pb_post{opacity:1!important;visibility:visible!important;margin-bottom:0!important}",
            css,
        )
        self.assertIn(
            ".lv-interior #main-content .et_pb_blog_grid[data-columns]{grid-template-columns:1fr}",
            css,
        )
        self.assertIn("/assets/interiors.css?v=20261225-blog", blog)

        grids = []
        for path in ROOT.rglob("*.html"):
            if any(part in {"_preview", "tools", "tests", "docs", "node_modules"} for part in path.parts):
                continue
            text = path.read_text(encoding="utf-8", errors="ignore")
            if "et_pb_blog_grid" in text:
                grids.append(str(path.relative_to(ROOT)))
        self.assertEqual(grids, ["blog/index.html"])

    def test_blog_articles_compute_as_visible(self):
        chrome = shutil.which("google-chrome") or shutil.which("google-chrome-stable") or shutil.which("chromium")
        self.assertTrue(chrome, "Hace falta Chrome para comprobar que el blog se ve")

        class QuietHandler(SimpleHTTPRequestHandler):
            def __init__(self, *args, **kwargs):
                super().__init__(*args, directory=str(ROOT), **kwargs)

            def log_message(self, format, *args):
                return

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
                        "--virtual-time-budget=8000",
                        "--dump-dom",
                        f"http://127.0.0.1:{port}/tests/blog_grid_runner.html",
                    ],
                    check=False,
                    capture_output=True,
                    text=True,
                    timeout=60,
                )
                stdout = result.stdout
            except subprocess.TimeoutExpired as exc:
                stdout = exc.stdout or ""
                if isinstance(stdout, bytes):
                    stdout = stdout.decode("utf-8", "replace")
        finally:
            server.shutdown()
            server.server_close()
        self.assertIn("<title>PASS</title>", stdout, stdout[stdout.find("<pre"):stdout.find("<pre") + 500] if "<pre" in stdout else stdout[:800])


if __name__ == "__main__":
    unittest.main()

