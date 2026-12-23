from pathlib import Path
import subprocess
import tempfile
import unittest

from tools.build_preview import PreviewHTML, build_preview


class PreviewTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        subprocess.run(["git", "init", "-q", str(self.root)], check=True)

    def track(self, name, content):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        subprocess.run(["git", "add", "--", name], cwd=self.root, check=True)

    def test_existing_robot_directives_are_replaced_without_changing_content(self):
        html = ('<html><head><meta NAME="robots" content="index,follow">'
                '<meta name="googlebot" content="index" />'
                '<link rel="canonical" href="https://logopedavalencia.com/">'
                '</head><body><a href="/contacto/">Contactar</a></body></html>')
        rendered = PreviewHTML(html).render()
        self.assertIn('content="noindex, nofollow"', rendered)
        self.assertNotIn('content="index', rendered)
        self.assertIn('href="/contacto/"', rendered)
        self.assertIn('href="https://logopedavalencia.com/"', rendered)

    def test_source_is_unchanged_and_non_site_files_are_excluded(self):
        html = '<html><head></head><body>Laura</body></html>'
        self.track("index.html", html)
        self.track("contacto/index.html", html)
        self.track("wp-content/site.css", "body{color:black}")
        self.track("CNAME", "logopedavalencia.com")
        self.track(".env", "example=not-a-real-secret")
        self.track("tools/helper.js", "// not a site asset")
        self.track("docs/internal.html", html)
        self.track("sitemap.xml", "<urlset />")
        output, count = build_preview(self.root)
        self.assertEqual(count, 2)
        self.assertEqual((self.root / "index.html").read_text(), html)
        self.assertTrue((output / "wp-content/site.css").exists())
        for excluded in ["CNAME", ".env", "tools", "docs", "sitemap.xml"]:
            self.assertFalse((output / excluded).exists(), excluded)
        self.assertIn("X-Robots-Tag: noindex", (output / "_headers").read_text())
        self.assertNotIn("Disallow", (output / "robots.txt").read_text())

    def test_rebuild_removes_old_output(self):
        self.track("index.html", "<html><head></head><body></body></html>")
        output, _ = build_preview(self.root)
        (output / "obsolete.html").write_text("old")
        build_preview(self.root)
        self.assertFalse((output / "obsolete.html").exists())

    def test_symlink_output_is_rejected_without_touching_target(self):
        target = self.root / "important"
        target.mkdir()
        (target / "keep.txt").write_text("keep")
        (self.root / "_preview").symlink_to(target, target_is_directory=True)
        with self.assertRaises(ValueError):
            build_preview(self.root)
        self.assertEqual((target / "keep.txt").read_text(), "keep")

    def test_untracked_files_are_not_published(self):
        self.track("index.html", "<html><head></head><body></body></html>")
        (self.root / "private.pdf").write_text("not a site asset")
        output, _ = build_preview(self.root)
        self.assertFalse((output / "private.pdf").exists())


if __name__ == "__main__":
    unittest.main()
