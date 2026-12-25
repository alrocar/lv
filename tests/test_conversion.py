from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
TRUST_PAGES = [
    "index.html",
    "contacto/index.html",
    "logopeda-online/index.html",
    "logopeda-infantil-valencia/index.html",
    "logopeda-laura-vidal-pastor/index.html",
]
FORM_PAGES = [
    "index.html",
    "contacto/index.html",
    "logopeda-online/index.html",
]
PHOTO_PAGES = [
    "index.html",
    "contacto/index.html",
]
UPDATED_FOOTERS = TRUST_PAGES + ["politica-de-privacidad/index.html"]
PHOTOS = [
    ROOT / "wp-content/uploads/consulta/consulta-la-pobla-ventanales.webp",
    ROOT / "wp-content/uploads/consulta/consulta-la-pobla-ventanales.jpg",
    ROOT / "wp-content/uploads/consulta/consulta-la-pobla-sala.webp",
    ROOT / "wp-content/uploads/consulta/consulta-la-pobla-sala.jpg",
]


class ConversionTests(unittest.TestCase):
    def test_clinic_photos_are_optimized_and_embedded(self):
        for path in PHOTOS:
            self.assertTrue(path.is_file(), path.name)
            self.assertLess(path.stat().st_size, 150 * 1024, path.name)
        for name in PHOTO_PAGES:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn("Así es la consulta en La Pobla de Vallbona", source, name)
            self.assertIn('srcset="/wp-content/uploads/consulta/consulta-la-pobla-ventanales.webp"', source, name)
            self.assertIn('src="/wp-content/uploads/consulta/consulta-la-pobla-ventanales.jpg"', source, name)
            self.assertIn('srcset="/wp-content/uploads/consulta/consulta-la-pobla-sala.webp"', source, name)
            self.assertIn('src="/wp-content/uploads/consulta/consulta-la-pobla-sala.jpg"', source, name)
            self.assertIn('loading="lazy"', source, name)
            self.assertIn('width="1200"', source, name)
            self.assertIn('height="901"', source, name)
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('src="/assets/laura-retrato.webp"', home)
        self.assertNotIn('src="/wp-content/uploads/2014/08/laura-circle.png"', home)
        identity = (ROOT / "assets/identity.css").read_text(encoding="utf-8")
        self.assertIn(".option-identity .portrait {\n  align-self: center;\n  padding: 0;\n  max-width: 340px;\n  background: #30302e;\n  overflow: hidden;", identity)
        self.assertIn("object-fit: cover;", identity)
        self.assertTrue((ROOT / "assets/laura-retrato.webp").is_file())

    def test_homepage_keeps_local_h1_and_elevates_online(self):
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("Logopeda en La Pobla de Vallbona.", home)
        self.assertNotIn("Soy logopeda en La Pobla de Vallbona.", home)
        self.assertNotIn("Soy logopeda en La Pobla de Vallbona (Valencia).", home)
        self.assertIn("Soy logopeda. Atiendo en consulta a familias de La Pobla de Vallbona, L’Eliana y San Antonio de Benagéber, y también por videollamada.", home)
        self.assertNotIn("Soy Laura Vidal Pastor. Atiendo en consulta", home)
        self.assertIn("Colegiada 46599 (COLCV)", home)
        self.assertIn("Consulta y videollamada", home)
        self.assertIn('class="brand" href="/" aria-label="Laura Vidal Pastor, inicio">Laura Vidal Pastor', home)
        self.assertNotIn('portrait-caption">Laura Vidal Pastor', home)
        self.assertIn('class="lv-hero-card"', home)
        self.assertIn("Guías prácticas", home)
        self.assertIn('href="#home-selector-title"', home)
        self.assertIn("<details", home)
        self.assertIn("Pueblos y urbanizaciones desde donde vienen a consulta", home)
        self.assertIn("Cómo funciona la primera llamada y las sesiones", home)
        self.assertIn("Más sobre mi experiencia clínica", home)
        self.assertNotIn("lv-modality-choice", home)
        self.assertNotIn("Logopedia online desde cualquier lugar", home)
        self.assertIn("Presencial en La Pobla de Vallbona", home)
        self.assertIn('href="/logopeda-online/"', home)
        for place in [
            "La Pobla de Vallbona",
            "L’Eliana",
            "San Antonio de Benagéber",
            "Riba-roja de Túria",
            "Bétera",
            "Paterna",
            "Camp de Túria",
            "Valencia",
        ]:
            self.assertIn(place, home)
        self.assertIn("junto a L’Eliana y San Antonio de Benagéber", home)
        self.assertNotIn("cerca de La Eliana", home)
        self.assertNotIn("cerca de L’Eliana", home)
        self.assertIn("Carrer de les Penyes", home)
        self.assertNotIn("1B", home)
        self.assertIn("tres escalones", home)

    def test_trust_strip_cv_and_intake_copy(self):
        for name in TRUST_PAGES:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn("4,9 ★ en Google (45 reseñas)", source, name)
            self.assertIn("https://www.google.com/maps/place/?q=place_id:ChIJJyhQw7ZfcEARi4mSMObq2q8", source, name)
            self.assertIn("Núm. Colegiada: 46599", source, name)
            self.assertIn("Más de 14 años de experiencia (desde 2011)", source, name)
            self.assertIn("lv-sticky-cta", source, name)
            self.assertIn(">WhatsApp</a>", source, name)
            self.assertIn(">Llamar</a>", source, name)
            self.assertIn(">Te llamo</a>", source, name)
        about = (ROOT / "logopeda-laura-vidal-pastor/index.html").read_text(encoding="utf-8")
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        for needle in [
            "desde 2011",
            "Hospital Nisa Valencia al Mar",
            "Adai-CV",
            "2012",
            "2019",
            "Mas Camarena",
            "Hola, ¿hablamos?",
            "Getradio.tv",
        ]:
            self.assertIn(needle, about)
            self.assertIn(needle, home)
        for name in ["index.html", "contacto/index.html", "logopeda-online/index.html"]:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn("Cómo empezamos (información sin compromiso)", source, name)
            self.assertIn("nunca empujarte a pedir una cita", source, name)
            self.assertIn("45–50 minutos", source, name)
            self.assertIn("10:00 a 13:00", source, name)
            self.assertIn("16:00 a 20:00", source, name)
            self.assertIn("precio por sesión", source, name)
            self.assertNotIn("primera visita gratuita", source.lower(), name)
            self.assertNotRegex(source, r"\d+\s*€")

    def test_native_contact_form_and_turnstile_handler(self):
        script = (ROOT / "assets/contact-form.js").read_text(encoding="utf-8")
        self.assertIn("0x4AAAAAAG_4ZsFrHIpCVj63", script)
        self.assertIn("/api/contacto", script)
        self.assertIn("https://logopedavalencia.com/api/contacto", script)
        self.assertIn(".workers.dev", script)
        self.assertIn("submit_contact_form", script)
        self.assertIn("turnstile.reset", script)
        self.assertIn("¡Gracias! He recibido tu mensaje y te llamaré lo antes posible para hablar sin compromiso.", script)
        for name in FORM_PAGES:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('id="contacto-form"', source, name)
            self.assertIn('name="nombre"', source, name)
            self.assertIn('name="telefono"', source, name)
            self.assertIn('type="tel"', source, name)
            self.assertIn('name="email"', source, name)
            self.assertIn("Presencial en La Pobla de Vallbona", source, name)
            self.assertIn('value="Online"', source, name)
            self.assertIn('value="Indiferente"', source, name)
            self.assertIn('name="website"', source, name)
            self.assertIn('tabindex="-1"', source, name)
            self.assertIn('name="consentimiento"', source, name)
            self.assertIn('value="si"', source, name)
            self.assertIn("/politica-de-privacidad/", source, name)
            self.assertIn("Por privacidad, no incluyas informes ni datos médicos sensibles en este formulario; los veremos juntos por teléfono.", source, name)
            self.assertIn("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit", source, name)
            self.assertIn("/assets/contact-form.js", source, name)
        contacto = (ROOT / "contacto/index.html").read_text(encoding="utf-8")
        self.assertNotIn("Divi v.3.0.9", contacto)
        self.assertIn("lv-interior", contacto)
        self.assertIn("/assets/interiors.css", contacto)
        self.assertIn("data-lv-contact-triage", contacto)
        self.assertIn("¿Para quién buscas ayuda?", contacto)
        self.assertIn("Prefiero escribir mi mensaje", contacto)
        self.assertIn("Tartamudez o bloqueos al hablar", contacto)
        self.assertIn("Pronunciación o dicción", contacto)
        self.assertIn("¿Cómo prefieres la consulta?", contacto)
        self.assertIn('name="motivo"', contacto)
        self.assertIn("cuéntamelo con tus palabras", contacto)
        self.assertIn("/assets/ayuda-selector.js", contacto)
        self.assertIn('href="/assets/conversion.css?v=20261224-portada"', contacto)
        self.assertIn('src="/assets/ayuda-selector.js?v=20261225-metricas"', contacto)
        self.assertIn("data-lv-triage-progress", contacto)
        self.assertIn("data-lv-triage-chips", contacto)
        self.assertIn("Empezar de nuevo", contacto)
        self.assertNotIn("← Cambiar", contacto)
        self.assertNotIn(">Cambiar</button>", contacto)
        self.assertIn('name="website"', contacto)
        triage = (ROOT / "assets/ayuda-selector.js").read_text(encoding="utf-8")
        self.assertIn("data-lv-triage-prefix", triage)
        self.assertIn("Indiferente", triage)
        self.assertIn("lv-contact-reset", triage)
        self.assertIn("data-lv-edit-step", triage)
        self.assertIn("editStep", triage)
        self.assertIn("syncModality('Indiferente')", triage)
        self.assertIn("applyQueryPrefill", triage)
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('data-guia-selector-variant="home"', home)
        self.assertIn("¿Para quién buscas ayuda?", home)
        self.assertIn("data-lv-contact-triage", home)
        self.assertIn("Prefiero escribir mi mensaje", home)
        self.assertIn("¿Cómo prefieres la consulta?", home)
        self.assertIn("cuéntamelo con tus palabras", home)
        self.assertIn("/assets/ayuda-selector.js?v=20261225-metricas", home)
        self.assertIn("/assets/ayuda-selector.css?v=20261224-portada", home)
        self.assertEqual(home.count("/assets/mascot/"), 1)
        self.assertNotIn("SELECTOR_RESULTS", (ROOT / "assets/guias.js").read_text(encoding="utf-8"))
        self.assertIn("combineMotivo", script)
        self.assertIn("data-lv-triage-prefix", script)

    def test_privacy_policy_and_footer_links(self):
        page = (ROOT / "politica-de-privacidad/index.html").read_text(encoding="utf-8")
        for needle in [
            "Laura Vidal Pastor",
            "46599",
            "La Pobla de Vallbona (Valencia)",
            "670 713 243",
            "/contacto/",
            "artículo 6.1.a RGPD",
            "artículo 6.1.b RGPD",
            "proveedores técnicos de alojamiento y mensajería",
            "https://www.aepd.es",
            "portabilidad",
        ]:
            self.assertIn(needle, page)
        self.assertIn("Colegio Oficial de Logopedas de la Comunitat Valenciana (COLCV)", page)
        for banned in ["CIF", "NIF", "46001", "1B", "Cloudflare", "Turnstile", "Google", "gmail.com"]:
            self.assertNotIn(banned, page)
        aviso = (ROOT / "aviso-legal/index.html").read_text(encoding="utf-8")
        self.assertIn("Laura Vidal Pastor, Logopeda", aviso)
        self.assertIn("Núm. Colegiada: 46599", aviso)
        self.assertIn("Colegio Oficial de Logopedas de la Comunitat Valenciana (COLCV)", aviso)
        self.assertIn("La Pobla de Vallbona, Valencia", aviso)
        self.assertIn("670 713 243", aviso)
        self.assertIn("/contacto/", aviso)
        self.assertNotIn("CIF", aviso)
        self.assertNotIn("NIF", aviso)
        self.assertNotIn("46001", aviso)
        self.assertNotIn("15/1999", aviso)
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertIn("https://logopedavalencia.com/politica-de-privacidad/", sitemap)
        for name in UPDATED_FOOTERS:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('href="/politica-de-privacidad/"', source, name)

    def test_colcv_is_named_beside_registration_number(self):
        college = "Colegio Oficial de Logopedas de la Comunitat Valenciana (COLCV)"
        home = (ROOT / "index.html").read_text(encoding="utf-8")
        about = (ROOT / "logopeda-laura-vidal-pastor/index.html").read_text(encoding="utf-8")
        aviso = (ROOT / "aviso-legal/index.html").read_text(encoding="utf-8")
        hero = home.split('<section class="hero wrap"', 1)[1].split("</section>", 1)[0]
        self.assertEqual(hero.count("Laura Vidal Pastor"), 1)
        self.assertIn("Colegiada 46599 (COLCV)", hero)
        self.assertIn("Consulta y videollamada", hero)
        self.assertNotIn('portrait-caption">Laura Vidal Pastor', home)
        self.assertIn(college, home)
        self.assertIn("Núm. Colegiada: 46599", home)
        self.assertIn(college, about)
        self.assertIn("Núm. Colegiada: 46599", about)
        self.assertIn(college, aviso)
        self.assertIn("Núm. Colegiada: 46599", aviso)
        footer = home.split("<footer", 1)[1]
        self.assertIn(college, footer)
        self.assertIn("Núm. Colegiada: 46599", footer)

    def test_stray_parkinson_json_ld_is_gone_from_unrelated_pages(self):
        for name in [
            "logopeda-afasia/index.html",
            "estimulacion-lenguaje-bebe/index.html",
            "disfemia-que-es/index.html",
        ]:
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertNotIn("Parkinson - ¿Un logopeda me puede ayudar?", source, name)
            self.assertNotIn("parkinson-un-logopeda-puede-ayudar", source, name)


if __name__ == "__main__":
    unittest.main()
