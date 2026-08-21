---
documento: inventario de contenido
proyecto: Rediseño Portfolio Ayrton Catri
fase: 1
rol: content-researcher
fecha_extraccion: 2026-08-20
fuentes:
  - id: codigo
    ruta: "E:/portfolio-ayrton-catri"
    autoridad: 1
    estado: "disponible — leído completo, sin modificaciones"
  - id: cv
    ruta: "E:/portfolio-ayrton-new/docs/cv-ayrton-catri.pdf"
    autoridad: 2
    estado: "disponible — 1 página, texto extraído con pdftotext -layout -enc UTF-8"
  - id: sitio
    url: "https://portfolio-ayrton-seven.vercel.app/"
    autoridad: 3
    estado: "disponible — 6 rutas verificadas (HTTP 200); las 4 rutas /proyectos/[slug] devuelven 404"
resumen:
  secciones_migradas: 7
  entradas_experiencia: 2
  entradas_proyectos: 4
  categorias_skills: 4
  skills_totales: 21
  imagenes_en_uso: 6
  recursos_rotos: 3
  discrepancias_cv_sitio: 14
  huecos_de_contenido: 12
---

# Inventario de contenido

Índice de control de la migración. Un archivo por sección en esta misma carpeta:
`hero.md`, `sobre-mi.md`, `experiencia.md`, `proyectos.md`, `skills.md`, `contacto.md`,
`site-settings.md`.

**Regla aplicada en todos ellos:** el texto se migró literal. No se reescribió, no se corrigió
ortografía, no se tradujo. Donde hay una errata evidente se migró el original y se anotó aparte.
Donde falta contenido se marcó el hueco y, si había una propuesta, va etiquetada como propuesta.

---

## 1. Estado de las tres fuentes

Las tres estuvieron disponibles. El código fuente y el sitio en producción **coinciden carácter por
carácter** en todo el contenido textual: se verificó extrayendo el texto visible del HTML servido y
comparándolo con `data/*.json`, `data/*.ts` y los componentes. Es decir, lo desplegado corresponde
al código local; no hay contenido "sólo en producción".

La única excepción son las páginas de detalle de proyecto: existen en el código pero **no resuelven
en producción**. Su contenido se migró desde el código.

---

## 2. Tabla de contenido encontrado

Leyenda de `confirmado en`: `código` = existe en el repo local, `sitio` = verificado en producción,
`cv` = respaldado por el CV.

| Sección | Campo | Valor resumido | Confirmado en |
|---|---|---|---|
| Hero | titulo | AYRTON CATRI | código, sitio |
| Hero | subtitulo | INGENIERO INFORMÁTICA / FULLSTACK & AUTOMATIZACIÓN | código, sitio |
| Hero | descripcion_corta | "Analista programador e ingeniero… listas para producción." | código, sitio |
| Hero | ubicacion | ᛟ LO PRADO, CHILE ᛟ | código, sitio, cv |
| Hero | cta 1 | Ver Proyectos → /proyectos | código, sitio |
| Hero | cta 2 | Descargar CV → /Ayrton_Catri_CV.pdf | código, sitio (roto) |
| Hero | imagen de fondo | 2 URLs Cloudinary (móvil / escritorio) | código, sitio |
| Sobre Mí | titulo | Sobre Mí: La Arquitectura Detrás del Código | código, sitio |
| Sobre Mí | subtitulo | Ayrton Catri \| Analista Programador & Ingeniero en Informática (Último Año) | código, sitio |
| Sobre Mí | intro | 1 párrafo | código, sitio |
| Sobre Mí | bloque destacado | Foco y Propuesta de Valor (1 párrafo) | código, sitio |
| Sobre Mí | soft skills | 4 ítems | código, sitio |
| Sobre Mí | formación y logros | 4 ítems | código, sitio |
| Sobre Mí | formación estructurada | 3 registros (2 Duoc UC + 1 secundaria) | cv |
| Sobre Mí | certificados | 6 registros | cv |
| Sobre Mí | resumen profesional | 1 párrafo | cv |
| Sobre Mí | foto de perfil | — | **ninguna fuente** |
| Experiencia | entrada 1 | Evoluciona SPA — 5 bullets, 6 tags | código, sitio, cv (con conflictos) |
| Experiencia | entrada 2 | Intellicore — 4 bullets, 6 tags | código, sitio, cv (con conflictos) |
| Experiencia | encabezado home | Trayectoria / Crónicas de Ascensión / bajada | código, sitio |
| Experiencia | encabezado /experiencia | — | **no existe** |
| Proyectos | entrada 1 | Beatbox Chile – Plataforma Web | código, sitio |
| Proyectos | entrada 2 | Tensalud Web | código, sitio |
| Proyectos | entrada 3 | Ferretería Elemento – E-commerce | código, sitio, cv (como parte de Evoluciona) |
| Proyectos | entrada 4 | [Plantilla] Proyecto de Automatización con Python | código, sitio |
| Proyectos | contenido de detalle | 4 bloques Markdown | código (sitio: 404) |
| Proyectos | imágenes | — | **ninguna fuente** |
| Skills | categorías | 4 | código, sitio |
| Skills | habilidades | 21, con `level` 0–100 e `icon` | código, sitio (level/icon no se renderizan) |
| Skills | niveles declarados | Básico / Intermedio / Avanzado | cv |
| Contacto | email | catriayrton@gmail.com | código, sitio, cv |
| Contacto | teléfono | +56 9 XXXX XXXX (placeholder) | código, sitio · cv: +56 9 50539836 |
| Contacto | LinkedIn | linkedin.com/in/ayrtoncatri | código, sitio, cv |
| Contacto | GitHub | github.com/ayrtoncatri | código, sitio |
| Contacto | formulario | 3 campos + mensajes de estado (MOCK) | código, sitio |
| Contacto | mensaje disponibilidad | 4 textos dispersos, sin campo único | código, sitio |
| Config | SEO global | title + description (truncada) + keywords | código, sitio |
| Config | Open Graph | title, description, siteName, url (placeholder), image (404) | código, sitio |
| Config | favicon | /favicon.ico, 27 KB, 200 OK | código, sitio |
| Config | CV descargable | /Ayrton_Catri_CV.pdf → 404 | código, sitio |
| Config | navegación | 5 enlaces + CTA "Hablemos" | código, sitio |
| Config | footer | copyright, "Forjado en Next.js", 2 redes, email falso | código, sitio |

---

## 3. Discrepancias entre fuentes

**Ninguna está resuelta. Todas requieren decisión del dueño.**

### 3.1 Experiencia

| # | Campo | Versión sitio (publicada) | Versión CV | Impacto |
|---|---|---|---|---|
| D1 | Evoluciona SPA — fecha de término | Julio 2025 | Marzo 2025 | 4 meses de diferencia. Un reclutador que cruce ambos lo nota. |
| D2 | Evoluciona SPA — cargo | Encargado del Área TI y FullStack Developer | Encargado del Área TI | El sitio añade "y FullStack Developer" |
| D3 | Evoluciona SPA — ubicación | Santiago Centro, Región Metropolitana, Chile | Santiago, Chile | Menor |
| D4 | Intellicore — fecha de término | Abril 2024 | Marzo 2024 | 1 mes |
| D5 | Intellicore — ubicación | Remoto, Chile | Santiago, Chile | Contradicción de modalidad |
| D6 | Métrica auditoría M365 | "reduciendo el tiempo de revisión manual en un **60%**" | "reduciendo el tiempo de supervisión en un **30%**" | El sitio duplica la cifra del CV |
| D7 | Métricas del CV omitidas en el sitio | — | 20% costos de licencias · 15% conversión e-commerce · 40% tiempos de inactividad | El sitio pierde 3 cifras verificables |
| D8 | Cantidad de bullets | 5 (Evoluciona) / 4 (Intellicore) | 7 / 10 | El sitio publica una redacción distinta, no un recorte |

Trabajo descrito en el CV que el sitio no menciona en ninguna forma: reportes con SSMS sobre la base
de Softland para Contabilidad y Finanzas; integración de pasarelas de pago; seguridad informática
con Sophos; mantenimiento preventivo de equipos; servicios backend del formulario de contacto y
secciones "About"/"Help" en Intellicore.

### 3.2 Formación y certificaciones

| # | Campo | Versión sitio | Versión CV |
|---|---|---|---|
| D9 | Distinción del título | "Titulado con Distinción" | "(Dos votos de distinción)" |
| D10 | Certificados | 4, incluyendo **"Programación con IA"** | 6, y **no incluye "Programación con IA"** |
| D11 | Formación secundaria | no publicada | Liceo Comercial Molina Lavin, Técnico Nivel Medio Administración de empresas, 2012–2016 |

Detalle de D10 — el sitio nombra: Arquitectura de Software, Análisis de Requerimientos, Calidad de
Software, **Programación con IA**. El CV lista: Arquitectura de Software, **Programación de
Software**, **Análisis y Desarrollo de Modelos de Datos**, Calidad de Software, Análisis y
Planificación de Requerimientos Informáticos, **Internacional en Inglés Intermedio**.
"Programación con IA" no tiene respaldo documental en el CV; puede ser un certificado real no
incluido en el CV, o una confusión con "Programación de Software".

### 3.3 Skills

| # | Skill | Sitio (`level` 0–100) | CV |
|---|---|---|---|
| D12a | TypeScript | 90 | Intermedio |
| D12b | React / Next.js | 75 | Básico |
| D12c | SQL | 90 | Intermedio |
| D12d | APIs REST | 90 | Intermedio |
| D12e | Power Platform | 85 | Intermedio |
| D12f | Git / GitHub | 95 | Intermedio |

Además, las dos escalas no son comparables: el sitio usa números sin leyenda y el CV usa
Básico/Intermedio/Avanzado. Antes de migrar hay que fijar la equivalencia. Nota adicional: los
`level` **hoy no se muestran en pantalla**, así que nadie los ha visto publicados; es el momento
barato para corregirlos.

`SQL Server`, `PostgreSQL` y `MongoDB Atlas` figuran en el sitio con nivel asignado pero no en la
sección de habilidades del CV. Al revés, el CV declara ofimática (Word, Excel, PowerPoint,
SharePoint, OneDrive, Teams) y Google Sheets, que el sitio no publica.

### 3.4 Contacto

| # | Dato | Valor(es) encontrados | Dónde |
|---|---|---|---|
| D13 | Email | `catriayrton@gmail.com` (real, coincide con el CV) · `contacto@ayrton.dev` (ficticio, visible) · `tuemail@dominio.com` (ficticio, destino del `mailto:`) | /contacto · footer · footer |
| D14 | Teléfono | `+56 9 XXXX XXXX` (placeholder) vs `+56 9 50539836` (CV) | /contacto vs cv |

Sobre D13: el footer aparece en **las seis páginas**, así que la dirección falsa es más visible que
la real. Observación menor de coherencia: el handle de LinkedIn es `ayrtoncatri` mientras el correo
es `catriayrton` — vale la pena confirmar cuál se quiere consolidar como identidad pública.

### 3.5 Contradicciones internas del propio sitio (sin intervención del CV)

| # | Dónde | Problema |
|---|---|---|
| D15 | Proyecto Tensalud Web | `technologies` dice `Next.js, TypeScript, Tailwind, CSS`, pero el texto de detalle afirma "demostrando manejo de frameworks potentes como **Angular**". El código admite en un comentario que el stack está supuesto: `// Basado en stack común de salud`. |
| D16 | Proyecto Beatbox Chile | `link_repo` lleva el comentario `// Usar tu repo real`: la URL del repositorio no está verificada. |
| D17 | Proyecto Ferretería Elemento | El sitio lo presenta como proyecto de cliente independiente; el CV lo describe como una tarea dentro del cargo en Evoluciona SPA. |

---

## 4. Huecos de contenido

Campos que §5 del brief exige y que **hoy no existen en ninguna fuente**. Las propuestas de texto
están redactadas por el investigador y marcadas como tales; ninguna debe publicarse sin visto bueno.

| # | Sección | Hueco | Propuesta |
|---|---|---|---|
| H1 | Sobre Mí | **Foto de perfil.** §5 la exige; el sitio no tiene ninguna imagen de persona. | Sin propuesta: hace falta una fotografía real. Sugerido: retrato vertical, fondo neutro oscuro, para el layout de dos columnas. `alt` propuesto: *"Retrato de Ayrton Catri, ingeniero en informática"*. |
| H2 | Proyectos | **Imágenes de proyecto: cero.** §5 pide imágenes y §6 exige `alt` en todas. | Mínimo una captura por proyecto (4). Para los 3 con demo pública se pueden capturar del sitio en vivo. `alt` propuesto por proyecto: *"Captura de la interfaz de {título}"*. |
| H3 | Proyectos | **Contenido de detalle del proyecto 4** es literalmente `(Espacio para detallar la lógica y el impacto de tu próximo Side Project)`. | Decidir: completarlo con un proyecto real o eliminar la entrada. |
| H4 | Proyectos | **`link_repo` ausente en 3 de 4** proyectos, y el único presente no está verificado. | Confirmar qué repos son públicos. |
| H5 | Experiencia | **La página `/experiencia` no tiene título ni bajada propios**: entra directo al timeline. | PROPUESTA de título: *"Experiencia"*. PROPUESTA de bajada: *"Trayectoria profesional en desarrollo FullStack, automatización y gestión TI."* |
| H6 | Contacto | **No existe un "mensaje de disponibilidad" como campo único** (§5 lo pide). Hay 4 textos dispersos diciendo cosas parecidas. | PROPUESTA: *"Disponible para nuevas oportunidades en desarrollo FullStack, automatización y gestión TI. Respondo por correo o LinkedIn."* |
| H7 | Contacto | **Teléfono real sin publicar.** | Decisión binaria del dueño: publicar `+56 9 50539836`, ocultar el campo, o mantener el placeholder (peor opción: hoy publica `XXXX`). |
| H8 | Contacto | **El formulario no envía nada.** `sendEmail` es un mock con `setTimeout` que siempre devuelve éxito. | Los textos de éxito/error ya están migrados; falta el backend (decisión del arquitecto). |
| H9 | Config | **`og:image` rota (404).** | Producir una imagen 1200×630 en la línea "nórdico serio" de §1. La referencia actual era God of War y el brief pide alejarse de eso. `alt` actual reutilizable: *"Ayrton Catri Portfolio"*. |
| H10 | Config | **CV descargable roto (404).** El botón principal del hero no descarga nada. | El PDF existe en `docs/cv-ayrton-catri.pdf` (277 KB). Basta servirlo y hacerlo reemplazable desde el panel. |
| H11 | Config | **`description` global truncada**: termina literalmente en `...`. Y `og:url` vale `https://[tudominio].cl` con corchetes. | PROPUESTA de description: *"Portfolio de Ayrton Catri, ingeniero en informática especializado en desarrollo FullStack, automatización de procesos y gestión TI."* La `og:url` depende del dominio final. |
| H12 | Config | **`/proyectos` sin metadata propia**; hereda el title de la home. Faltan además `robots.txt`, `sitemap.xml`, canonical, `metadataBase` y datos estructurados. | PROPUESTA de title: *"Proyectos \| Ayrton Catri"*. |

### Erratas detectadas (original migrado sin tocar)

- `/contacto`: la bajada contiene `**desarrollo FullStack, automatización y gestión TI**` y los
  asteriscos **se ven en pantalla**. El texto está en JSX plano, no en Markdown.
- Detalle de proyecto: el contenido Markdown se inyecta con
  `content.replace(/\n/g,'<br/>')` + `dangerouslySetInnerHTML`, así que **el Markdown nunca se
  parsea**. Si esas páginas cargaran, mostrarían `##` y `*` literales.
- CV: `Noviem 2023` (abreviatura cortada de "Noviembre") y `Encargado del Área TI` con viñeta
  `●` distinta al resto (`•`) en el primer bullet.
- `data/projects.ts`: el slug de Ferretería Elemento es `ferreteria-elemento-web` mientras el título
  es `Ferretería Elemento – E-commerce`. Se generó desde un string distinto al título.

### Recursos rotos verificados por HTTP

| Recurso | Estado |
|---|---|
| `https://portfolio-ayrton-seven.vercel.app/Ayrton_Catri_CV.pdf` | **404** |
| `https://portfolio-ayrton-seven.vercel.app/og-image-gow.jpg` | **404** |
| `/proyectos/beatbox-chile-plataforma-web` | **404** |
| `/proyectos/tensalud-web` | **404** |
| `/proyectos/ferreteria-elemento-web` | **404** |
| `/proyectos/plantilla-automatizacion-python` | **404** |
| `/favicon.ico` | 200 OK |

Las 4 rutas de detalle están enlazadas desde las tarjetas ("Ver Saber") y desde la home. Se
comprobó con y sin user-agent de navegador: siempre 404. **Un cuarto de la navegación del sitio
público está muerta.**

---

## 5. Inventario de imágenes

Todas las imágenes en uso viven en Cloudinary, cuenta `dfd1byvwn`. No hay imágenes propias en
`public/` salvo el favicon y los SVG de plantilla de Next que no se usan.

| # | Archivo | URL | Dónde se usa | Peso | `alt` actual | `alt` propuesto |
|---|---|---|---|---|---|---|
| I1 | `logo-personal_pnnsuh.png` | `https://res.cloudinary.com/dfd1byvwn/image/upload/v1764735848/logo-personal_pnnsuh.png` | Logo del navbar (40–48 px en pantalla) | **1,44 MB** | "Logo Ayrton Catri" | — (el actual sirve) |
| I2 | `fondo_nordico_chnxwf.png` | `https://res.cloudinary.com/dfd1byvwn/image/upload/v1764741347/fondo_nordico_chnxwf.png` | Fondo global, viewport < 768 px | **2,87 MB** | "Fondo Nórdico" | "Paisaje nórdico oscuro con montañas nevadas, usado como fondo del sitio" |
| I3 | `fondo-nordico_wfv6z4.png` | `https://res.cloudinary.com/dfd1byvwn/image/upload/v1764081732/fondo-nordico_wfv6z4.png` | Fondo global escritorio (CSS `.gow-home-bg`) | **2,24 MB** | ninguno (CSS) | decorativa: `alt=""` o `role="presentation"` |
| I4 | `banner-experiencia-laboral_yu1sei.png` | `https://res.cloudinary.com/dfd1byvwn/image/upload/v1764076962/banner-experiencia-laboral_yu1sei.png` | Fondo de `/experiencia` en escritorio (CSS `.gow-exp-midgard`) | **3,53 MB** | ninguno (CSS) | decorativa: `alt=""` |
| I5 | `noise_1_kqpbhk.jpg` | `https://res.cloudinary.com/dfd1byvwn/image/upload/v1764104777/noise_1_kqpbhk.jpg` | Textura de grano del footer, **al 3% de opacidad**, en las 6 páginas | **9,23 MB** | ninguno (CSS) | decorativa: `alt=""` |
| I6 | `favicon.ico` | `/favicon.ico` (repo: `app/favicon.ico`) | Ícono de pestaña | 27 KB | — | — |
| I7 | `og-image-gow.jpg` | `/og-image-gow.jpg` | `og:image` de las 6 páginas | **no existe (404)** | "Ayrton Catri Portfolio" | conservar el actual |

**Peso total de las imágenes Cloudinary en uso: ~19,3 MB.**

Dos observaciones que le importan al DoD (§7 pide Lighthouse ≥ 90):

- `noise_1_kqpbhk.jpg` pesa **9,23 MB** y se usa como textura de ruido al **3% de opacidad** en el
  footer de todas las páginas. Es, con diferencia, el recurso más pesado del sitio y el que menos
  aporta visualmente. Un PNG tileable de pocos KB hace exactamente lo mismo.
- El logo del navbar pesa **1,44 MB** para renderizarse a 40–48 px. Va por `next/image`, así que
  Vercel lo optimiza en la entrega, pero el original almacenado sigue siendo desproporcionado.

Iconografía adicional (no son imágenes, se registran para el rediseño):

- **`lucide-react`** provee todos los íconos de UI (Briefcase, Calendar, MapPin, Trophy, Mail,
  Github, Linkedin, ArrowRight, Download…).
- **Skills**: los 21 campos `icon` de `skills.json` (`angular`, `nodejs`, `postgresql`, …) **no
  están conectados a nada**. `SkillBadge` pinta el mismo emoji 🛠️ para todas, con
  `aria-hidden="true"`. Si el rediseño quiere íconos reales de tecnología, hay que incorporar un set
  (por ejemplo simple-icons) — es trabajo nuevo, no migración.
- **Runas**: son caracteres Unicode del alfabeto rúnico (ᚠ ᚱ ᚾ ᛟ ᚲ ᛏ ᚺ ᛉ), no imágenes. Están
  incrustadas en los strings de contenido — por ejemplo la ubicación del hero es literalmente
  `ᛟ LO PRADO, CHILE ᛟ`. Al pasar al panel conviene **separar el dato del adorno** para que el dueño
  no tenga que escribir runas a mano en un input.

---

## 6. Notas de forma para el seed

- Las fechas se normalizaron a ISO (`YYYY-MM`). El dato original es texto libre en español
  (`"Agosto 2024 – Julio 2025"`) y se conserva en `periodo_texto_publicado` por si se quiere
  respetar el formato exacto al renderizar.
- `fecha_fin: null` significa "actualidad". **Hoy ninguna entrada lo usa**: las dos experiencias
  tienen fecha de término.
- Todo ítem ordenable lleva `orden` numérico respetando el orden actual del sitio.
- Todo ítem lleva `fuente`, con los valores `código/<ruta>`, `cv` y `sitio/<ruta>`.
- Los textos largos (contenido de detalle de proyectos, cuerpo de Sobre Mí) van en el cuerpo
  Markdown de cada archivo, no en el frontmatter, para no escapar comillas ni romper el YAML.
- Los campos que hoy existen en el dato pero no llegan a pantalla (`level`, `icon` de skills) se
  marcaron con `se_muestra_hoy: false`.
