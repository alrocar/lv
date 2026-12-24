"""Install the single consent-gated measurement tags and cookie-policy links."""

from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
CSS_TAG = '<link rel="stylesheet" href="/assets/measurement.css?v=20261224-1">'
SCRIPT_TAGS = (
    '<script src="/assets/measurement-policy.js"></script>\n'
    '<script src="/assets/measurement.js"></script>'
)
FOOTER_LINKS = (
    '<a href="/politica-de-cookies/">Política de cookies</a>'
    '<button type="button" class="lv-consent-manage" data-lv-consent-reopen>Cambiar cookies</button>'
)
LEGACY_GA = re.compile(
    r'<script>\s*jQuery\(document\)\.ready\(function \(\) \{\s*'
    r"jQuery\.post\('httpswww\.logopedavalencia\.com\?ga_action=googleanalytics_get_script'.*?</script>",
    re.S,
)
SHARETHIS_SCRIPT = re.compile(
    r'<script src="//platform-api\.sharethis\.com/js/sharethis\.js#product=ga"[^>]*></script>\s*',
)
SHARETHIS_DNS = re.compile(
    r'<link rel="dns-prefetch" href="//platform-api\.sharethis\.com">\s*',
)
SKIP_PREFIXES = ('cdn-cgi/',)


def install(source):
    result = SHARETHIS_DNS.sub('', SHARETHIS_SCRIPT.sub('', LEGACY_GA.sub('', source)))
    if CSS_TAG not in result:
        if '</head>' not in result:
            raise ValueError('Missing </head>')
        result = result.replace('</head>', CSS_TAG + '\n</head>', 1)
    if 'src="/assets/measurement.js"' not in result:
        if '</body>' not in result:
            raise ValueError('Missing </body>')
        result = result.replace('</body>', SCRIPT_TAGS + '\n</body>', 1)
    if 'href="/politica-de-cookies/"' not in result:
        updated, count = re.subn(
            r'(<a href="/aviso-legal/">Aviso legal</a>)',
            r'\1' + FOOTER_LINKS,
            result,
            count=1,
        )
        if count != 1:
            raise ValueError('Missing footer legal link')
        result = updated
    elif 'data-lv-consent-reopen' not in result:
        result = result.replace(
            '<a href="/politica-de-cookies/">Política de cookies</a>',
            FOOTER_LINKS,
            1,
        )
    return result


def main():
    changed = 0
    for name in subprocess.check_output(['git', 'ls-files', '*.html'], cwd=ROOT).decode().splitlines():
        if name.startswith(SKIP_PREFIXES):
            continue
        path = ROOT / name
        source = path.read_text(encoding='utf-8')
        result = install(source)
        if result != source:
            path.write_text(result, encoding='utf-8')
            changed += 1
    cookie_page = ROOT / 'politica-de-cookies' / 'index.html'
    if cookie_page.exists():
        source = cookie_page.read_text(encoding='utf-8')
        result = install(source)
        if result != source:
            cookie_page.write_text(result, encoding='utf-8')
            changed += 1
    print(f'Installed measurement tags on {changed} HTML pages.')


if __name__ == '__main__':
    main()
