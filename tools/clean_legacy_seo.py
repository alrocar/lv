"""Repair malformed URLs, unambiguous internal links, and unused WordPress leftovers."""

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlparse
import re
import subprocess
import unicodedata

ROOT = Path(__file__).resolve().parents[1]
SKIP_PREFIXES = ("cdn-cgi/", "docs/", "tools/", "tests/", "_preview/")
SITE_HOSTS = {
    "logopedavalencia.com",
    "www.logopedavalencia.com",
    "lauravidalpastor.com",
    "www.lauravidalpastor.com",
}
INTERNAL_HOSTS = {"logopedavalencia.com", "www.logopedavalencia.com"}

# Exact path aliases with a single matching page in this repository.
PATH_ALIASES = {
    "/tartamudez/": "/tartamudez-2/",
    "/curso-practico-logopedia/": "/curso-practico-de-logopedia/",
    "/2016/01/05/dislexia-aplic-la-ortografia/": "/dislexia-app-android-la-ortografia/",
    "/category/logopedia-articulos/ictus/": "/category/ictus/",
    "/category/logopedia-articulos/voz/": "/category/voz/",
    "/category/logopedia-articulos/dislexia-logopedia-articulos/": "/category/dislexia/",
    "/category/dislexia-logopedia-articulos/": "/category/dislexia/",
    "/category/logopedia-articulos/tartamudez-logopedia-articulos/": "/category/tartamudez/",
}

DATE_PERMALINK = re.compile(r"^/\d{4}/\d{2}/\d{2}/([^/]+)/?$")
UPLOAD_DERIVATIVE = re.compile(r"-\d+x\d+$")
UPLOAD_URL = re.compile(
    r"(?:https://logopedavalencia\.com)?(/wp-content/uploads/[^\"'\s<>\\)]+)"
)

DEAD_HEAD_LINK = re.compile(
    r"""<link\b[^>]*\b(?:rel=["'](?:pingback|https://api\.w\.org/|alternate|EditURI|shortlink)["'][^>]*|"""
    r"""href=["'][^"']*(?:xmlrpc\.php|/wp-json/|\?p=\d+)[^"']*["'][^>]*)>\s*""",
    re.I,
)
IE_HTML5 = re.compile(
    r"<!--\[if lt IE 9\]>\s*<script\b[^>]*html5\.js[^>]*>\s*</script>\s*<!\[endif\]-->\s*",
    re.I,
)
SCRIPT_SRC = re.compile(
    r"""<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>\s*</script>\s*""",
    re.I,
)
NOCONFLICT = re.compile(
    r"""<script\b[^>]*>\s*try\{jQuery\.noConflict\(\);\}catch\(e\)\{\};\s*</script>\s*""",
    re.I,
)
WPEMOJI = re.compile(
    r"""<script\b[^>]*>\s*window\._wpemojiSettings\b.*?</script>\s*""",
    re.I | re.S,
)
DIVI_EXTRA = re.compile(
    r"""<script\b[^>]*\bid=["']et-builder-modules-script-js-extra["'][^>]*>.*?</script>\s*""",
    re.I | re.S,
)
SHARETHIS_PREFETCH = re.compile(
    r"""<link\b[^>]*href=["']//platform-api\.sharethis\.com["'][^>]*>\s*""",
    re.I,
)
COMMENT_WRAP = re.compile(
    r"""<section\b[^>]*\bid=["']comment-wrap["'][^>]*>.*?</section>\s*""",
    re.I | re.S,
)
COMMENT_RESPOND = re.compile(
    r"""<div\b[^>]*\bid=["']respond["'][^>]*>.*?</div>\s*""",
    re.I | re.S,
)
COMMENTS_NUMBER = re.compile(
    r"""\s*\|\s*<span class=["']comments-number["']>.*?</span>""",
    re.I | re.S,
)
ANCHOR = re.compile(r"<a\b([^>]*)>(.*?)</a>", re.I | re.S)
HREF_ATTR = re.compile(r"""\bhref\s*=\s*(["'])(.*?)\1""", re.I | re.S)
SRC_ATTR = re.compile(r"""\b(href|src)\s*=\s*(["'])(.*?)\2""", re.I | re.S)
SRCSET_ATTR = re.compile(r"""\bsrcset\s*=\s*(["'])(.*?)\1""", re.I | re.S)

LEGACY_SCRIPT_MARKERS = (
    "ajax.googleapis.com/ajax/libs/jquery",
    "jquery.min.js",
    "jquery-migrate",
    "platform-api.sharethis.com",
    "frontend-builder-global-functions.js",
    "frontend-builder-scripts.js",
    "/wp-content/themes/Divi3/js/custom.js",
    "jquery.mobile.custom.min.js",
    "jquery.fitvids.js",
    "waypoints.min.js",
    "jquery.magnific-popup.js",
    "jquery.hashchange.js",
    "salvattore.min.js",
    "comment-reply.min.js",
    "akismet/_inc/form.js",
    "maps.googleapis.com/maps/api/js",
    "html5.js",
)


def html_pages():
    names = subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT).decode().splitlines()
    cookie = "politica-de-cookies/index.html"
    if cookie not in names and (ROOT / cookie).is_file():
        names.append(cookie)
    return [name for name in names if not name.startswith(SKIP_PREFIXES)]


def nfc(value):
    return unicodedata.normalize("NFC", value)


def strip_junk(value):
    cleaned = "".join(ch for ch in value if unicodedata.category(ch)[0] != "C" or ch in "\t")
    return cleaned.replace("\u200e", "").replace("\u200f", "").strip()


def repair_malformed_urls(source):
    result = source.replace(
        "httpswww.logopedavalencia.comhttps://logopedavalencia.com",
        "https://logopedavalencia.com",
    )
    result = result.replace(
        "httpswww.logopedavalencia.comhttps:\\/\\/logopedavalencia.com",
        "https:\\/\\/logopedavalencia.com",
    )
    result = result.replace("httpswww.logopedavalencia.com", "https://logopedavalencia.com")
    result = result.replace("httpwww.logopedavalencia.com", "http://logopedavalencia.com")
    result = result.replace("httpswww.logopedavalencia.com\\/", "https:\\/\\/logopedavalencia.com\\/")
    result = result.replace("https%3A%2F%2F%2F", "https%3A%2F%2Flogopedavalencia.com%2F")
    return result


def local_candidates(url_path):
    path = nfc(unquote(url_path.split("?")[0].split("#")[0]))
    if not path.startswith("/"):
        return []
    rel = path.lstrip("/")
    if path == "/":
        return ["index.html"]
    if path.endswith("/"):
        return [rel + "index.html", rel + "index.xml", rel.rstrip("/")]
    return [rel, rel + "/index.html", rel + "/index.xml", rel + ".html"]


def existing_local(url_path):
    path = nfc(unquote(url_path.split("?")[0].split("#")[0]))
    for candidate in local_candidates(path):
        if candidate and (ROOT / candidate).is_file():
            if path == "/":
                return "/"
            if candidate.endswith("/index.html") or candidate.endswith("/index.xml"):
                return "/" + candidate.rsplit("/", 1)[0] + "/"
            return "/" + candidate.replace("\\", "/")
    return None


def largest_upload_derivative(url_path):
    path = nfc(unquote(url_path.split("?")[0].split("#")[0]))
    if not path.startswith("/wp-content/uploads/"):
        return None
    target = ROOT / path.lstrip("/")
    if target.is_file():
        return path
    directory = target.parent
    if not directory.is_dir():
        return None
    stem = nfc(target.stem)
    suffix = target.suffix.lower()
    base = UPLOAD_DERIVATIVE.sub("", stem)
    matches = []
    for item in directory.iterdir():
        if not item.is_file() or item.suffix.lower() != suffix:
            continue
        item_stem = nfc(item.stem)
        item_base = UPLOAD_DERIVATIVE.sub("", item_stem)
        if item_stem == stem or item_base == base or item_stem.startswith(stem + "-") or stem.startswith(item_stem + "-"):
            matches.append(item)
    if not matches:
        return None
    best = max(matches, key=lambda item: item.stat().st_size)
    return "/" + str(best.relative_to(ROOT)).replace("\\", "/")


def resolve_internal_path(url_path):
    path = nfc(strip_junk(unquote(url_path.split("?")[0].split("#")[0])))
    if not path.startswith("/"):
        return None
    if not path.endswith("/") and existing_local(path + "/"):
        path = path + "/"
    alias = PATH_ALIASES.get(path) or PATH_ALIASES.get(path.rstrip("/") + "/")
    if alias and existing_local(alias):
        return alias
    dated = DATE_PERMALINK.match(path if path.endswith("/") else path + "/")
    if dated:
        slug = "/" + dated.group(1) + "/"
        if existing_local(slug):
            return slug
        alias = PATH_ALIASES.get(slug)
        if alias and existing_local(alias):
            return alias
    found = existing_local(path)
    if found:
        return found
    derivative = largest_upload_derivative(path)
    if derivative:
        return derivative
    nfc_path = nfc(path)
    if nfc_path != path:
        return existing_local(nfc_path) or largest_upload_derivative(nfc_path)
    return None


def split_url(raw, page_url):
    value = strip_junk(raw)
    if not value or value.startswith(("mailto:", "tel:", "javascript:", "data:", "#")):
        return None
    if value.startswith("//"):
        value = "https:" + value
    parsed = urlparse(value)
    if parsed.scheme in ("http", "https"):
        host = parsed.netloc.lower()
        if host not in SITE_HOSTS:
            return None
        path = parsed.path or "/"
        query = ("?" + parsed.query) if parsed.query else ""
        fragment = ("#" + parsed.fragment) if parsed.fragment else ""
        return path, query, fragment, True
    if value.startswith("/"):
        parsed = urlparse(value)
        return parsed.path or "/", (("?" + parsed.query) if parsed.query else ""), (
            ("#" + parsed.fragment) if parsed.fragment else ""
        ), False
    joined = urljoin(page_url, value)
    parsed = urlparse(joined)
    return parsed.path or "/", (("?" + parsed.query) if parsed.query else ""), (
        ("#" + parsed.fragment) if parsed.fragment else ""
    ), False


def public_path(path):
    resolved = resolve_internal_path(path)
    if resolved:
        return resolved
    return existing_local(path)


def clean_href(raw, page_url):
    parsed = split_url(raw, page_url)
    if parsed is None:
        return raw, "keep"
    path, query, fragment, absolute = parsed
    resolved = public_path(path)
    original = strip_junk(raw)
    if resolved:
        same_path = path.rstrip("/") == resolved.rstrip("/") or path == resolved
        already_clean = (
            (original.startswith("/") and not original.startswith("//"))
            or original.startswith("https://logopedavalencia.com")
        )
        if same_path and already_clean:
            return raw, "keep"
        clean = resolved + query + fragment
        if clean != original:
            return clean, "remap"
        return raw, "keep"
    if path.startswith(("/wp-json/", "/xmlrpc.php")) or path.startswith("/?"):
        return None, "remove"
    return None, "unwrap"


def rewrite_srcset(value, page_url):
    parts = []
    changed = False
    for chunk in value.split(","):
        item = chunk.strip()
        if not item:
            continue
        bits = item.split()
        url = bits[0]
        rest = bits[1:]
        new_url, action = clean_href(url, page_url)
        if action == "keep":
            parts.append(item)
            continue
        if new_url:
            parts.append(" ".join([new_url] + rest))
            changed = True
        else:
            changed = True
    return ", ".join(parts), changed


def remove_legacy_scripts(source):
    result = IE_HTML5.sub("", source)
    result = NOCONFLICT.sub("", result)
    result = WPEMOJI.sub("", result)
    result = DIVI_EXTRA.sub("", result)
    result = SHARETHIS_PREFETCH.sub("", result)

    def drop_script(match):
        src = match.group(1)
        if any(marker in src for marker in LEGACY_SCRIPT_MARKERS):
            return ""
        return match.group(0)

    return SCRIPT_SRC.sub(drop_script, result)


def remove_dead_head_links(source):
    def keep_or_drop(match):
        tag = match.group(0)
        lower = tag.lower()
        if "application/rss+xml" in lower or 'rel="alternate"' in lower and "rss+xml" in lower:
            return tag
        if any(
            marker in lower
            for marker in (
                "xmlrpc.php",
                "/wp-json/",
                "api.w.org",
                "edituri",
                "shortlink",
                "pingback",
                "oembed",
            )
        ):
            return ""
        return tag

    return DEAD_HEAD_LINK.sub(keep_or_drop, source)


def remove_comment_forms(source):
    result = COMMENT_WRAP.sub("", source)
    result = COMMENT_RESPOND.sub("", result)
    result = COMMENTS_NUMBER.sub("", result)
    return result


def rewrite_attributes(source, page_url, stats):
    def replace_src_href(match):
        attr, quote, raw = match.group(1), match.group(2), match.group(3)
        new_url, action = clean_href(raw, page_url)
        if action == "keep":
            return match.group(0)
        if new_url is None:
            stats["removed_attrs"] += 1
            return match.group(0)
        stats["remapped_attrs"] += 1
        return f"{attr}={quote}{new_url}{quote}"

    result = SRC_ATTR.sub(replace_src_href, source)

    def replace_srcset(match):
        quote, raw = match.group(1), match.group(2)
        rewritten, changed = rewrite_srcset(raw, page_url)
        if changed:
            stats["remapped_attrs"] += 1
            return f"srcset={quote}{rewritten}{quote}"
        return match.group(0)

    return SRCSET_ATTR.sub(replace_srcset, result)


def unwrap_dead_anchors(source, page_url, stats):
    def replace_anchor(match):
        attrs, inner = match.group(1), match.group(2)
        href_match = HREF_ATTR.search(attrs)
        if not href_match:
            return match.group(0)
        raw = href_match.group(2)
        new_url, action = clean_href(raw, page_url)
        if action == "keep":
            return match.group(0)
        if new_url:
            new_attrs = HREF_ATTR.sub(f'href="{new_url}"', attrs, count=1)
            stats["remapped_anchors"] += 1
            return f"<a{new_attrs}>{inner}</a>"
        stats["unwrapped_anchors"] += 1
        return inner

    previous = None
    result = source
    # Nested/repeated anchors: unwrap until stable.
    while previous != result:
        previous = result
        result = ANCHOR.sub(replace_anchor, result)
    return result


def repair_missing_uploads(source):
    def replace(match):
        raw = match.group(0)
        path = nfc(match.group(1).rstrip(".,;"))
        if (ROOT / path.lstrip("/")).is_file():
            return raw
        derivative = largest_upload_derivative(path)
        if not derivative:
            return raw
        if raw.startswith("https://logopedavalencia.com"):
            return "https://logopedavalencia.com" + derivative
        return derivative

    return UPLOAD_URL.sub(replace, source)


def clean(source, page_name="index.html"):
    stats = {
        "remapped_attrs": 0,
        "removed_attrs": 0,
        "remapped_anchors": 0,
        "unwrapped_anchors": 0,
    }
    page_url = "/" + page_name.replace("index.html", "")
    result = repair_malformed_urls(source)
    result = repair_missing_uploads(result)
    result = remove_legacy_scripts(result)
    result = remove_dead_head_links(result)
    result = remove_comment_forms(result)
    result = unwrap_dead_anchors(result, page_url, stats)
    result = rewrite_attributes(result, page_url, stats)
    result = repair_malformed_urls(result)
    result = result.replace(
        "/assets/interiors.css?v=20261224-1",
        "/assets/interiors.css?v=20261224-2",
    )
    return result, stats


class _LinkParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        for attr in ("href", "src"):
            if data.get(attr):
                self.links.append(data[attr])
        if data.get("srcset"):
            for part in data["srcset"].split(","):
                url = part.strip().split(" ")[0]
                if url:
                    self.links.append(url)


def remaining_broken(page_name, source):
    parser = _LinkParser()
    parser.feed(source)
    page_url = "/" + page_name.replace("index.html", "")
    broken = []
    for raw in parser.links:
        parsed = split_url(raw, page_url)
        if parsed is None:
            continue
        path, _query, _fragment, _absolute = parsed
        if resolve_internal_path(path) is None and not existing_local(path):
            broken.append(raw)
    return broken


def main():
    changed = 0
    totals = {
        "remapped_attrs": 0,
        "removed_attrs": 0,
        "remapped_anchors": 0,
        "unwrapped_anchors": 0,
    }
    for name in html_pages():
        path = ROOT / name
        source = path.read_text(encoding="utf-8")
        result, stats = clean(source, name)
        for key, value in stats.items():
            totals[key] += value
        if result != source:
            path.write_text(result, encoding="utf-8")
            changed += 1
    print(f"Updated {changed} HTML pages.")
    print(totals)


if __name__ == "__main__":
    main()
