import unittest
from tools.adapt_interiors import adapt, ElementBounds

class InteriorMigrationTests(unittest.TestCase):
    def source(self, closed=True):
        content = '<div id="main-content"><article><h1>Dislexia</h1><p>Texto clínico &amp; enlaces <a href="/dislalia/">conservados</a>.</p></article>'
        if closed:
            content += '</div>'
        return '<!doctype html><html lang="es"><head><title>Título original</title><link rel="canonical" href="https://logopedavalencia.com/dislexia/"></head><body class="legacy"><div id="top-header"><div>Anterior</div></div><header id="main-header"><nav>Menú</nav></header>' + content + '<footer id="main-footer"><div>Pie antiguo</div></footer></body></html>'

    def test_preserves_content_and_search_metadata(self):
        source = self.source()
        result = adapt(source)
        self.assertEqual(ElementBounds(source, 'main-content').text(), ElementBounds(result, 'main-content').text())
        self.assertIn('<title>Título original</title>', result)
        self.assertIn('href="https://logopedavalencia.com/dislexia/"', result)
        self.assertIn('href="/assets/interiors.css?', result)

    def test_preserves_content_when_legacy_div_is_not_closed(self):
        source = self.source(closed=False)
        result = adapt(source)
        before = source[source.index('<div id="main-content">'):source.index('<footer id="main-footer">')]
        after = result[result.index('<div id="main-content">'):result.index('<section class="lv-contact"')]
        self.assertEqual(before, after)

    def test_repeated_application_is_unchanged(self):
        result = adapt(self.source())
        self.assertEqual(result, adapt(result))

if __name__ == '__main__':
    unittest.main()
