import unittest
from tools.clean_brand_details import clean

class BrandDetailsTests(unittest.TestCase):
    def test_removes_social_widgets_and_preserves_surrounding_content(self):
        source='<p>Texto anterior.</p><ul class="et-social-icons"><li><a href="https://twitter.com/lauvipas">Twitter</a></li></ul><p>Texto posterior.</p>'
        self.assertEqual(clean(source),'<p>Texto anterior.</p><p>Texto posterior.</p>')
    def test_keeps_article_link_text_and_contact_actions(self):
        source='<p>Colabora con <a href="https://www.facebook.com/asociacion">la asociación</a>.</p><a href="tel:+34670713243">Llamar</a><a href="https://wa.me/34670713243">WhatsApp</a>'
        self.assertEqual(clean(source),'<p>Colabora con la asociación.</p><a href="tel:+34670713243">Llamar</a><a href="https://wa.me/34670713243">WhatsApp</a>')
    def test_cleans_address_text_and_query_without_altering_other_numbers(self):
        source='Carrer de les Penyes, 1B<br>46185<a href="https://maps.google.com/?q=Penyes%201B%2C%20Valencia">Mapa</a><style>color:#1b1b1b</style>'
        self.assertEqual(clean(source),'Carrer de les Penyes<br>46185<a href="https://maps.google.com/?q=Penyes%2C%20Valencia">Mapa</a><style>color:#1b1b1b</style>')

if __name__=='__main__':unittest.main()
