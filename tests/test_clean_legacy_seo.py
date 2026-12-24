import unittest

from tools.clean_legacy_seo import clean


class CleanLegacySeoTests(unittest.TestCase):
    def test_repairs_malformed_urls_and_concatenated_assets(self):
        source = (
            '<meta property="og:url" content="httpswww.logopedavalencia.com/dislexia/">'
            '<img src="httpswww.logopedavalencia.comhttps://logopedavalencia.com/wp-content/uploads/2016/01/resumen-2.jpg">'
        )
        result, _ = clean(source, "dislexia/index.html")
        self.assertNotIn("httpswww.", result)
        self.assertIn("https://logopedavalencia.com/dislexia/", result)
        self.assertIn("/wp-content/uploads/2016/01/resumen-2.jpg", result)

    def test_remaps_unambiguous_paths_and_unwraps_dead_links(self):
        source = (
            '<p><a href="/tartamudez/">tartamudez</a> y '
            '<a href="/logopedia-domicilio-valencia/">logopedia a domicilio</a>.</p>'
        )
        result, stats = clean(source, "dislexia/index.html")
        self.assertIn('href="/tartamudez-2/"', result)
        self.assertNotIn("/logopedia-domicilio-valencia/", result)
        self.assertIn("logopedia a domicilio", result)
        self.assertGreaterEqual(stats["unwrapped_anchors"], 1)

    def test_rewrites_legacy_domain_article_links_and_keeps_phone(self):
        source = (
            '<a href="http://www.lauravidalpastor.com/2013/06/12/como-detectar-ictus/">ictus</a>'
            '<a href="tel:+34670713243">670 713 243</a>'
        )
        result, _ = clean(source, "dano-cerebral-ictus/index.html")
        self.assertIn('href="/como-detectar-ictus/"', result)
        self.assertIn('href="tel:+34670713243"', result)
        self.assertNotIn("lauravidalpastor.com", result)

    def test_removes_unused_jquery_sharethis_and_comment_forms(self):
        source = (
            '<script src="//ajax.googleapis.com/ajax/libs/jquery/3.6.0/jquery.min.js"></script>'
            '<script src="//platform-api.sharethis.com/js/sharethis.js#product=ga"></script>'
            '<section id="comment-wrap"><form action="httpswww.logopedavalencia.com/wp-comments-post.php"></form></section>'
            '<script src="/assets/measurement.js"></script>'
        )
        result, _ = clean(source, "dislexia/index.html")
        self.assertNotIn("jquery", result)
        self.assertNotIn("sharethis", result)
        self.assertNotIn("wp-comments-post.php", result)
        self.assertIn('src="/assets/measurement.js"', result)


if __name__ == "__main__":
    unittest.main()
