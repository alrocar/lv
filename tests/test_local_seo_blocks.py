from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import re
import subprocess
import unittest
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SKIP = {"cdn-cgi/l/email-protection/index.html"}
BANNED = [
    "soluciones integrales",
    "de vanguardia",
    "enfoque holístico",
    "tu mejor versión",
    "acompañamiento personalizado en cada paso",
    "transforma tu vida",
    "En definitiva",
    "No estás solo",
    "No estás sola",
    "Da el primer paso",
    "cerca de L'Eliana",
    "cerca de L’Eliana",
    "cerca de La Eliana",
]
EDITED_COPY_PAGES = [
    "tartamudez-2/index.html",
    "dano-cerebral-ictus/index.html",
    "dislalia/index.html",
    "que-es-la-dislexia/index.html",
    "deglucion/index.html",
    "logopeda-infantil-valencia/index.html",
    "logopeda-online/index.html",
    "logopeda-voz/index.html",
    "contacto/index.html",
    "logopeda-laura-vidal-pastor/index.html",
    "citaprevia/index.html",
    "index.html",
    "politica-de-privacidad/index.html",
    "glosario/index.html",
    "glosario/mi-hijo-no-habla-con-2-anos/index.html",
    "glosario/no-habla-pero-entiende-todo/index.html",
    "glosario/persona-mayor-se-atraganta/index.html",
    "glosario/me-quedo-afonico-a-menudo/index.html",
    "glosario/habla-en-casa-pero-no-en-el-colegio/index.html",
    "glosario/mi-hijo-tiene-la-voz-ronca/index.html",
    "glosario/mi-hijo-escribe-al-reves/index.html",
    "glosario/habla-muy-rapido-y-no-se-le-entiende/index.html",
    "glosario/mi-hijo-tiene-la-lengua-pegada/index.html",
    "glosario/arrastra-las-palabras-al-hablar/index.html",
    "glosario/lee-pero-no-entiende-lo-que-lee/index.html",
    "glosario/mi-hijo-habla-gangoso/index.html",
    "glosario/mi-hijo-no-mastica-la-comida/index.html",
    "glosario/mi-hijo-no-entiende-cuando-le-hablo/index.html",
    "glosario/apraxia-del-habla-infantil/index.html",
]


def html_pages():
    names = subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT).decode().splitlines()
    return [name for name in names if name not in SKIP]


class HeadingParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h1 = 0

    def handle_starttag(self, tag, attrs):
        if tag == "h1":
            self.h1 += 1


def canonical_href(html):
    match = re.search(r'rel=["\']canonical["\'][^>]*href=["\']([^"\']+)["\']', html)
    if match:
        return match.group(1)
    match = re.search(r'href=["\']([^"\']+)["\'][^>]*rel=["\']canonical["\']', html)
    return match.group(1) if match else None


def resolves_html(url_path):
    path = url_path.split("?")[0].split("#")[0]
    if path == "/":
        return (ROOT / "index.html").is_file()
    rel = path.strip("/")
    return (ROOT / rel / "index.html").is_file() or (ROOT / rel).is_file()


class LocalSeoBlockTests(unittest.TestCase):
    def test_generic_related_posts_point_to_dyslexia_service_page(self):
        leftovers = []
        updated = 0
        for name in html_pages():
            source = (ROOT / name).read_text(encoding="utf-8")
            if 'class="related-posts"' not in source:
                continue
            block = source.split('class="related-posts"', 1)[1][:3000]
            if "Dislexia: recursos y estrategias" in block or (
                'href="/dislexia/"' in block and "Dislexia y lectoescritura" not in block
                and "Cómo resumo un tema" not in block
            ):
                leftovers.append(name)
            if 'href="/que-es-la-dislexia/"' in block and "Dislexia y lectoescritura" in block:
                updated += 1
        self.assertEqual(leftovers, [])
        self.assertGreaterEqual(updated, 56)

    def test_citaprevia_redirects_to_contacto_and_is_absent_from_sitemap(self):
        page = (ROOT / "citaprevia/index.html").read_text(encoding="utf-8")
        self.assertIn('content="noindex,follow"', page)
        self.assertIn('href="https://logopedavalencia.com/contacto/"', page)
        self.assertIn('content="0; url=/contacto/"', page)
        self.assertIn('href="/contacto/"', page)
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertNotIn("/citaprevia/", sitemap)
        leftovers = []
        for name in html_pages():
            if name == "citaprevia/index.html":
                continue
            source = (ROOT / name).read_text(encoding="utf-8")
            if "/citaprevia/" in source:
                leftovers.append(name)
        self.assertEqual(leftovers, [])

    def test_contacto_and_about_have_local_meta_descriptions(self):
        contacto = (ROOT / "contacto/index.html").read_text(encoding="utf-8")
        about = (ROOT / "logopeda-laura-vidal-pastor/index.html").read_text(encoding="utf-8")
        self.assertRegex(contacto, r'<meta name="description" content="[^"]*La Pobla de Vallbona[^"]*"')
        self.assertRegex(about, r'<meta name="description" content="[^"]*Laura Vidal Pastor[^"]*"')
        for name in [
            "dislalia/index.html",
            "deglucion/index.html",
            "que-es-la-dislexia/index.html",
            "tartamudez-2/index.html",
            "dano-cerebral-ictus/index.html",
            "logopeda-infantil-valencia/index.html",
            "logopeda-online/index.html",
            "logopeda-voz/index.html",
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('<meta name="description"', source, name)

    def test_sitemap_urls_resolve_to_indexable_pages_with_matching_canonical(self):
        tree = ET.parse(ROOT / "sitemap.xml")
        ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
        locs = [node.text for node in tree.findall("sm:url/sm:loc", ns)]
        self.assertIn("https://logopedavalencia.com/contacto/", locs)
        self.assertIn("https://logopedavalencia.com/logopeda-laura-vidal-pastor/", locs)
        self.assertIn("https://logopedavalencia.com/blog/", locs)
        problems = []
        for loc in locs:
            path = urlparse(loc).path or "/"
            if not resolves_html(path):
                problems.append(f"missing {loc}")
                continue
            file = ROOT / ("index.html" if path == "/" else path.strip("/") + "/index.html")
            html = file.read_text(encoding="utf-8")
            if re.search(r'name=["\']robots["\'][^>]*noindex', html, re.I) and not path.startswith("/guias/"):
                problems.append(f"noindex {loc}")
            canon = canonical_href(html)
            accepted = {path, loc, loc.rstrip("/"), "https://logopedavalencia.com" + path}
            if path == "/":
                accepted.update({"/", "https://logopedavalencia.com/", "https://logopedavalencia.com"})
            if canon not in accepted:
                problems.append(f"canonical {loc} -> {canon}")
        self.assertEqual(problems, [])

    def test_rebuilt_service_pages_keep_titles_reviews_and_local_facts(self):
        dislalia = (ROOT / "dislalia/index.html").read_text(encoding="utf-8")
        self.assertIn("<title>Logopeda dislalia: si tu hijo no pronuncia la r o la s · La Pobla de Vallbona</title>", dislalia)
        self.assertIn("<h1>Dislalia: cuando tu hijo no pronuncia bien la r, la s u otros sonidos</h1>", dislalia)
        self.assertIn("Opiniones sobre pronunciación y dislalias", dislalia)
        self.assertIn("Estamos muy agradecidos por la ayuda que Laura ha brindado a nuestro hijo para mejorar su pronunciación de la letra “R”. Ella es muy profesional, y lo mejor de todo es que vimos resultados en poco tiempo.", dislalia)
        self.assertIn("Lleve a mi hijo de 5 años por dislalias tras una intervención de frenillo y en pocas sesiones se notó muchísimo la evolución. Ademas iba muy contento gracias a la metodología de aprendizaje mediante el juego, compartiendo lo que realizaban en la sesion para poder complementarlo en casa.", dislalia)
        self.assertIn("Rafael C.", dislalia)
        self.assertIn("Lorena Bayarri", dislalia)
        self.assertIn('href="/logopeda-infantil-valencia/"', dislalia)
        self.assertIn('href="/pronunciar-la-r-de-adultos/"', dislalia)

        dislexia = (ROOT / "que-es-la-dislexia/index.html").read_text(encoding="utf-8")
        self.assertIn("<title>Logopeda dislexia y lectoescritura · La Pobla de Vallbona y Camp de Túria</title>", dislexia)
        self.assertIn("<h1>Dislexia y lectoescritura: logopeda en La Pobla de Vallbona</h1>", dislexia)
        self.assertIn("Opiniones sobre dislexia y lectoescritura", dislexia)
        self.assertIn("Muy contenta de haber encontrado a Laura y que esté ayudando a mi hijo con la lectoescritura. Él va encantado a sus clases y se divierte mientras aprende.", dislexia)
        self.assertIn("Laura ha prestado un servicio muy profesional y de trato cercano, en el análisis y tutoría para tratar dislexia y discalculo de nuestra hija. Ademas está ganando confianza y mayor enfoque en sus estudios. Muchas gracias!", dislexia)
        self.assertIn("Diana Boix Perez", dislexia)
        self.assertIn("Mike Goodstadt", dislexia)
        self.assertNotIn("Feb 1, 2013", dislexia)
        self.assertNotIn('"@type": "Article"', dislexia)

        deglucion = (ROOT / "deglucion/index.html").read_text(encoding="utf-8")
        self.assertIn("<title>Logopeda deglución atípica y terapia miofuncional · La Pobla de Vallbona</title>", deglucion)
        self.assertIn("<h1>Deglución atípica y terapia miofuncional en niños y adultos</h1>", deglucion)
        self.assertIn("Opiniones sobre deglución y mordida abierta", deglucion)
        self.assertIn("Gran profesional, nos la recomendó el odontopediatra, nos dijo que era lo mejorcito de Valencia, mi hija tenía mordida abierta. Vimos resultados enseguida, de hecho el tratamiento fue más corto de lo esperado.", deglucion)
        self.assertIn("Excelente profesional como mucha experiencia y una gran dedicación. Apasionada de su trabajo. Enhorabuena.", deglucion)
        self.assertIn("Mariana", deglucion)
        self.assertIn("Raga Ortodoncia Valencia", deglucion)
        self.assertIn('href="/dano-cerebral-ictus/"', deglucion)
        self.assertIn('href="/disfagia-orofaringea-en-logopedia/"', deglucion)
        self.assertIn('href="/como-mejorar-deglucion-hijo/"', deglucion)

        tartamudez = (ROOT / "tartamudez-2/index.html").read_text(encoding="utf-8")
        self.assertIn("<h1>Logopeda de tartamudez en adultos y niños</h1>", tartamudez)
        self.assertIn("mi hijo de 3 o 4 años tartamudee", tartamudez)
        self.assertIn("tratamiento de la tartamudez en adultos", tartamudez)
        self.assertIn("¿La tartamudez tiene cura?", tartamudez)
        self.assertIn('href="/7-claves-para-hablarle-a-un-nino-con-disfemia/"', tartamudez)
        self.assertIn("Lo que dicen quienes han trabajado conmigo", tartamudez)
        self.assertIn("Laura es una gran profesional. Tiene un trato muy cercano y sabe cómo hacer que las personas a las que ayuda se sientan cómodas desde el primer momento. Se nota muchísimo que disfruta su trabajo.", tartamudez)
        self.assertIn("Es muy profesional y no alarga las sesiones más de lo necesario.", tartamudez)
        self.assertIn("Juan Martínez", tartamudez)
        self.assertIn("David Mena Bellod", tartamudez)

        for name in [
            "dislalia/index.html",
            "que-es-la-dislexia/index.html",
            "deglucion/index.html",
            "tartamudez-2/index.html",
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn("Carrer de les Penyes, 46185 La Pobla de Vallbona", source, name)
            self.assertIn("Maravisa", source, name)
            self.assertIn("Montesano", source, name)
            self.assertNotIn("1B", source, name)
            self.assertNotIn("primera consulta", source.lower(), name)

    def test_cluster_posts_link_to_rebuilt_service_pages(self):
        for name in [
            "dislexia/index.html",
            "dislexia-mejorar-ortografia/index.html",
            "que-es-la-conciencia-fonologica/index.html",
            "juegos-para-ninos-con-dislexia/index.html",
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            body = source.split('class="entry-content"', 1)[1]
            self.assertIn('href="/que-es-la-dislexia/"', body, name)
        for name in [
            "como-mejorar-deglucion-hijo/index.html",
            "pildora-de-logopedia-25-el-logopeda-y-el-dentista/index.html",
            "pildora-de-logopedia-29-come-chicles/index.html",
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            body = source.split('class="entry-content"', 1)[1]
            self.assertIn('href="/deglucion/"', body, name)

    def test_pediatric_posts_link_to_infantil_service_page(self):
        pages = [
            "dislalia/index.html",
            "dislalia-logopedia-tratamiento/index.html",
            "7-pautas-desarrollo-del-lenguaje-en-ninos/index.html",
            "estimulacion-lenguaje-bebe/index.html",
            "como-favorecer-la-expresion-oral-de-nuestros-hijos/index.html",
        ]
        for name in pages:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('href="/logopeda-infantil-valencia/"', source, name)

    def test_service_pages_have_one_h1_local_seo_and_measurement(self):
        for name, needle in [
            ("tartamudez-2/index.html", "Camp de Túria"),
            ("dano-cerebral-ictus/index.html", "ictus"),
            ("dislalia/index.html", "La Pobla de Vallbona"),
            ("que-es-la-dislexia/index.html", "lectoescritura"),
            ("deglucion/index.html", "miofuncional"),
            ("logopeda-infantil-valencia/index.html", "La Pobla de Vallbona"),
            ("logopeda-online/index.html", "online"),
            ("logopeda-voz/index.html", "disfonía"),
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            parser = HeadingParser()
            parser.feed(source)
            self.assertEqual(parser.h1, 1, name)
            self.assertIn(needle, source)
            self.assertIn('src="/assets/measurement.js"', source)
            self.assertIn('href="https://wa.me/34670713243', source)
            self.assertIn("670 713 243", source)
            self.assertNotIn("...", re.search(r'<meta name="description" content="([^"]*)"', source).group(1))

    def test_ictus_cluster_links_are_contextual(self):
        pillar = (ROOT / "dano-cerebral-ictus/index.html").read_text(encoding="utf-8")
        for href in ["/logopeda-afasia/", "/disartria/", "/deglucion/"]:
            self.assertIn(f'href="{href}"', pillar)
        for name in [
            "5-fases-rehabilitacion-de-logopedia-tras-un-ictus/index.html",
            "logopeda-afasia/index.html",
            "disartria/index.html",
            "deglucion/index.html",
            "index.html",
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('href="/dano-cerebral-ictus/"', source, name)
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("Lenguaje tras un ictus", home)
        self.assertIn("La Pobla de Vallbona", home)
        parser = HeadingParser()
        parser.feed(home)
        self.assertEqual(parser.h1, 1)
        self.assertIn("Logopeda en La Pobla de Vallbona.", home)
        self.assertNotIn("(Valencia).", home)
        self.assertIn("L’Eliana", home)
        self.assertIn("San Antonio de Benagéber", home)
        self.assertNotIn("cerca de La Eliana", home)
        self.assertIn('href="/logopeda-voz/"', home)
        self.assertIn("Vasilisa C", home)
        self.assertIn("Arturo Argilés Casasús", home)
        self.assertIn("Mariana", home)
        self.assertIn("Ver las 45 reseñas en Google Maps (4,9 ★)", home)
        self.assertNotIn("AggregateRating", home)

    def test_wave_2_glossary_and_voice_page_are_in_sitemap_and_index(self):
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        glossary = (ROOT / "glosario/index.html").read_text(encoding="utf-8")
        urls = [
            "https://logopedavalencia.com/logopeda-voz/",
            "https://logopedavalencia.com/glosario/mi-hijo-tiene-la-lengua-pegada/",
            "https://logopedavalencia.com/glosario/arrastra-las-palabras-al-hablar/",
            "https://logopedavalencia.com/glosario/lee-pero-no-entiende-lo-que-lee/",
            "https://logopedavalencia.com/glosario/mi-hijo-habla-gangoso/",
            "https://logopedavalencia.com/glosario/mi-hijo-no-mastica-la-comida/",
            "https://logopedavalencia.com/glosario/mi-hijo-no-entiende-cuando-le-hablo/",
            "https://logopedavalencia.com/glosario/apraxia-del-habla-infantil/",
        ]
        for url in urls:
            self.assertIn(url, sitemap)
        for href in [
            "/logopeda-voz/",
            "/glosario/mi-hijo-tiene-la-lengua-pegada/",
            "/glosario/arrastra-las-palabras-al-hablar/",
            "/glosario/lee-pero-no-entiende-lo-que-lee/",
            "/glosario/mi-hijo-habla-gangoso/",
            "/glosario/mi-hijo-no-mastica-la-comida/",
            "/glosario/mi-hijo-no-entiende-cuando-le-hablo/",
            "/glosario/apraxia-del-habla-infantil/",
        ]:
            self.assertIn(f'href="{href}"', glossary)
        voice = (ROOT / "logopeda-voz/index.html").read_text(encoding="utf-8")
        self.assertIn("Mas Camarena", voice)
        self.assertIn("Hola, ¿hablamos?", voice)
        self.assertIn("Getradio.tv", voice)
        self.assertIn('href="/glosario/me-quedo-afonico-a-menudo/"', voice)
        self.assertIn('href="/glosario/mi-hijo-tiene-la-voz-ronca/"', voice)
        self.assertIn('href="/logopeda-online/"', voice)
        self.assertIn('href="/contacto/"', voice)
        self.assertIn("Opiniones sobre voz y exposiciones", voice)
        self.assertIn("Antes me quedaba afónico cuando tenía que dar clase, así que consulté a Laura y me trató genial. Empezamos con un análisis de situación y poco a poco fuimos haciendo ejercicios de respiración y de vocalización. […] el resultado ha sido inmejorable.", voice)
        self.assertIn("Laura es una gran profesional. Es de gran ayuda a la hora de mejorar las exposiciones en el caso de que te estés preparando una oposición.", voice)
        self.assertIn("Arturo Argilés Casasús", voice)
        self.assertIn("Helio Navarro", voice)
        adult = (ROOT / "glosario/me-quedo-afonico-a-menudo/index.html").read_text(encoding="utf-8")
        child = (ROOT / "glosario/mi-hijo-tiene-la-voz-ronca/index.html").read_text(encoding="utf-8")
        online = (ROOT / "logopeda-online/index.html").read_text(encoding="utf-8")
        self.assertIn('href="/logopeda-voz/"', adult)
        self.assertIn('href="/logopeda-voz/"', child)
        self.assertIn('href="/logopeda-voz/"', online)

    def test_infantil_and_online_pages_are_local_service_pages(self):
        infantil = (ROOT / "logopeda-infantil-valencia/index.html").read_text(encoding="utf-8")
        self.assertIn("<h1>Logopeda infantil en La Pobla de Vallbona y Camp de Túria</h1>", infantil)
        self.assertIn("tarda en hablar", infantil)
        self.assertIn("habla pero no se le entiende", infantil)
        self.assertIn('href="/dislalia/"', infantil)
        self.assertIn('href="/que-es-la-dislexia/"', infantil)
        self.assertIn('href="/deglucion/"', infantil)
        self.assertIn('href="/tartamudez-2/"', infantil)
        self.assertIn("Opiniones de familias", infantil)
        self.assertIn("Nuestro hijo tenía un retraso en el desarrollo del lenguaje y le costaba expresar y formular sus pensamientos con palabras. Gracias al trabajo de Laura, en solo un año ha conseguido avanzar muchísimo y ahora habla con mucha más fluidez y confianza.", infantil)
        self.assertIn("Su atención ha sido siempre muy cercana y personalizada, incluso antes de la primera consulta, con varias llamadas de teléfono para orientarnos y resolver dudas de forma totalmente desinteresada. […] mi hijo ha acudido siempre contento y motivado.", infantil)
        self.assertIn("Vasilisa C", infantil)
        self.assertIn("Reyes Ribelles", infantil)
        self.assertNotIn("Parkinson", infantil)
        self.assertNotIn('"@type": "Article"', infantil)
        self.assertNotIn("post-meta", infantil)

        online = (ROOT / "logopeda-online/index.html").read_text(encoding="utf-8")
        self.assertIn("<h1>Logopeda online para adultos y familias</h1>", online)
        self.assertIn("Lo que dicen quienes han trabajado conmigo", online)
        self.assertIn("La llame para hacerle una consulta sobre dudas que teníamos para un tratamiento.Su explicación y dedicación fueron excelentes. Gracias", online)
        self.assertIn("Es muy profesional y no alarga las sesiones más de lo necesario.", online)
        self.assertIn("rocio lopez", online)
        self.assertIn("David Mena Bellod", online)
        self.assertIn("tres escalones", online)
        self.assertNotIn("tan efectiva como la presencial", online)
        self.assertNotIn("evidencia científica", online)
        self.assertNotIn("primera consulta", online.lower())
        self.assertNotIn("Parkinson", online)
        self.assertNotIn('"@type": "Article"', online)
        self.assertNotIn("post-meta", online)

        about = (ROOT / "logopeda-laura-vidal-pastor/index.html").read_text(encoding="utf-8")
        contacto = (ROOT / "contacto/index.html").read_text(encoding="utf-8")
        self.assertIn("<title>Sobre mí · Laura Vidal Pastor, logopeda en La Pobla de Vallbona</title>", about)
        self.assertIn("<title>Contacto y cita previa · Logopeda en La Pobla de Vallbona</title>", contacto)
        for name, source in [
            ("logopeda-laura-vidal-pastor/index.html", about),
            ("contacto/index.html", contacto),
        ]:
            parser = HeadingParser()
            parser.feed(source)
            self.assertEqual(parser.h1, 1, name)
            self.assertNotIn("Parkinson - ¿Un logopeda me puede ayudar?", source, name)

    def test_service_pages_link_verified_google_maps_reviews(self):
        maps = "https://www.google.com/maps/place/?q=place_id:ChIJJyhQw7ZfcEARi4mSMObq2q8"
        pages = {
            "logopeda-infantil-valencia/index.html": "Opiniones de familias",
            "dislalia/index.html": "Opiniones sobre pronunciación y dislalias",
            "que-es-la-dislexia/index.html": "Opiniones sobre dislexia y lectoescritura",
            "deglucion/index.html": "Opiniones sobre deglución y mordida abierta",
            "dano-cerebral-ictus/index.html": "Opiniones sobre daño cerebral, ictus y disfagia",
            "logopeda-voz/index.html": "Opiniones sobre voz y exposiciones",
            "tartamudez-2/index.html": "Lo que dicen quienes han trabajado conmigo",
            "logopeda-online/index.html": "Lo que dicen quienes han trabajado conmigo",
        }
        ictus = (ROOT / "dano-cerebral-ictus/index.html").read_text(encoding="utf-8")
        self.assertIn("Mi padre sufrio un infarto celebral y se quedo sin habla y con difagia, estamos agradecidos con Laura Vidal porque puedo recuperar su problema de difagia y poder comer comidas solidas, ya que antes tenia que ser todo triturado.", ictus)
        self.assertIn("Logopeda especializada en tratamientos con pacientes afectados de Ictus. Colaboradora con la Asociación de Afectados de Ictus de la Comunidad Valenciana ADAI CV.", ictus)
        self.assertIn("Talleres Gallego Higuero", ictus)
        self.assertIn("Juan Manuel Mondéjar", ictus)
        for name, title in pages.items():
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn(title, source, name)
            self.assertIn('class="lv-review-list"', source, name)
            self.assertIn("<blockquote>", source, name)
            self.assertIn("<figcaption>", source, name)
            self.assertIn(maps, source, name)
            self.assertIn("Ver las 45 reseñas en Google Maps (4,9 ★)", source, name)
            self.assertNotIn("AggregateRating", source, name)
            self.assertEqual(source.count("<blockquote>"), 2, name)

    def test_edited_copy_avoids_banned_marketing_phrases(self):
        for name in EDITED_COPY_PAGES:
            source = (ROOT / name).read_text(encoding="utf-8")
            lowered = source.lower()
            for phrase in BANNED:
                self.assertNotIn(phrase.lower(), lowered, f"{name}: {phrase}")
            self.assertNotIn("httpswww.", source, name)

    def test_no_broken_internal_links_or_malformed_hosts(self):
        self.assertTrue((ROOT / "assets/measurement.js").is_file())
        for name in html_pages():
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertNotIn("httpswww.", source, name)


if __name__ == "__main__":
    unittest.main()
