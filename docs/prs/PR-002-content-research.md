# PR-002 — `feat/content-research` → `develop`

| | |
|---|---|
| **Rama origen** | `feat/content-research` |
| **Rama destino** | `develop` |
| **Commit de merge** | `16d9f58` |
| **Fecha** | 2026-08-20 |
| **Autor** | subagente `content-researcher` |
| **Fase** | 1 |
| **Estado** | integrado |

## Motivo del merge

El seed de la base de datos lee `content-source/` como única fuente de contenido: el script de
la Fase 2 no puede contener texto literal. Sin estos archivos no hay nada que sembrar, y sin el
inventario de discrepancias no hay forma de saber qué contenido es confiable.

## Diff

```
content-source/_inventario.md   | 288 +++++++++++++++++
content-source/contacto.md      | 172 ++++++++++
content-source/experiencia.md   | 214 ++++++++++++
content-source/hero.md          | 109 +++++++
content-source/proyectos.md     | 263 ++++++++++++++++
content-source/site-settings.md | 196 ++++++++++++
content-source/skills.md        | 124 +++++++
content-source/sobre-mi.md      | 217 +++++++++++++
8 files changed, 1583 insertions(+)
```

Solo agrega archivos bajo `content-source/`. Cero modificaciones, cero eliminaciones, sin
conflictos con PR-001 (rutas disjuntas).

## Commits

- `20c0af8` — `docs: migrar contenido de hero, sobre mi, experiencia, proyectos, skills y contacto`
- `dc1af2e` — `docs: completar migracion de contenido con site-settings e inventario`

## Contenido migrado

2 experiencias laborales, 4 proyectos, 4 categorías con 21 skills y 6 imágenes en uso. El
frontmatter YAML de los 8 archivos valida sin errores.

Fuentes, en orden de autoridad: código fuente del sitio actual en `E:/portfolio-ayrton-catri`
(solo lectura, intacto), `docs/cv-ayrton-catri.pdf`, y el sitio en producción como verificación
cruzada. Código y producción coinciden carácter por carácter.

## Notas de revisión

El contenido está migrado con fidelidad literal, sin reescritura. Toda propuesta de texto para
rellenar huecos va etiquetada como propuesta. Ninguna discrepancia fue resuelta por el agente:
las 14 quedan documentadas con ambas versiones lado a lado en `_inventario.md`, para decisión
del dueño.

### Hallazgos verificados de forma independiente por el orquestador

Comprobados con peticiones HTTP directas a producción, no tomados del reporte del agente:

| Ruta | Código |
|---|---|
| `/proyectos/beatbox-chile-plataforma-web` | 404 |
| `/proyectos/tensalud-web` | 404 |
| `/proyectos/ferreteria-elemento-web` | 404 |
| `/proyectos/plantilla-automatizacion-python` | 404 |
| `/Ayrton_Catri_CV.pdf` | 404 |
| `/og-image-gow.jpg` | 404 |

La página `/proyectos` enlaza a las cuatro rutas de detalle y las cuatro están muertas. El botón
de descarga del CV en el hero no entrega nada, y la imagen que Open Graph anuncia al compartir el
enlace no existe.

Causa probable de los 404, identificada en el código del sitio actual: en
`app/proyectos/[slug]/page.tsx` se accede a `params.slug` de forma síncrona, pero en Next 16
`params` es una promesa. `getProjectBySlug()` recibe `undefined` y cae en `notFound()`. No
requiere arreglo aquí —el sitio se reconstruye desde cero— pero queda registrado para no
repetirlo.

## Decisiones pendientes del dueño

Bloquean el seed de la Fase 2 en los campos afectados, no la Fase 2 completa.

**Discrepancias de mayor impacto:**

1. **Auditoría M365**: el sitio publica 60% de reducción, el CV dice 30%. Publicar una métrica
   inflada en un portfolio profesional es un riesgo real si alguien contrasta.
2. **Evoluciona SPA**: fecha de término Julio 2025 en el sitio, Marzo 2025 en el CV.
3. **Intellicore**: ubicación Remoto en el sitio, Santiago en el CV.
4. **Cargo en Evoluciona SPA**: el sitio añade "y FullStack Developer" respecto al CV.
5. **Certificados**: el sitio publica uno en "Programación con IA" que no está en el CV, y omite
   3 que sí están.
6. **Niveles de skills**: 6 niveles del sitio están por encima de lo declarado en el CV
   (Git 95 vs Intermedio, React/Next 75 vs Básico).

**Contacto roto en producción:** el footer de las 6 páginas muestra `contacto@ayrton.dev` y
enlaza a `mailto:tuemail@dominio.com`, ambas ficticias. El correo real
(`catriayrton@gmail.com`, confirmado en las tres fuentes) solo aparece en `/contacto`. Además el
formulario de contacto es un mock: `sendEmail` espera 1500 ms y siempre devuelve éxito sin
enviar nada.

**12 huecos a redactar**, entre ellos: foto de perfil inexistente, cero imágenes de proyecto
(y §6 del brief exige `alt` en todas), contenido de detalle del proyecto 4 (hoy es una plantilla
vacía publicada), título y bajada de `/experiencia`, mensaje de disponibilidad, decisión sobre
publicar el teléfono, `og:image` nueva, `description` global truncada en `...` y `og:url` con el
valor literal `https://[tudominio].cl`.

## Riesgo registrado contra el Definition of Done

El objetivo de Lighthouse ≥ 90 choca con el peso actual de los medios: ~19,3 MB de imágenes en
Cloudinary, incluyendo una textura de ruido de 9,23 MB usada al 3% de opacidad en todas las
páginas y un logo de 1,44 MB para renderizar a 40 px. Además, el `viewport` actual bloquea el
zoom (`userScalable: false`), lo que incumple WCAG 1.4.4. `ui-designer` debe partir de medios
nuevos, no de los actuales.

## Qué desbloquea

El seed de la Fase 2 y el mapeo de contenido de la Fase 3.
