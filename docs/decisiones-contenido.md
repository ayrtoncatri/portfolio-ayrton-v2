# Decisiones de contenido — resolución de las discrepancias del inventario

**Fecha:** 2026-08-21
**Decide:** Ayrton Catri (dueño), con propuesta y evidencia del orquestador.
**Fuente de las discrepancias:** [`content-source/_inventario.md`](../content-source/_inventario.md)

Este documento resuelve los 17 ítems que `content-researcher` dejó abiertos. **Es la autoridad
para el seed de la Fase 2**: donde este documento y `content-source/` difieran, manda este
documento.

## Regla general aplicada

Para los campos que el dueño delegó explícitamente (D1, D4, D5) se toma **la versión del sitio**,
por dos razones: es la fuente escrita más recientemente (el repositorio del portfolio se creó en
noviembre de 2025, el CV es de junio de 2025) y es coherente con la decisión que el dueño ya tomó
en D6, donde eligió la cifra del sitio.

Esos tres campos quedan marcados como **provisionales**: el dueño los ajusta desde el panel sin
tocar código, que es precisamente para lo que existe.

## Tabla de resoluciones

| # | Campo | Decisión | Origen |
|---|---|---|---|
| D1 | Evoluciona SPA — término | **Julio 2025** · provisional | sitio |
| D2 | Evoluciona SPA — cargo | **Encargado del Área TI y FullStack Developer** | sitio |
| D3 | Evoluciona SPA — ubicación | **Santiago, Chile** | CV |
| D4 | Intellicore — término | **Abril 2024** · provisional | sitio |
| D5 | Intellicore — modalidad | **Remoto, Chile** · provisional | sitio |
| D6 | Métrica auditoría M365 | **60%** | dueño |
| D7 | Métricas del CV omitidas | **Incorporar las tres** | dueño |
| D8 | Bullets por experiencia | **Redacción larga del CV** (7 y 10) | dueño |
| D9 | Distinción del título | **Titulado con dos votos de distinción** | CV |
| D10 | Certificados | **7 en total** | dueño |
| D11 | Formación secundaria | **No publicar** | dueño |
| D12 | Niveles de skills | **Derivados de GitHub** (ver §Skills) | dueño |
| D13 | Email | **`catriayrton@gmail.com`** en footer y contacto | dueño |
| D14 | Teléfono | **No publicar en el sitio** | dueño |
| D15 | Angular en Tensalud | **Es real**, corregir la descripción | evidencia |
| D16 | Repo de Beatbox | **`beatbox-chile-web`** | verificado |
| D17 | Ferretería Elemento | **Trabajo dentro de Evoluciona SPA** | CV |

## Detalle de los ítems que requieren acción específica

### D7 — Métricas a incorporar

El CV declara tres cifras que el sitio nunca publicó. Se incorporan a los bullets de experiencia:

- 20% de reducción en costos de licencias
- 15% de aumento en conversión de e-commerce
- 40% de reducción en tiempos de inactividad

### D8 — Trabajo descrito en el CV que el sitio omite por completo

Se incorpora a las descripciones de experiencia:

- Reportes con SSMS sobre la base de Softland para Contabilidad y Finanzas
- Integración de pasarelas de pago
- Seguridad informática con Sophos
- Mantenimiento preventivo de equipos
- Servicios backend del formulario de contacto y secciones "About"/"Help" (Intellicore)

### D10 — Los 7 certificados

Los 6 del CV más el que el dueño confirmó como real:

1. Arquitectura de Software
2. Programación de Software
3. Análisis y Desarrollo de Modelos de Datos
4. Calidad de Software
5. Análisis y Planificación de Requerimientos Informáticos
6. Internacional en Inglés Intermedio
7. Programación con IA — confirmado real por el dueño; **agregar también al CV** para que ambas
   fuentes coincidan

### D13 — Email

`catriayrton@gmail.com` en las seis páginas. Se eliminan las dos direcciones ficticias que hoy
están publicadas: `contacto@ayrton.dev` (visible en el footer) y `tuemail@dominio.com` (destino
real del `mailto:`).

Pendiente menor sin resolver: el handle de LinkedIn es `ayrtoncatri` y el correo es
`catriayrton`. No es un error, pero vale la pena que el dueño decida si consolida una sola forma
como identidad pública.

### D15 — Tensalud y Angular

El inventario marcó "Angular" como posible invención. **La evidencia lo desmiente:** el repo
`tensandhealth` (2024) declara `rxjs` y `zone.js`, es decir Angular real, y `beatbrothers`
también. Existen tres repositorios relacionados con Tensalud:

| Repo | Creado | Stack |
|---|---|---|
| `tensandhealth` | 2024-08-26 | Angular |
| `tensalud-web` | 2025-09-19 | TypeScript / Next |
| `tens-salud` | 2026-08-17 | HTML |

La descripción correcta es que hubo una primera versión en Angular y una reescritura posterior en
Next. Lo que sí queda pendiente: el campo `technologies` del proyecto está marcado en el código
original como supuesto (`// Basado en stack común de salud`) y debe verificarse contra el repo
real antes de publicarse.

### D16 — Link del repositorio de Beatbox

El sitio enlaza a `github.com/ayrtoncatri/beatbox-chile`, que **devuelve 404: no existe**. El
repositorio real y público es `github.com/ayrtoncatri/beatbox-chile-web`. Verificado por HTTP y
con `gh`.

## Skills — niveles derivados de evidencia (D12)

El dueño pidió que los niveles salgan de sus proyectos reales de GitHub, no del CV ni del sitio.

**Método:** análisis de los 24 repositorios propios (excluidos forks) de la cuenta `ayrtoncatri`,
midiendo bytes de código por lenguaje y frecuencia de dependencias en `package.json`.

**Evidencia agregada — lenguajes por bytes:**

| Lenguaje | Bytes | Repos |
|---|---|---|
| TypeScript | 3.056.486 | 17 |
| CSS | 1.559.784 | 17 |
| HTML | 1.540.508 | 9 |
| JavaScript | 412.858 | 19 |
| PHP | 378.180 | 1 |
| SCSS | 272.973 | 2 |
| Python | 43.464 | 3 |
| Dockerfile | 476 | 1 |

**Evidencia agregada — dependencias por número de repos:** typescript 14 · react 11 · next 10 ·
tailwindcss 10 · prisma 5 · zod 3 · react-hook-form 3 · bcryptjs 3 · @radix-ui 3 · resend 2 ·
rxjs y zone.js 2 · vitest 1.

**Niveles resultantes:**

| Skill | Nivel | Evidencia |
|---|---|---|
| TypeScript | Avanzado | 14 repos, 3 MB, lenguaje dominante |
| React | Avanzado | 11 repos |
| Next.js | Avanzado | 10 repos |
| Tailwind CSS | Avanzado | 10 repos |
| PostgreSQL / Prisma | Intermedio | 5 repos, con adaptador `pg` |
| Auth.js | Intermedio | 3 repos |
| Zod | Intermedio | 3 repos |
| React Hook Form | Intermedio | 3 repos |
| Angular | Básico | 2 repos, ambos de 2024 |
| Python | Básico | 3 repos, 43 KB |
| PHP | Básico | 1 repo |
| Testing (Vitest) | Básico | 1 repo, ningún Playwright |

**Corrección relevante:** el sitio subestimaba Next.js (75 sobre 100) y sobrestimaba Python. La
identidad pública dice "FullStack & Automatización TI", pero la evidencia muestra 43 KB de Python
frente a 3 MB de TypeScript.

### Skills que GitHub no puede medir

SQL Server, MongoDB Atlas, Power Platform y M365 no aparecen en ningún repositorio porque son
trabajo de empresa, no código propio. **Para esos cuatro se mantiene el nivel declarado en el CV
(Intermedio)**, y así queda registrado: no hay evidencia para asignarles otro valor.

## Notas de validación cruzada

El análisis de GitHub arrojó dos observaciones útiles fuera del alcance del contenido:

1. **La decisión de arquitectura (ADR-001, Opción A) queda validada por el historial del dueño.**
   El stack elegido —Prisma, Auth.js, Zod, React Hook Form, bcrypt sobre Next— es exactamente el
   que ya construyó en `beatbox-chile-web`, `anbp` y `app-hogar`. El supuesto S-2 del ADR ("el
   dueño acepta ser responsable del código del panel") se apoya en evidencia, no en optimismo.
2. **`resend` ya aparece en 2 repositorios**, así que el formulario de contacto con envío real no
   introduce una herramienta desconocida.
3. **El testing es terreno nuevo:** un solo repo con Vitest y ningún Playwright en toda la cuenta.
   El Definition of Done exige E2E, así que `qa-tester` construye desde cero.

## Campos marcados como provisionales

El dueño los corrige desde el panel sin intervención de código. El seed los siembra con el valor
indicado y `backend-engineer` debe dejarlos registrados en el log del seed:

- Experiencia · Evoluciona SPA · fecha de término
- Experiencia · Intellicore · fecha de término
- Experiencia · Intellicore · modalidad y ubicación
