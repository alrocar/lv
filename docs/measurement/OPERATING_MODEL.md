# Medición y decisiones — Laura Vidal Pastor

## Objetivo

Aumentar las primeras citas y sesiones de mañana (10–13) en la consulta de La Pobla de Vallbona. La persona responsable de configurar, comprobar y analizar los datos es el agente; Alberto solo aporta accesos. Laura mantiene la validación de afirmaciones clínicas. No se piden hojas manuales de seguimiento como requisito del sistema.

## Fuentes y límites

| Fuente | Qué responde | Qué no demuestra |
| --- | --- | --- |
| Search Console | Consultas, páginas, impresiones, clics, CTR y posición en Google | Personas concretas, llamadas, pacientes o citas |
| GA4 con consentimiento | Visitas y clics de contacto agregados; origen y grupos de páginas generales | Llamada realizada, conversación en WhatsApp, cita o resultado clínico |
| Google Business Profile | Interacciones disponibles con la ficha y tráfico etiquetado hacia la web | Una cita confirmada por cada clic de llamada |
| Agenda/sistema de reservas, si se autoriza su acceso | Recuentos agregados de primeras citas, sesiones y franja reservada | Atribución exacta a la web si el sistema no registra procedencia |

No se presentan clics como pacientes ni la hora de un clic como franja solicitada. Sin una fuente de citas conectada no se inventa ocupación ni se pide a Alberto que la registre. Se informa explícitamente del límite.

## Implementación

1. Inventariar propiedades existentes de Search Console y Analytics con la cuenta autorizada; reutilizar propiedades y evitar etiquetas duplicadas.
2. Verificar Search Console mediante archivo o etiqueta en GitHub Pages si es suficiente; pedir acceso DNS solo si se necesita la propiedad de dominio.
3. Revisar y enviar sitemap, guardar fecha de publicación 24/12/2026 y obtener línea base de datos disponibles.
4. Configurar GA4 con zona Europe/Madrid y moneda EUR. Desactivar señales de Google, publicidad personalizada, datos aportados por usuarios y medición mejorada automática. No conectar Google Ads.
5. Instalar una única etiqueta tras consentimiento explícito. Rechazar y aceptar con igual visibilidad; rechazo predeterminado, opción permanente para cambiar la elección y retirada de cookies de analítica al revocar.
6. No enviar rutas clínicas, títulos de artículos, URLs de enlaces de WhatsApp, consultas libres, nombres, teléfonos de visitantes, identificadores de pacientes ni contenido de formularios. Usar grupos generales de páginas. No instalar grabación de sesiones.
7. Marcar los clics de teléfono y WhatsApp como eventos de contacto; probar envíos reales autorizados en la propiedad de producción y ausencia de envíos antes del consentimiento y en previews.
8. Añadir a la ficha, cuando exista acceso, el enlace https://logopedavalencia.com/?utm_source=google&utm_medium=organic&utm_campaign=google_business_profile.
9. Verificar de forma operativa la lectura de las fuentes antes de crear la tarea recurrente. No programar una tarea de análisis que solo tenga identificadores ficticios o acceso supuesto.

Los identificadores públicos de medición pueden estar en el repositorio. Credenciales y datos de informes se guardan fuera del repositorio público. La política de cookies debe describir la configuración real; no se afirma cumplimiento legal por instalar un banner.

## Rutina autónoma

- Comprobación técnica en cada despliegue: etiqueta única, enlaces de contacto, exclusión de previews, indexabilidad de producción y consentimiento.
- Revisión semanal con los datos finalizados disponibles: 7 días para detectar incidencias; 28 días frente al periodo anterior comparable para decisiones; 90 días cuando la muestra sea pequeña. Revisar campañas, estacionalidad y cambios de página antes de atribuir efectos.
- Archivo privado de un resumen agregado: periodo, fuentes disponibles, cobertura, indicadores, cambios aplicados, hipótesis y decisión. Nada de registros de pacientes ni datos individuales en GitHub.
- Un cambio principal por hipótesis y página; registrar fecha y criterio de evaluación antes de implementarlo. No atribuir causalidad a una comparación antes/después.
- No ejecutar un A/B de tres diseños. Si hay volumen suficiente, calcular de antemano muestra y duración con la tasa observada y el cambio mínimo relevante; comparar una alternativa con control y no detener por el primer resultado favorable.

## Reglas de decisión

| Señal | Decisión autónoma | Salvaguarda |
| --- | --- | --- |
| Fallo de consentimiento, etiqueta duplicada o pérdida de eventos | Corregir medición en rama/PR, probar y desplegar la corrección autorizada | Prioridad sobre cualquier análisis de marketing |
| Página o CTA roto | Reparar si existe destino inequívoco | No adivinar equivalencias ni cambiar teléfonos |
| Impresiones pertinentes y CTR bajo para posiciones comparables | Preparar mejora de título/descripción alineada con intención local | Volumen suficiente, separar marca/no marca y páginas distintas |
| Visitas con pocos clics de contacto | Revisar visibilidad de CTA, fricción y funcionamiento móvil | Cobertura de consentimiento y mezcla de tráfico conocidas |
| Interés local en servicio que encaja con mañanas | Priorizar mejora comercial de esa página y enlace desde portada | Cartera confirmada; no inventar disponibilidad ni prometer resultados |
| Tráfico mayoritariamente informativo de fuera de zona | Mejorar derivación a online o recursos pertinentes | No confundir visitas con oportunidad local ni fabricar demanda de pago |
| Caída tras cambio | Comprobar indexación, técnica, estacionalidad y páginas afectadas; revertir un fallo demostrado | No reaccionar a pocos días o métricas preliminares |
| Muestra insuficiente | Mantener y recopilar datos; elegir mejoras técnicas o de claridad sin afirmar una ganancia estadística | No inventar ganador ni previsión de pacientes |

Los mínimos operativos se calcularán con la línea base real. Por ahora no hay umbrales de conversión ni estimaciones de llamadas justificables.

## Autonomía y comunicación

El agente interpreta datos, mantiene el registro y prepara/ejecuta cambios técnicos reversibles dentro de la autorización vigente, con ramas, PR, validaciones y comprobación en producción. No requiere que Alberto elija cada acción ni redacte informes.

Las decisiones clínicas corresponden a Laura. No cambiar precios, horarios, cartera de servicios ni textos terapéuticos sin base confirmada. No comprar herramientas, publicidad ni cambiar cuentas de cobro. No enviar correos, mensajes a pacientes o colaboradores ni responder reseñas sin autorización explícita.

En la revisión semanal se informa solo de cambios aplicados, evidencia material, incidencias o accesos imprescindibles. Si no hay datos suficientes o ninguna acción justificada, se registra sin pedir decisiones al usuario. El informe mensual resume evolución, acciones y límites de atribución.

## Estado inicial

- Web publicada en GitHub Pages el 24/12/2026, commit c9eb9cf1279c3bc76dc1e5e27c11fc24ce5f6402.
- La integración prevista usa una sola etiqueta GA4 `G-DCQ37P78SD` (propiedad `properties/571489663`) tras consentimiento explícito, solo en `logopedavalencia.com`.
- Eventos de contacto previstos: `click_whatsapp` y `click_phone`. Un clic no equivale a llamada, conversación ni cita.
- Acceso a Google: sesión de Search Console llega a inicio de sesión; pendiente correo de la cuenta autorizada.
- No se ha creado una automatización recurrente de análisis sin lectura real comprobada de las fuentes.
