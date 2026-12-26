---
name: ilustraciones-trazo-simple
description: Úsala al crear, regenerar, revisar o integrar ilustraciones y gráficas editoriales de las guías de logopedavalencia.com en estilo trazo simple puro (línea fina monoline, tinta #30302e sobre papel #fcfcf8).
---

# Ilustraciones de trazo simple puro

Norma editorial para las gráficas contextuales de las guías. Aplica a piezas nuevas y a cualquier regeneración. Las láminas ya publicadas en `assets/img/guias-graficas/` son inventario de integración (rutas, tamaño, marcado); el estilo de referencia para trabajo nuevo es esta skill.

## Cuándo usarla

- Generar o sustituir una gráfica de guía.
- Revisar una lámina antes de publicarla.
- Integrar el `<figure>` en un módulo.

No cubre aperturas `assets/editorial/` (1200×840), portadas `assets/guias/<slug>/`, ni la mascota `assets/mascot/`.

## Definición del estilo «Trazo simple»

Dibujo de **línea fina limpia y uniforme** (monoline / line-art editorial) en tinta `#30302e` sobre fondo papel `#fcfcf8`, o sobre fondo transparente integrado en `#fcfcf8`.

- Trazo continuo, mismo grosor, sin modelado.
- Sin sombreados, sin volumen, sin rellenos pictóricos, sin acuarelas, sin texturas ni degradados.
- Sin tramado, sin cross-hatching, sin hatching de volumen.
- El mostaza `#f2b705` (o `#d99b00` si hace falta un mostaza más oscuro) aparece con máxima contención: **un único** trazo, flecha o pequeño detalle plano focal que explica la metáfora.
- Figuras humanas, si las hay: silueta o perfil esquemático de línea, calmado y digno.

## Metáfora visual en 2 segundos

Una sola idea por gráfica. Muchísimo espacio en blanco alrededor. Composición minimalista editorial.

La persona lectora debe captar la analogía de un vistazo: un hueco, un atasco, un último peldaño, un flujo de aire. Si hace falta un párrafo para entender el dibujo, la pieza sobra.

Etiquetas, si las hay: pocas, cortas, en español. Tipografía de palo seco, tinta `#30302e`. El pie de página de la web (`logopedavalencia.com`) puede ir en la lámina; el `<figcaption>` del HTML lleva la frase corta.

## Prohibiciones estrictas

- Cero sombreados, acuarelas o ilustración pintada.
- Cero cajas pesadas, cero tarjetas dentro de tarjetas, cero esquinas redondeadas.
- Cero anatomía médica realista o turbadora (cortes clínicos, mucosas, sangre, interior de garganta fotorrealista).
- Cero clipart, cero 3D, cero iconos de stock.
- Cero inglés o anglicismos en etiquetas visibles.
- **Jamás repetir una ilustración** entre módulos ni entre guías: ni el mismo archivo, ni la misma metáfora calcada, ni un recorte de otra lámina.

## Inventario real del repositorio

Carpeta: `assets/img/guias-graficas/`.

| Archivo | Guía / módulo | Estado en HTML |
|---|---|---|
| `habla-m1-pausa.webp` | Habla 18–48 meses · M1 | Publicado en `guias/habla-18-48-meses/modulo-1/index.html` |
| `tartamudez-m1-cremallera.webp` | Tartamudez · M1 | Publicado en `guias/tartamudez/modulo-1/index.html` |
| `rotacismo-m1-tiempos.webp` | Rotacismo · M1 | Publicado en `guias/rotacismo-sonidos-dificiles/modulo-1/index.html` |
| `voz-m1-mecanismo.webp` | Voz · M1 | Publicado en `guias/voz-disfonia-fatiga-vocal/modulo-1/index.html` |
| `tdl-m2-una-orden.webp` | TDL · M2 | Archivo listo; el M2 sigue bloqueado |
| `tdl-m3-ganchos.webp` | TDL · M3 | Archivo listo; el M3 sigue bloqueado |
| `dislexia-m3-silabas.webp` | Dislexia · M3 | Archivo listo; el M3 sigue bloqueado |
| `deglucion-m4-paladar.webp` | Deglución · M4 | Archivo listo; el M4 sigue bloqueado |
| `afasia-m2-puentes.webp` | Afasia · M2 | Archivo listo; el M2 sigue bloqueado |
| `voz-m4-descanso.webp` | Voz · M4 | Archivo listo; el M4 sigue bloqueado |

Nombres: `{tema}-m{n}-{metafora}.webp` en minúsculas y con guiones (`tartamudez-m1-cremallera.webp`). Ruta pública: `/assets/img/guias-graficas/<archivo>.webp`.

Los Módulos 1 públicos que aún no llevan gráfica contextual son:

- `guias/lenguaje-infantil-comprension-tdl/modulo-1/index.html`
- `guias/deglucion-atipica-respiracion-oral/modulo-1/index.html`
- `guias/dislexia-lectoescritura/modulo-1/index.html`
- `guias/familiares-ictus-afasia-disfagia/modulo-1/index.html`

Esas cuatro portadas de M1 siguen usando ilustración de apertura (`lv-apertura` o `lv-editorial-art`), no `guia-grafica`.

## Especificaciones técnicas

- Lienzo: **1320×840**.
- Formato: **`.webp`** ligero, objetivo **~30–80 KB**.
- Fondo: `#fcfcf8` a sangre, sin marco interior.
- Color de trazo: `#30302e`.
- Acento: un solo gesto mostaza `#f2b705` / `#d99b00`.
- El CSS de presentación está en `assets/guias.css` (`.guia-grafica`, `.guia-grafica img`, `.guia-grafica figcaption`): fondo `#fcfcf8`, `border-radius: 0`, imagen a ancho completo.

Los tests de `tests/test_guias.py` (`GuiasGraficasV3Tests`) exigen archivo existente, dimensiones 1320×840 y peso entre 10 KB y 160 KB. El objetivo editorial de esta skill es más estrecho: 30–80 KB.

## Integración HTML

Marcado exacto de un Módulo 1 público (ejemplo real de tartamudez):

```html
<figure class="guia-grafica">
  <img src="/assets/img/guias-graficas/tartamudez-m1-cremallera.webp" alt="Analogía editorial de la tartamudez: una cremallera cuyos dientes ya están listos pero cuyo tirador en mostaza se atasca un instante; tirar más fuerte solo aprieta el atasco." width="1320" height="840" loading="eager" decoding="async">
  <figcaption>El bloqueo no es falta de palabras: es un atasco momentáneo que se afloja esperando sin prisa.</figcaption>
</figure>
```

Reglas de marcado:

- `class="guia-grafica"` en el `<figure>`.
- `src` absoluto desde la raíz: `/assets/img/guias-graficas/...`.
- `width="1320" height="840"`.
- `alt` descriptivo en español, que explique la metáfora.
- `<figcaption>` corto, una frase.
- `decoding="async"`.
- En **Módulos 1 públicos**: `loading="eager"`.
- En módulos interiores, cuando se publiquen: `loading="lazy"`.
- Sin `<svg>` dentro del `<figure>` de gráfica raster.

Otros Módulos 1 ya publicados:

- Habla: `/assets/img/guias-graficas/habla-m1-pausa.webp` en `guias/habla-18-48-meses/modulo-1/index.html`.
- Rotacismo: `/assets/img/guias-graficas/rotacismo-m1-tiempos.webp` en `guias/rotacismo-sonidos-dificiles/modulo-1/index.html`.
- Voz: `/assets/img/guias-graficas/voz-m1-mecanismo.webp` en `guias/voz-disfonia-fatiga-vocal/modulo-1/index.html`.

Al añadir o cambiar una pieza, actualiza `EXPECTED_WEBPS` y, si entra en un M1, `m1_expected` dentro de `GuiasGraficasV3Tests`.

## Plantilla de prompt

Sustituye `{METAFORA}` y `{ETIQUETAS_ES}`:

```text
Pure minimalist monoline ink drawing, editorial line-art, clean uniform thin line,
no shading, no fills, no watercolor, no cross-hatching, no texture, no gradient,
no 3D, no clipart, no rounded cards, no nested boxes.
Flat cream paper background #fcfcf8, charcoal ink #30302e,
single flat mustard #f2b705 accent used only once as a focal stroke, arrow, or small detail.
Lots of negative space, one clear visual metaphor readable in two seconds:
{METAFORA}.
If any labels appear, they are short Spanish words only: {ETIQUETAS_ES}.
Calm, dignified, non-medical, non-disturbing. Landscape 1320x840.
```

Negativos útiles: `shading, hatching, watercolor, pencil texture, drop shadow, photorealism, anatomy atlas, cute clipart, isometric 3D, English labels`.

## Checklist de QA

Revisión visual en hoja de contacto (todas las `.webp` de `assets/img/guias-graficas/` a la vez):

1. Trazo monoline uniforme, tinta `#30302e`, papel `#fcfcf8`.
2. Cero sombreado, volumen, acuarela, tramado, textura o degradado.
3. Un solo acento mostaza, plano y focal.
4. Una sola idea, legible en 2 segundos, con aire alrededor.
5. Sin cajas pesadas, tarjetas anidadas ni esquinas redondeadas.
6. Sin anatomía realista, clipart, 3D ni inglés en etiquetas.
7. Metáfora distinta de cualquier otra lámina del lote y del inventario.
8. 1320×840, WebP, peso ~30–80 KB.
9. HTML: `figure.guia-grafica`, `alt` en español, `figcaption` corto, `loading="eager"` si es M1 público.

Test de unicidad (debe salir en verde, sin duplicados):

```bash
python3 - <<'PY'
from collections import Counter
from hashlib import sha256
from pathlib import Path
import re

root = Path(".")
folder = root / "assets/img/guias-graficas"
hashes = {}
for path in sorted(folder.glob("*.webp")):
    digest = sha256(path.read_bytes()).hexdigest()
    hashes.setdefault(digest, []).append(path.name)
dup_files = {h: names for h, names in hashes.items() if len(names) > 1}

srcs = []
for html in root.glob("guias/**/*.html"):
    srcs += re.findall(r"/assets/img/guias-graficas/[^\"']+", html.read_text(encoding="utf-8"))
reused = {src: n for src, n in Counter(srcs).items() if n > 1}

print("archivos duplicados:", dup_files or "ninguno")
print("src repetidos en HTML:", reused or "ninguno")
raise SystemExit(1 if dup_files or reused else 0)
PY
python3 -m unittest discover -s tests
```

La pieza solo se da por buena si la hoja de contacto cumple el estilo, el test de unicidad termina en verde y `python3 -m unittest discover -s tests` pasa.
