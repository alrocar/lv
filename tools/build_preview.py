"""Build a non-indexable copy of the static site for preview hosting only."""

from html.parser import HTMLParser
from pathlib import Path
import shutil
import subprocess


PUBLIC_EXTENSIONS = {
    ".html", ".css", ".js", ".jpg", ".jpeg", ".png", ".gif", ".svg",
    ".webp", ".avif", ".ico", ".woff", ".woff2", ".ttf", ".eot", ".otf",
    ".mp3", ".mp4", ".webm", ".pdf", ".txt", ".xml", ".json", ".webmanifest",
}
EXCLUDED_ROOTS = {"tools", "tests", "docs", "node_modules", "_preview"}


class PreviewHTML(HTMLParser):
    """Record tag offsets so only preview robots metadata needs changing."""

    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.line_offsets = [0]
        for line in source.splitlines(keepends=True):
            self.line_offsets.append(self.line_offsets[-1] + len(line))
        self.replacements = []
        self.has_head = False
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        line, column = self.getpos()
        start = self.line_offsets[line - 1] + column
        end = start + len(self.get_starttag_text())
        if tag == "head" and not self.has_head:
            self.has_head = True
            self.replacements.append((end, end,
                '\n<meta name="robots" content="noindex, nofollow">'))
        elif tag == "meta" and attrs.get("name", "").lower() in {
            "robots", "googlebot", "bingbot",
        }:
            self.replacements.append((start, end, ""))

    handle_startendtag = handle_starttag

    def render(self):
        if not self.has_head:
            raise ValueError("An HTML preview page is missing its head element")
        result = self.source
        for start, end, replacement in sorted(self.replacements, reverse=True):
            result = result[:start] + replacement + result[end:]
        return result


def build_preview(root):
    root = Path(root).resolve()
    output = root / "_preview"
    if output.is_symlink():
        raise ValueError("Preview output must not be a symbolic link")
    paths = subprocess.check_output(
        ["git", "ls-files", "-z"], cwd=root
    ).decode("utf-8").split("\0")
    if output.exists():
        shutil.rmtree(output)
    output.mkdir()
    html_count = 0
    for relative in filter(None, paths):
        path = Path(relative)
        if any(part.startswith(".") for part in path.parts):
            continue
        if path.parts[0] in EXCLUDED_ROOTS or path.name == "sitemap.xml":
            continue
        if path.suffix.lower() not in PUBLIC_EXTENSIONS:
            continue
        source = root / path
        if source.is_symlink() or not source.resolve().is_relative_to(root):
            raise ValueError(f"Refusing a linked asset: {relative}")
        destination = output / path
        destination.parent.mkdir(parents=True, exist_ok=True)
        if path.suffix.lower() == ".html":
            destination.write_text(
                PreviewHTML(source.read_text(encoding="utf-8")).render(),
                encoding="utf-8",
            )
            html_count += 1
        else:
            shutil.copyfile(source, destination)
    if not (output / "index.html").is_file():
        raise ValueError("Preview needs a root index.html")
    # Apply to main's pages.dev copy as well as branch previews. Never publish
    # this directory through production GitHub Pages.
    (output / "_headers").write_text(
        "/*\n  X-Robots-Tag: noindex, nofollow\n", encoding="utf-8"
    )
    (output / "robots.txt").write_text(
        "User-agent: *\nAllow: /\n", encoding="utf-8"
    )
    return output, html_count


if __name__ == "__main__":
    directory, pages = build_preview(Path(__file__).resolve().parents[1])
    print(f"Preview built: {pages} HTML pages in {directory}")
