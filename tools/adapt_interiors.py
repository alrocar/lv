"""Apply the shared brand frame without rewriting legacy page/article content."""
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}

class ElementBounds(HTMLParser):
    def __init__(self, source, element_id):
        super().__init__(convert_charrefs=False)
        self.source, self.element_id = source, element_id
        self.offsets = [0]
        for line in source.splitlines(keepends=True):
            self.offsets.append(self.offsets[-1] + len(line))
        self.start = self.end = None
        self.depth = 0
        self.tag = None
        self.feed(source)
    def source_position(self):
        line, col = self.getpos()
        return self.offsets[line - 1] + col
    def handle_starttag(self, tag, attrs):
        if self.end is not None:
            return
        if self.start is None and dict(attrs).get('id') == self.element_id:
            self.start, self.tag = self.source_position(), tag
            self.depth = 1
        elif self.start is not None and tag == self.tag and tag not in VOID:
            self.depth += 1
    def handle_endtag(self, tag):
        if self.start is not None and self.end is None and tag == self.tag:
            self.depth -= 1
            if self.depth == 0:
                self.end = self.source.index('>', self.source_position()) + 1
    def text(self):
        if self.start is None or self.end is None:
            raise ValueError(f'Missing complete element {self.element_id}')
        return self.source[self.start:self.end]

HEADER = '''<a class="lv-skip" href="#main-content">Saltar al contenido</a>
<header class="lv-header"><div class="lv-frame">
<a class="lv-brand" href="/">Laura Vidal Pastor<span>LOGOPEDA · VALENCIA</span></a>
<nav aria-label="Navegación principal"><a href="/#servicios">Servicios</a><a href="/logopeda-laura-vidal-pastor/">Sobre mí</a><a href="/blog/">Blog</a><a href="/guias/">Guías</a><a href="/contacto/">Contacto</a><a class="lv-call" href="tel:+34670713243">670 713 243 ↗</a></nav>
</div></header>
<nav class="lv-services" aria-label="Áreas de intervención"><div class="lv-frame"><a href="/tartamudez-2/">Tartamudez</a><a href="/dano-cerebral-ictus/">Daño cerebral e ictus</a><a href="/dislalia/">Habla y pronunciación</a><a href="/que-es-la-dislexia/">Lectoescritura</a><a href="/deglucion/">Deglución atípica</a></div></nav>'''

FOOTER = '''<section class="lv-contact" aria-labelledby="lv-contact-title"><div class="lv-frame"><p class="lv-eyebrow">INFORMACIÓN Y CITA PREVIA</p><h2 id="lv-contact-title">Consulta tu caso.</h2><p>Escríbeme o llámame para resolver dudas sobre la atención logopédica o consultar disponibilidad.</p><div class="lv-actions"><a class="lv-button" href="https://wa.me/34670713243?text=Hola%20Laura%2C%20me%20gustar%C3%ADa%20informarme%20sobre%20las%20sesiones.">Escribir por WhatsApp ↗</a><a href="tel:+34670713243">670 713 243</a></div><p class="lv-hours">Mañanas 10:00–13:00 · Tardes 16:00–20:00 · Con cita previa</p></div></section>
<footer class="lv-footer"><div class="lv-frame"><a class="lv-brand" href="/">Laura Vidal Pastor<span>LOGOPEDA · VALENCIA</span></a><address>Carrer de les Penyes<br>46185 La Pobla de Vallbona, Valencia<br><a href="https://www.google.com/maps/dir/?api=1&amp;destination=Laura%20Vidal%20Pastor&amp;destination_place_id=ChIJJyhQw7ZfcEARi4mSMObq2q8">Cómo llegar ↗</a></address><div><a href="/guias/">Guías prácticas</a><a href="/contacto/">Contacto</a><a href="/blog/">Blog y recursos</a><a href="/aviso-legal/">Aviso legal</a><a href="/politica-de-cookies/">Política de cookies</a><button type="button" class="lv-consent-manage" data-lv-consent-reopen>Cambiar cookies</button></div></div></footer>'''

def adapt(source):
    if 'data-lv-interior="1"' in source:
        return source
    content_start = ElementBounds(source, 'main-content').start
    footer_start = ElementBounds(source, 'main-footer').start
    if content_start is None or footer_start is None:
        raise ValueError('Missing content or footer boundary')
    before = source[content_start:footer_start]
    edits = []
    for element_id, replacement in [('main-header', HEADER), ('main-footer', FOOTER), ('top-header', '')]:
        bounds = ElementBounds(source, element_id)
        if bounds.start is None and element_id == 'top-header':
            continue
        bounds.text()
        edits.append((bounds.start, bounds.end, replacement))
    result = source
    for start, end, replacement in sorted(edits, reverse=True):
        result = result[:start] + replacement + result[end:]
    result, count = re.subn(r'<body\b([^>]*)>', lambda m: '<body' + re.sub(r'class="([^"]*)"', lambda c: 'class="' + c[1] + ' lv-interior"', m[1]) + ' data-lv-interior="1">', result, count=1)
    if count != 1 or ' lv-interior"' not in result:
        raise ValueError('Expected body with class attribute')
    result = result.replace('</head>', '<link rel="stylesheet" href="/assets/interiors.css?v=20261224-mustard">\n</head>', 1)
    new_start = ElementBounds(result, 'main-content').start
    new_end = result.index('<section class="lv-contact"')
    if result[new_start:new_end] != before:
        raise ValueError('Page content changed during frame migration')
    return result

def main():
    changed = 0
    for name in subprocess.check_output(['git', 'ls-files', '*.html']).decode().splitlines():
        if name == 'index.html' or name.startswith(('propuestas/', 'cdn-cgi/')):
            continue
        path = Path(name)
        source = path.read_text()
        result = adapt(source)
        if result != source:
            path.write_text(result)
            changed += 1
    print(f'Adapted {changed} interiors; main-content preserved byte for byte.')

if __name__ == '__main__':
    main()
