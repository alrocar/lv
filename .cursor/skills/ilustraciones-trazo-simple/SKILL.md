---
name: ilustraciones-trazo-simple
description: Úsala al crear, regenerar, revisar o integrar ilustraciones, diagramas técnico-editoriales, gráficas de módulos y láminas A4/3:4 de logopedavalencia.com en estilo trazo simple puro (línea fina monoline, tinta #30302e sobre papel #fcfcf8).
---

# Ilustraciones de trazo simple puro

Norma editorial para las gráficas contextuales de las guías, las fichas imprimibles A4 de 1 página y futuros carruseles editoriales 3:4. Aplica a todas las piezas nuevas y a cualquier regeneración. Las láminas ya publicadas en `assets/img/guias-graficas/` son inventario de integración (rutas, tamaño, marcado); el estilo de referencia para trabajo nuevo es esta skill.

## Cuándo usarla

- Generar o sustituir una gráfica de guía (Módulo 1 público o módulos interiores).
- Elegir el arquetipo de diagrama adecuado para explicar un concepto clínico o práctico.
- Maquetar una ficha A4 de 1 página o una lámina 3:4 de papel abierto.
- Revisar una lámina en hoja de contacto antes de publicarla.
- Integrar el `<figure>` en un módulo.

No cubre aperturas `assets/editorial/` (1200×840), portadas `assets/guias/<slug>/`, ni la mascota `assets/mascot/`.

## Definición del estilo «Trazo simple»

Dibujo o diagrama técnico-editorial de **línea fina limpia y uniforme** (monoline / line-art editorial) en tinta `#30302e` sobre fondo papel `#fcfcf8`, o sobre fondo transparente integrado en `#fcfcf8`.

- Trazo continuo, grosor controlado y limpio, sin modelado.
- Sin sombreados, sin volumen, sin rellenos pictóricos, sin acuarelas, sin texturas ni degradados.
- Sin tramado, sin cross-hatching, sin hatching de volumen.
- Paleta cerrada:
  - Papel: `#fcfcf8` (a sangre, sin marco interior).
  - Tinta principal: `#30302e`.
  - Tinta secundaria / pies: `#4f4f4a` / `#565650`.
  - Filetes finos de separación y ejes auxiliares: `#c8c8bf` (o `#d8d8cf`), siempre `1px` (`0.25mm` en A4).
  - Acento único mostaza: `#f2b705` (o `#d99b00` / `#8f6200` para texto/etiqueta legible) y **lavado plano suave `#fdf8e6`** exclusivamente en la zona clave del diagrama (zona óptima, núcleo interno, punto de salida o umbral).
- Figuras humanas, si las hay: silueta o perfil esquemático de línea fina, calmado y digno.

## Metáfora visual en 2 segundos

Una sola idea por gráfica. Muchísimo espacio en blanco alrededor. Composición minimalista editorial.

La persona lectora debe captar el mecanismo o la analogía de un vistazo: una zona segura, un punto de corte del bucle, un contraste entre dos gestos, una progresión en 3 pasos. Si hace falta un párrafo para entender el dibujo, la pieza sobra.

Etiquetas: pocas, cortas, en español sin faltas ni solapes. Tipografía de palo seco (`Work Sans` para titulares y etiquetas clave; `Arial` o `Work Sans` regular para subtítulos breves), tinta `#30302e`. El pie de la lámina lleva una frase breve de cierre y `logopedavalencia.com`; el `<figcaption>` del HTML lleva la frase corta complementaria.

## Prohibiciones estrictas

- Cero sombreados, acuarelas, degradados o ilustración pintada.
- Cero cajas pesadas, cero tarjetas dentro de tarjetas, cero esquinas redondeadas (`border-radius: 0`).
- Cero anatomía médica realista o turbadora (cortes clínicos detallados, mucosas, sangre, interior de garganta fotorrealista).
- Cero clipart, cero 3D, cero iconos de stock.
- Cero inglés o anglicismos en etiquetas visibles.
- **Jamás repetir una ilustración** entre módulos ni entre guías: ni el mismo archivo, ni la misma metáfora calcada, ni un recorte de otra lámina.

---

## Catálogo de 7 arquetipos de diagrama técnico-editorial

Además de la metáfora ilustrativa pura, las guías utilizan **7 arquetipos de diagrama técnico-editorial** de papel abierto. Elige siempre el arquetipo que mejor haga visible la lógica clínica del módulo sin repetir el mismo arquetipo en módulos vecinos.

### 1. Curva con zona óptima o umbral
- **Cuándo usarla en logopedia:** carga vocal diaria, umbral de fatiga, curva de adaptación a un nuevo patrón, equilibrio entre esfuerzo y comodidad, ventana de atención infantil.
- **Estructura visual:** ejes finos en `#30302e` / `#c8c8bf` sin cuadrícula pesada; una única curva continua en `#30302e`; banda vertical o meseta destacada únicamente con lavado plano `#fdf8e6` y tramo clave en `#f2b705`; 3–4 tramos rotulados debajo del eje horizontal.
- **Ejemplo clínico:** `disfonia-infantil-m2-zona.webp` (carga vocal diaria: zona segura en `#fdf8e6`/`#f2b705` frente a zona de fatiga por ruido sostenido).

### 2. Comparativa dual antes/después
- **Cuándo usarla en logopedia:** contraponer la trampa habitual (empujar, interrogar, hablar por encima del ruido, apretar el cierre) frente al gesto funcional que libera el sistema.
- **Estructura visual:** dos paneles abiertos lado a lado separados por un único filete vertical fino (`1px` en `#c8c8bf`, continuo o discontinuo); izquierda en tinta `#30302e` (trampa habitual); derecha con el gesto funcional en `#f2b705` y llamadas rectas con punto terminal.
- **Ejemplo clínico:** `habla-m2-turnos.webp` (monólogo con preguntas encadenadas vs. diálogo con espera de 5 segundos y expansión suave).

### 3. Línea de tiempo con umbral e hitos
- **Cuándo usarla en logopedia:** fases del reentrenamiento motor de un sonido, progresión de generalización al habla espontánea, ventanas evolutivas, adaptación a un hábito respiratorio.
- **Estructura visual:** eje horizontal principal en `#30302e` con 3–4 hitos claros espaciados con aire; texto descriptivo breve debajo de cada tramo; un único umbral o punto de salto marcado con línea vertical fina, lavado `#fdf8e6` y nodo en `#f2b705`.
- **Ejemplo clínico:** `pronunciacion-adultos-m2-umbral.webp` (4 fases del sonido: conciencia → aislado → sílaba → habla espontánea).

### 4. Esquema anatómico/clínico con llamadas limpias
- **Cuándo usarlo en logopedia:** punto de apoyo lingual en el paladar, paso de aire nasal vs. oral, posición relajada de labios/mandíbula o apoyo diafragmático, siempre en dibujo esquemático amable (nunca atlas médico realista).
- **Estructura visual:** perfil o corte esquemático en trazo fino `#30302e`; un único punto anatómico activo marcado en `#f2b705` (con lavado `#fdf8e6` opcional muy contenido); etiquetas en el margen conectadas con líneas rectas finas y punto circular en el destino.
- **Ejemplo clínico:** `deglucion-adultos-m1.webp` (punto de reposo lingual en el paladar frente al empuje dental).

### 5. Círculos concéntricos o capas
- **Cuándo usarlos en logopedia:** hábitos que se sostienen de dentro hacia fuera (postura de reposo → respiración nasal → deglución funcional), niveles de andamiaje en casa o capas del lenguaje (comprensión → expresión → conversación).
- **Estructura visual:** 3 círculos concéntricos centrados con aire alrededor; núcleo interno destacado con lavado plano `#fdf8e6` y borde `#f2b705`; capas externas en trazo fino `#30302e`; llamadas radiales rectas hacia etiquetas limpias a izquierda y derecha.
- **Ejemplo clínico:** `deglucion-adultos-m2-capas.webp` (núcleo: reposo lingual → capa media: respiración nasal → capa externa: deglución funcional).

### 6. Ciclo circular / bucle
- **Cuándo usarlo en logopedia:** mostrar cómo se retroalimenta un círculo vicioso (evitación → miedo → tensión → bloqueo; carraspeo → sequedad → más carraspeo) y señalar con claridad el único punto donde se rompe.
- **Estructura visual:** 3–4 nodos dispuestos en círculo conectados por arcos con flechas finas en `#30302e`; sin cajas pesadas alrededor de los textos; una salida o flecha de corte abierta hacia fuera en `#f2b705` (con punto focal en `#fdf8e6`/`#f2b705`) que indica dónde se interrumpe el bucle.
- **Ejemplo clínico:** `tartamudez-adultos-m2-ciclo.webp` (evitación → miedo → más tensión → más bloqueo, con corte limpio en mostaza).

### 7. Diagrama de vectores / flujograma minimalista
- **Cuándo usarlo en logopedia:** progresión en 3 pasos encadenados sin forzar, vectores de fuerza o flujo de aire, secuencia de apoyos prácticos donde cada paso prepara el siguiente.
- **Estructura visual:** 3 pasos o estaciones en progresión horizontal o ascendente unidos por flechas finas; filetes delgados (`1px`) cuando haga falta delimitar un tramo, nunca tarjetas ni cajas con sombra; el paso decisivo o vector objetivo destacado en `#f2b705` y lavado `#fdf8e6`.
- **Ejemplo clínico:** `rotacismo-m2-escalera.webp` (progresión en 3 pasos de apoyo sin forzar: punta relajada → toque suave /ɾ/ → vibración /r/).

---

## Maquetación de lámina abierta (fichas A4 de 1 página y carruseles 3:4)

Cuando el formato sea una **ficha imprimible A4 vertical** (`assets/descargas/guias/<slug>-resumen-a4.pdf`, 210×297 mm) o una **lámina vertical 3:4** para carrusel editorial:

1. **Papel abierto sin cajas:** fondo plano `#fcfcf8` a sangre, `border-radius: 0`, **cero tarjetas anidadas**, **cero cajas pesadas**. Toda la estructura se apoya en márgenes amplios (`17 mm` laterales en A4) y **filetes finos de `1px` (`0.25mm`) en `#c8c8bf`**.
2. **Cabecera superior minimalista:** micro-línea en mayúsculas (`Work Sans` 600, tracking `0.12em`) con el tema a la izquierda y la referencia editorial a la derecha, cerrada por un filete fino inferior en `#c8c8bf`.
3. **Título editorial:** `Work Sans` 700 en `#30302e`, interlineado compacto (`1.1`), máximo 2 líneas, opcionalmente con un subtítulo breve de 1 línea en `#4f4f4a`.
4. **Diagrama protagonista en el centro:** uno de los 7 arquetipos anteriores, ocupando la banda central con aire generoso arriba y abajo, sin caja contenedora ni borde alrededor. Un pie de diagrama de 1 línea en cursiva o regular suave resume la idea visual.
5. **Bloque inferior en 2 columnas limpias** (separadas por espacio abierto o un filete fino vertical, nunca en cajas):
   - **Columna izquierda (Por qué ocurre):** número editorial grande (`Work Sans` 700 en `#8f6200` o `#30302e`) + 2 párrafos cortos y claros que explican el mecanismo clínico en lenguaje llano.
   - **Columna derecha (El protocolo · 3 pasos):** encabezado discreto en mayúsculas (`EL PROTOCOLO` o `QUÉ HACER HOY`) seguido de **3 pasos numerados (`1`, `2`, `3`)** con título en negrita y una frase accionable cada uno.
6. **Pie editorial:** filete fino superior `#c8c8bf`, `logopedavalencia.com` a la izquierda y nota breve de uso personal/clínico a la derecha.

---

## Inventario real del repositorio

Carpeta: `assets/img/guias-graficas/`.

| Archivo | Guía / módulo | Arquetipo | Estado |
|---|---|---|---|
| `habla-m1-pausa.webp` | Habla 18–48 meses · M1 | Metáfora editorial | Publicado en M1 |
| `tartamudez-m1-cremallera.webp` | Tartamudez infantil · M1 | Metáfora editorial | Publicado en M1 |
| `rotacismo-m1-tiempos.webp` | Rotacismo infantil · M1 | Metáfora editorial | Publicado en M1 |
| `voz-m1-mecanismo.webp` | Voz adultos · M1 | Metáfora editorial | Publicado en M1 |
| `dislexia-m1-dos-rutas.webp` | Dislexia · M1 | Comparativa dual | Publicado en M1 |
| `tdl-m1-iceberg.webp` | TDL · M1 | Esquema / capas | Publicado en M1 |
| `deglucion-m1-nariz.webp` | Deglución infantil · M1 | Esquema clínico | Publicado en M1 |
| `afasia-m1-archivo.webp` | Afasia · M1 | Metáfora editorial | Publicado en M1 |
| `tartamudez-adultos-m1.webp` | Tartamudez adultos · M1 | Comparativa dual | Publicado en M1 |
| `pronunciacion-adultos-m1.webp` | Pronunciación adultos · M1 | Comparativa dual | Publicado en M1 |
| `deglucion-adultos-m1.webp` | Deglución adultos · M1 | Esquema clínico | Publicado en M1 |
| `disfonia-infantil-m1.webp` | Disfonía infantil · M1 | Comparativa dual | Publicado en M1 |
| `tdl-m2-una-orden.webp` | TDL · M2 | Comparativa dual | En D1 (M2) |
| `tdl-m3-ganchos.webp` | TDL · M3 | Esquema radial | En D1 (M3) |
| `dislexia-m3-silabas.webp` | Dislexia · M3 | Comparativa dual | En D1 (M3) |
| `deglucion-m4-paladar.webp` | Deglución infantil · M4 | Esquema clínico | En D1 (M4) |
| `afasia-m2-puentes.webp` | Afasia · M2 | Metáfora editorial | En D1 (M2) |
| `voz-m4-descanso.webp` | Voz adultos · M4 | Comparativa dual | En D1 (M4) |
| `tartamudez-adultos-m2-ciclo.webp` | Tartamudez adultos · M2 | 6 · Ciclo circular | Lista para D1 (M2) |
| `pronunciacion-adultos-m2-umbral.webp` | Pronunciación adultos · M2 | 3 · Línea de tiempo con umbral | Lista para D1 (M2) |
| `deglucion-adultos-m2-capas.webp` | Deglución adultos · M2 | 5 · Círculos concéntricos | Lista para D1 (M2) |
| `disfonia-infantil-m2-zona.webp` | Disfonía infantil · M2 | 1 · Curva con zona óptima | Lista para D1 (M2) |
| `habla-m2-turnos.webp` | Habla 18–48 meses · M2 | 2 · Comparativa dual | Lista para D1 (M2) |
| `rotacismo-m2-escalera.webp` | Rotacismo infantil · M2 | 7 · Flujograma / vectores | Lista para D1 (M2) |

Nombres: `{tema}-m{n}-{metafora}.webp` en minúsculas y con guiones (`tartamudez-adultos-m2-ciclo.webp`). Ruta pública: `/assets/img/guias-graficas/<archivo>.webp`.

## Especificaciones técnicas

- Lienzo de gráfica de módulo: **1320×840**.
- Formato: **`.webp`** ligero, objetivo **~30–80 KB**.
- Fondo: `#fcfcf8` a sangre, sin marco interior.
- Color de trazo: `#30302e`.
- Filetes auxiliares: `#c8c8bf` (1px).
- Acento: mostaza `#f2b705` / `#d99b00` y lavado plano suave `#fdf8e6` solo en la zona clave.
- El CSS de presentación está en `assets/guias.css` (`.guia-grafica`, `.guia-grafica img`, `.guia-grafica figcaption`): fondo `#fcfcf8`, `border-radius: 0`, imagen a ancho completo.

Los tests de `tests/test_guias.py` (`GuiasGraficasV3Tests` y `GuiasModulo1GraficaPropiaTests`) exigen archivo existente, dimensiones 1320×840 y peso entre 10 KB y 160 KB. El objetivo editorial de esta skill es más estrecho: 30–80 KB.

## Integración HTML

Marcado exacto de una gráfica de módulo (ejemplo real de Módulo 1 público):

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
- `alt` descriptivo en español, que explique el diagrama o la metáfora.
- `<figcaption>` corto, una frase.
- `decoding="async"`.
- En **Módulos 1 públicos**: `loading="eager"`.
- En **módulos interiores (D1)**: `loading="lazy"`, manteniendo un máximo de **3 `<mark>`** por módulo.
- Sin `<svg>` dentro del `<figure>` de gráfica raster.

Al añadir o cambiar una pieza, actualiza `EXPECTED_WEBPS` y, si entra en un M1, `M1_GRAFICAS` dentro de `tests/test_guias.py`.

---

## Especificaciones y plantillas por arquetipo

Para gráficas con etiquetas en español se recomienda composición vectorial **HTML + SVG con `Work Sans` → render Chromium headless `1320×840` → WebP (calidad 86–90)**, que garantiza tipografía exacta sin faltas ni solapes y trazos monoline puros.

### Plantilla base (prompt de generación o especificación de diagrama)

```text
Technical-editorial monoline diagram on flat cream paper #fcfcf8, charcoal ink #30302e,
thin 1px hairline rules #c8c8bf, single flat mustard #f2b705 accent and optional soft
flat wash #fdf8e6 ONLY on the key focal zone.
No shading, no gradients, no watercolor, no cross-hatching, no 3D, no clipart,
no rounded cards, no nested boxes. Wide negative space, readable in 2 seconds.
Spanish labels only, crisp Work Sans typography, zero typos, zero overlapping text.
Archetype: {ARQUETIPO}.
Concept: {CONCEPTO_CLINICO}.
Labels (ES): {ETIQUETAS_ES}.
Landscape 1320x840.
```

### Ejemplos concretos por arquetipo

1. **Curva con zona óptima:** ejes finos `#30302e` (`Y`: intensidad/esfuerzo, `X`: tiempo o carga); curva continua; franja central en lavado `#fdf8e6` con tramo superior en `#f2b705` rotulado «Zona segura»; extremos en `#30302e` («Susurro forzado» / «Zona de fatiga»).
2. **Comparativa dual antes/después:** filete vertical central `1px` `#c8c8bf`; izquierda en `#30302e` (patrón que frena, p. ej. ráfaga de preguntas sin pausa); derecha con gesto clave en `#f2b705` (p. ej. pausa de 5 segundos marcada en `#fdf8e6` + expansión suave).
3. **Línea de tiempo con umbral:** eje horizontal `#30302e` dividido en 4 tramos con ticks finos; etiquetas debajo de cada tramo; línea vertical de umbral con halo `#fdf8e6` y nodo `#f2b705` señalando el salto de práctica aislada a automatización.
4. **Esquema anatómico/clínico con llamadas:** perfil esquemático en trazo `2px` `#30302e` sin realismo; único punto activo en círculo `#f2b705` con flecha fina; 2–3 llamadas con línea recta `1.3px` y punto terminal hacia etiquetas cortas en el margen.
5. **Círculos concéntricos o capas:** 3 círculos centrados; núcleo interior con relleno plano `#fdf8e6` y trazo `#f2b705`; capas media y exterior con trazo fino `#30302e` sin relleno; llamadas radiales limpias con punto en cada anillo hacia el texto lateral.
6. **Ciclo circular / bucle:** 4 nodos en círculo unidos por arcos con punta de flecha fina `#30302e`; sin cajas pesadas; desde el nodo crítico sale una flecha tangente abierta en `#f2b705` con marca de corte («Aquí se rompe el bucle»).
7. **Flujograma / vectores minimalistas:** 3 estaciones progresivas de izquierda a derecha (o en escalera suave) conectadas por flechas finas; filetes delgados `#c8c8bf` en base; la transición o vector clave en `#f2b705` con lavado `#fdf8e6` en el punto de apoyo.

Negativos útiles (si se usa modelo generativo): `shading, hatching, watercolor, pencil texture, drop shadow, photorealism, anatomy atlas, cute clipart, isometric 3D, rounded cards, nested boxes, English labels`.

---

## Checklist de QA

Revisión visual obligatoria en hoja de contacto antes de publicar:

1. Trazo monoline uniforme, tinta `#30302e`, papel `#fcfcf8`, filetes finos `#c8c8bf`.
2. Cero sombreado, volumen, acuarela, tramado, textura o degradado.
3. Un solo foco mostaza (`#f2b705` / lavado plano `#fdf8e6` solo en la zona clave).
4. Una sola idea, legible en 2 segundos, con aire generoso alrededor.
5. Sin cajas pesadas, tarjetas anidadas ni esquinas redondeadas.
6. Sin anatomía realista, clipart, 3D ni inglés en etiquetas.
7. Cero textos cortados, cero solapes, cero faltas de ortografía en español.
8. Metáfora y arquetipo distintos de cualquier otra lámina de la misma guía.
9. 1320×840, WebP, peso ~30–80 KB.
10. HTML: `figure.guia-grafica`, `alt` en español, `figcaption` corto, `loading="eager"` en M1 público / `loading="lazy"` en módulos interiores, máx. 3 `<mark>` por módulo.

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
    srcs += re.findall(r"/assets/img/guias-graficas/[^"']+", html.read_text(encoding="utf-8"))
reused = {src: n for src, n in Counter(srcs).items() if n > 1}

print("archivos duplicados:", dup_files or "ninguno")
print("src repetidos en HTML:", reused or "ninguno")
raise SystemExit(1 if dup_files or reused else 0)
PY
python3 -m unittest discover -s tests
```

La pieza solo se da por buena si la hoja de contacto pasa la inspección visual, el test de unicidad termina en verde y `python3 -m unittest discover -s tests` pasa al 100 %.
