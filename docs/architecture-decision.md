# ADR-001 — Arquitectura del portfolio con panel de administración

| Campo | Valor |
|---|---|
| Estado | **Propuesta — pendiente de aprobación humana (pausa de Fase 1)** |
| Fecha | 2026-08-20 |
| Autor | `solutions-architect` |
| Rama | `feat/architecture` |
| Documento contrato | `PROJECT_BRIEF.md` (§2 stack, §3 entorno, §5 panel, §7 DoD) |
| Documento hermano | `docs/data-model.md` |
| Bloquea a | `backend-engineer` (Fase 2) |

---

## 1. Contexto

### 1.1 El problema en una frase

El portfolio de Ayrton Catri es hoy un sitio estático donde **el contenido es código**: la experiencia
vive en `data/experience.json`, los proyectos en `data/projects.ts` como `mockProjects`, las skills en
`data/skills.json`, y el hero, el "sobre mí" y el contacto están **escritos a mano dentro de los
componentes React** (`components/sections/Hero.tsx`, `components/sections/AboutContent.tsx`,
`app/contacto/page.tsx`). Cambiar un email o agregar un logro exige editar TSX, commitear y esperar un
deploy. Hay que pasar a una plataforma donde el dueño edite el 100% del contenido desde `/admin`, sin
tocar código y sin redeploy manual, manteniendo un frontend público completamente custom.

Ese "sin tocar código" es el requisito que decide la arquitectura. No estamos eligiendo una base de
datos: estamos eligiendo **quién construye y mantiene el panel de administración**.

### 1.2 Dimensión real del dominio

Es importante fijar la escala antes de elegir herramienta, porque determina el retorno de cualquier
framework de CMS:

| Métrica | Valor real hoy |
|---|---|
| Secciones editables | 7 (Hero, Sobre Mí, Experiencia, Proyectos, Skills, Contacto, Configuración) |
| Entidades del modelo | 9 principales + 10 de soporte |
| De ellas, singletons (1 sola fila) | 4 (Hero, About, Contact, SiteSettings) |
| Registros de contenido reales | 2 experiencias, 4 proyectos, 21 skills en 4 categorías |
| Editores concurrentes | **1** (el dueño) |
| Frecuencia de edición estimada | Baja: semanas o meses entre cambios |
| Idiomas | 1 (es-CL) |
| Flujos de aprobación / borradores / roles | Ninguno requerido por §5 |

Es un dominio pequeño, cerrado y monousuario. Ese dato pesa en la decisión final.

### 1.3 Restricciones duras (verificadas, no asumidas)

- **No negociable (§2):** Next.js App Router + TypeScript + Tailwind CSS, deploy en Vercel.
- **Toolchain de la máquina:** Node **20.19.4**, pnpm 10.13.1, Docker 28.4.0, git 2.50.1.
- **Next.js 16 exige Node ≥ 20.9.0 y TypeScript ≥ 5.1** → Node 20.19.4 cumple.
- **Prisma 7.9.1 declara `engines.node: "^20.19 || ^22.12 || >=24.0"`** → Node 20.19.4 cumple, pero
  **por 0.0.4 de margen**. Bajar a Node 20.18.x rompe Prisma 7. Esto va al README y a `.nvmrc`.
- El sitio actual corre Next **16.0.7** + React 19.2.1. El proyecto nuevo es *greenfield*: no está
  obligado a heredar esa versión exacta (dato relevante para la Opción B, ver §2).

### 1.4 Decisiones de entorno ya cerradas con el dueño (§3) — no se re-discuten

1. **Repositorio** git local en `E:/portfolio-ayrton-new`, sin remoto. PRs documentados en `docs/prs/`.
2. **Base de datos:** PostgreSQL en Docker local para desarrollo y QA. La URL de producción la provee
   el dueño al desplegar. → La arquitectura no puede depender de servicios propietarios (Neon Serverless
   Driver, Prisma Accelerate, Supabase Auth) en el camino crítico de desarrollo.
3. **Imágenes:** adaptador de storage abstraído; filesystem local en dev, Cloudinary o Vercel Blob en
   producción **cambiando solo variables de entorno**.
4. **Ejecución:** pausa para revisión humana al terminar Fase 1. Este documento es parte de esa pausa.

---

## 2. Verificaciones obligatorias — resultados reales

Todo lo de esta sección se consultó contra el registro de npm y fuentes oficiales el **2026-08-20**.
Ningún ítem se afirma de memoria.

### 2.1 Compatibilidad Payload CMS + Next 16 + React 19 — **el factor decisivo**

**Resultado: el soporte existe, es oficial y es reciente, pero está confinado a una ventana de
versiones estrecha, con una banda de versiones de Next abandonada permanentemente justo debajo.**

Evidencia dura, tomada del manifiesto publicado de `@payloadcms/next@3.88.0` y `@payloadcms/ui@3.88.0`:

```
@payloadcms/next  3.88.0
  peerDependencies.next:
    ">=15.2.9 <15.3.0 || >=15.3.9 <15.4.0 || >=15.4.11 <15.5.0 || >=16.2.6 <17.0.0"
  engines.node: "^18.20.2 || >=20.9.0"

@payloadcms/ui    3.88.0
  peerDependencies.react:     "^19.0.1 || ^19.1.2 || ^19.2.1"
  peerDependencies.react-dom: "^19.0.1 || ^19.1.2 || ^19.2.1"
  peerDependencies.payload:   "3.88.0"   ← pin exacto, no rango
```

Lectura punto por punto:

| Pregunta | Respuesta verificada |
|---|---|
| ¿Payload soporta Next 16? | **Sí**, desde Payload `3.73.0`, declarado por el maintainer AlessioGr el 2026-02-18 en la discusión oficial #14330: *"Payload now fully supports Next.js 16 as of 3.73.0 and Next.js 16.2.x."* |
| ¿Soporta la versión del sitio actual (16.0.7)? | **No.** 16.0.7 cae fuera del rango de `peerDependencies`. La declaración oficial es explícita: *"Next.js 15.5 - 16.1.x is not supported and will not be supported in the future."* |
| ¿Soporta el Next estable de hoy (16.3.1)? | **Sí.** `>=16.2.6 <17.0.0` cubre 16.3.1. |
| ¿Obliga a bajar de versión de Next? | **No. Obliga a subir.** El costo es adoptar Next ≥ 16.2.6 en lugar de 16.0.7 — trivial en un proyecto greenfield, porque igual arrancamos en la última estable. |
| ¿React 19.2.1? | **Sí**, está literalmente en el rango de peer deps de `@payloadcms/ui`. |
| ¿Node 20.19.4? | **Sí**, `^18.20.2 \|\| >=20.9.0`. |
| ¿Postgres en Docker? | **Sí**, `@payloadcms/db-postgres@3.88.0` existe y es oficial (Drizzle por debajo, sin servicios propietarios). |
| ¿Storage por variables de entorno? | **Parcialmente nativo.** `@payloadcms/plugin-cloud-storage@3.88.0` y `@payloadcms/storage-vercel-blob@3.88.0` son oficiales; **Cloudinary no tiene adaptador oficial** (solo el comunitario `payload-storage-cloudinary@1.2.1`, último release 2026-04-02) y habría que escribir un adaptador propio o quedarse con Vercel Blob. |
| ¿Hay problemas abiertos relevantes? | **Sí, uno.** Issue #15429, **abierto**: *"Config returns null in production build (Next.js 16 + Turbopack RSC)"* con Payload 3.73.0 / Next 16.2.0-canary.17 / React 19.2.4, el config vuelve `null` al importarse desde RSC en `(payload)/layout.tsx` y rompe el admin. Está etiquetado `invalid-reproduction`, o sea, en disputa: no es prueba de que esté roto, pero tampoco está cerrado. |

**Dos hallazgos adicionales que pesan sobre el horizonte largo de la Opción B:**

1. **Payload fue adquirido por Figma** (anuncio oficial en el blog de Figma, 2025-06-17). El repo sigue
   MIT y el self-hosting sigue disponible, pero el roadmap del producto pasó a estar alineado con
   **Figma Sites**, no con el caso "CMS embebido autohospedado en el Next de otra persona".
2. **Payload 4.0 está anunciado con breaking changes** (Figma UI, DAM, jerarquías, agentes MCP). El
   precedente relevante es la migración 2 → 3, que fue una reescritura, no un `pnpm up`.

**Veredicto:** el soporte **no es dudoso**, pero **es condicionado**. Payload no declara "Next 16",
declara *estas ventanas exactas de Next*, y ha demostrado que abandona bandas enteras de versiones
("no será soportado en el futuro" para 15.5–16.1.x). Elegir B significa aceptar que **el dueño no puede
actualizar Next por su cuenta**: cada parche de Next —incluidos los de seguridad— queda supeditado a que
Payload lo bendiga. Esto no descalifica a Payload; sí es un costo estructural fijo, y hay que contarlo.

### 2.2 Auth.js (NextAuth) — riesgo verificado en la Opción A

```
next-auth  dist-tags:  latest = 4.24.15   beta = 5.0.0-beta.32 (publicado 2026-07-20)
next-auth@5.0.0-beta.32  peerDependencies.next: "^14.0.0-0 || ^15.0.0 || ^16.0.0"   ← Next 16 OK
next-auth@4.24.15        peerDependencies.next: "^12.2.5 || ^13 || ^14 || ^15 || ^16"
```

Auth.js v5 —la versión pensada para App Router, que es la que necesitamos— **sigue en beta**, con
`beta.32` publicada hace un mes. Su rango de peers acepta Next 16 sin trampas. La v4 estable existe
pero su modelo es Pages Router; usarla en App Router es remar contra la corriente.

Alternativa estable verificada: `better-auth@1.7.1`, con peers `next: ^14 || ^15 || ^16`,
`react: ^18 || ^19`, `prisma: ^5 || ^6 || ^7`. Es estable en 1.x y cubre exactamente el caso.

Esto es un punto real en contra de la Opción A **tal como está escrita en el brief**, y se aborda con
una mitigación concreta en §7 (R-2).

### 2.3 Prisma 7 + Next 16

```
prisma / @prisma/client  7.9.1
engines.node: "^20.19 || ^22.12 || >=24.0"     ← Node 20.19.4 pasa, con 0.0.4 de margen
```

Prisma 7 es **"Rust-free" y exige driver adapters**: para Postgres se usa `@prisma/adapter-pg` + `pg`.
No hay binarios nativos que compilar, lo que simplifica el deploy en Vercel. Existen reportes de
fricción entre Prisma 7 y Turbopack (bundler por defecto de Next 16); Next 16 mantiene la salida de
emergencia documentada `next dev --webpack` / `next build --webpack`. Ver riesgo R-3.

### 2.4 Next.js 16 — hechos del release oficial que condicionan el diseño

Del anuncio oficial de Next.js 16 (nextjs.org/blog/next-16) y del registro npm (`next@16.3.1`,
`engines.node: ">=20.9.0"`):

- **Turbopack es el bundler por defecto**; `--webpack` sigue disponible como opt-out.
- **`middleware.ts` pasa a llamarse `proxy.ts`** y corre en runtime Node. `middleware.ts` está
  deprecado. → El guardia de `/admin` se escribe en `proxy.ts`.
- **Nuevas APIs de caché**, decisivas para §5 (ver §8):
  - `revalidateTag(tag, profile)` ahora **exige** un perfil `cacheLife` como segundo argumento; la
    forma de un solo argumento está deprecada.
  - **`updateTag(tag)`** — nueva, solo para Server Actions, con semántica **read-your-writes**:
    invalida y relee en la misma request.
  - `"use cache"` + `cacheTag()` + `cacheLife()` bajo el flag `cacheComponents: true`.
  - `experimental.ppr` y `experimental.dynamicIO` fueron **eliminados** (dynamicIO → `cacheComponents`).
- **`next lint` fue eliminado**: ESLint se invoca directo. Afecta el setup de §2 (ESLint + Prettier + Husky).
- `next/image`: `images.domains` deprecado en favor de `remotePatterns`; **`src` local con query string
  ahora exige `images.localPatterns`** — relevante para servir uploads locales en desarrollo (R-5).

---

## 3. Opciones evaluadas

### Opción A — Stack custom (Postgres + Prisma + Auth.js + Zod + React Hook Form)

Base de datos Postgres modelada con Prisma. Panel `/admin` construido a mano con App Router, Server
Actions, React Hook Form y shadcn/ui. Validación con esquemas Zod compartidos entre cliente y servidor.
Autenticación de un solo administrador. Adaptador de storage propio detrás de una interfaz TypeScript.

**Lo que hay que construir de verdad** (esto es lo que cuesta, dicho sin adornos):

- Login, sesión, cierre de sesión, guardia de rutas en `proxy.ts` + verificación en cada Server Action.
- 4 formularios de singleton (Hero, Sobre Mí, Contacto, Configuración).
- 3 CRUD con listado, creación, edición, borrado y **reordenamiento** (Experiencia, Proyectos, Skills).
- Sub-listas ordenables anidadas: logros de experiencia, CTAs del hero, links sociales, galería de
  proyecto, skills dentro de categoría.
- Gestor de medios: subida, preview antes de guardar, reemplazo, borrado, selector reutilizable.
- Editor markdown con vista previa (el brief autoriza markdown en vez de rich text: **esto elimina el
  costo más alto de la opción**, que sería construir/integrar un editor rich text serio).
- Estados de carga, estados vacíos, toasts de éxito/error, manejo explícito de errores.

**Lo que sale gratis:** cero acoplamiento a un segundo framework; Next, React, Prisma y Tailwind se
actualizan cuando el dueño quiera; el panel se ve exactamente como se diseñe; el esquema de datos es un
archivo `schema.prisma` legible de cabo a rabo; el bundle público no carga nada del admin.

### Opción B — Payload CMS 3 embebido

`payload@3.88.0` + `@payloadcms/next` + `@payloadcms/db-postgres` + `@payloadcms/richtext-lexical` +
`@payloadcms/plugin-cloud-storage`, dentro del mismo proyecto Next (grupo de rutas `(payload)`), con
Next fijado en 16.3.x. El frontend público sigue 100% custom y consume el contenido por la Local API
(consulta directa a la base desde RSC, sin salto HTTP).

**Lo que sale gratis y es mucho:** panel completo, autenticación, colecciones y globals, media library
con upload/preview/reemplazo, ordenamiento drag & drop en listados, editor Lexical, versionado y
borradores, control de acceso, admin en español, tipos TypeScript generados, plugin SEO oficial. Todos
los requisitos de §5 tienen respuesta nativa.

**Lo que cuesta, dicho sin adornos:**

- **Ventana de versiones de Next** (§2.1). El dueño pierde la libertad de actualizar Next.
- **Pin exacto entre paquetes** (`payload: "3.88.0"` como peer): los ~8 paquetes `@payloadcms/*` suben
  en bloque, siempre.
- **Payload 4.0 con breaking changes anunciado**, bajo el nuevo dueño (Figma), con el precedente de la
  reescritura 2 → 3.
- **Cloudinary no tiene adaptador oficial**; para cumplir §3 con Cloudinary hay que escribir un adaptador
  o restringirse a Vercel Blob.
- **Techo de personalización del panel**: se tematiza por variables CSS y se inyectan componentes, pero
  el lenguaje visual base es el de Payload. (Nota justa: §1 dice que `/admin` debe priorizar usabilidad
  sobre estética nórdica, así que esto **no incumple** el brief.)
- **Superficie de depuración ajena**: cuando algo falla, se depura un framework que no escribimos, con
  un issue abierto ya identificado en el camino exacto Next 16 + Turbopack + build de producción (#15429).
- Peso de build y tamaño de función serverless mayores en las rutas del admin.

---

## 4. Matriz de decisión

Los cuatro criterios son los de §2 del brief. Los pesos son **míos y los justifico**, porque el brief
los enumera sin ponderar y una matriz sin pesos explicados es una matriz amañada.

| Criterio | Peso | Justificación del peso |
|---|---|---|
| Mantenibilidad a largo plazo por una sola persona | **35%** | Es el único costo **recurrente** y recae siempre en la misma persona, durante años. Los demás se pagan una vez. |
| Tiempo de desarrollo | **25%** | Costo real, pero **de una sola vez**, y el brief **no fija fecha límite**; además la Fase 2 ya tiene un agente dedicado. Si hubiera deadline duro, este peso subiría (ver §6). |
| Costo de hosting | **25%** | Restricción económica dura para un proyecto personal: tiene que caber en tiers gratuitos/baratos y no degradarse con el tiempo. |
| Extensibilidad a nuevos tipos de sección | **15%** | Peso bajo **por la escala del dominio (§1.2)**: 7 secciones cerradas y quizá una sección nueva cada 1–2 años. Optimizar fuerte por esto sería optimizar para un problema que casi no ocurre. |

### 4.1 Puntuación con justificación por celda (1–5)

| Criterio | A | Justificación de A | B | Justificación de B |
|---|:--:|---|:--:|---|
| **Mantenibilidad (35%)** | **4** | La superficie de dependencias es corta y aburrida: Next, React, Prisma, Zod, RHF, Tailwind. Ninguna condiciona a otra. Se puede saltar de Next 16 a 17 el día que salga. En contra: el dueño es responsable de ~3.000 líneas de panel, y la pieza de auth canónica está en beta (§2.2, mitigado en R-2). | **3** | A favor y es real: Payload 3.x lleva ~2 años (3.0 en 2024-11 → 3.88 en 2026-08) sin ruptura mayor, y hay casi nada de código propio que mantener. En contra, y es lo que baja la nota: ventana de Next impuesta desde fuera, pin exacto en 8 paquetes, Payload 4.0 con breaking changes anunciado, y roadmap ahora subordinado a la estrategia de Figma Sites. |
| **Tiempo de desarrollo (25%)** | **3** | Hay que construir panel, auth, medios y reordenamiento. Estimación honesta: 4–6 jornadas enfocadas. El brief autoriza markdown en vez de rich text, lo que borra el ítem más caro; y 4 de las 7 secciones son singletons, o sea un formulario plano cada una. | **5** | Ganador claro y sin discusión: el 90% de lo anterior es configuración declarativa. Estimación honesta: ~1 jornada de config + medio día de tematizado + medio día de adaptador Cloudinary si se exige Cloudinary. |
| **Costo de hosting (25%)** | **4** | Vercel Hobby + un Postgres externo. Funciones pequeñas, builds rápidos, arranques en frío bajos. El adaptador de storage permite empezar en el tier gratuito de Cloudinary o Vercel Blob. Requiere pooling de conexiones en serverless (R-4). | **3,5** | Mismo Vercel y mismo Postgres: en dinero, prácticamente empate, y Payload es MIT autohospedable. Baja medio punto por bulto: build más pesado, funciones más grandes y arranques en frío peores en `/admin`. Es un panel de uso esporádico, así que el impacto real es acotado — pero existe. |
| **Extensibilidad (15%)** | **3** | Sección nueva = modelo + migración + esquema Zod + formulario + ruta de listado. Todo mecánico y con patrón copiable, pero es trabajo de verdad: medio día por sección. | **5** | Ganador claro: una colección o global nueva son ~20 líneas de config y el panel aparece solo, con validación, tipos y ordenamiento incluidos. |

### 4.2 Totales

| Opción | Cálculo | Total |
|---|---|:--:|
| **A — Custom** | 0,35·4 + 0,25·3 + 0,25·4 + 0,15·3 | **3,60** |
| **B — Payload** | 0,35·3 + 0,25·5 + 0,25·3,5 + 0,15·5 | **3,93** |

**Con estos pesos, B gana.** Lo dejo escrito tal cual, sin maquillarlo: **la Opción B es superior en
dos de los cuatro criterios del brief, y por márgenes amplios.** Cualquier documento que pretenda lo
contrario está mintiendo.

---

## 5. Decisión

> ## Se elige la **Opción A — stack custom (PostgreSQL + Prisma + Auth.js + Zod + React Hook Form)**.

La matriz favorece a B por 0,33 puntos. Elijo A igualmente, y la razón por la que un número no manda
aquí es que la matriz **puntúa los criterios pero no captura una asimetría estructural** entre las dos
opciones. Tres argumentos sostienen la decisión:

### 5.1 El valor de Payload escala con el problema; su costo, no

El apalancamiento de un CMS crece con el volumen de contenido, la cantidad de editores, los idiomas,
los flujos de aprobación y la frecuencia de publicación. Este proyecto está en el **extremo inferior de
las cinco variables a la vez** (§1.2): 4 singletons, ~27 registros, 1 editor técnico, 1 idioma, cero
workflows. En cambio, el costo de acoplamiento de Payload —ventana de versiones de Next, upgrades en
bloque, la migración a Payload 4 que ya está anunciada— es **fijo: se paga igual con 27 registros que
con 27.000**. Estamos en el régimen exacto donde el overhead del framework supera a su palanca.

### 5.2 La ventana de versiones de Next es una hipoteca sobre la autonomía del dueño

Esto no es una preocupación teórica: es un hecho verificado en §2.1. Payload declara ventanas exactas
(`>=16.2.6 <17.0.0`) y ya abandonó permanentemente la banda 15.5–16.1.x — que es justo donde vive el
sitio actual. Para un sitio público que debe estar vivo, **no poder tomar un parche de seguridad de Next
hasta que un tercero lo habilite es un riesgo de disponibilidad y seguridad, no una molestia de DX**. La
Opción A no tiene ese acoplamiento: Next, Prisma y React se actualizan de forma independiente.

### 5.3 El dueño es ingeniero, y el costo dominante de A es el que menos duele aquí

La debilidad de A es el tiempo de construcción. Pero (a) **el brief no fija fecha límite**, (b) la Fase 2
ya tiene un agente dedicado exclusivamente a esto, y (c) el cuello de botella humano real es *revisar*,
no *escribir*. Y revisar 7 formularios explícitos de RHF+Zod es más barato, para un ingeniero
fullstack, que auditar la superficie de configuración de un framework nuevo. La debilidad de B, en
cambio, es la que sí duele con el tiempo: es el mismo ingeniero, solo, dentro de dos años, frente a una
migración mayor que no eligió.

**Efecto secundario, no criterio:** el panel custom es en sí una pieza de portfolio; un `payload.config.ts`
no lo es. No puntúo esto en la matriz porque el brief no lo pide, pero sería deshonesto no mencionarlo.

---

## 6. Condiciones que invertirían esta decisión

Un ADR sin condiciones de reversión es una opinión. Estas son explícitas y verificables. **Si el humano
confirma cualquiera de las tres en la revisión de Fase 1, se cambia a la Opción B sin discusión**, y esta
decisión pasa a estado *Superseded*:

1. **Existe un plazo duro de menos de una semana** para tener el panel operativo. B gana por goleada.
2. **El dueño declara que no quiere ser responsable del código del panel** (prefiere depender de un
   proveedor a mantener 3.000 líneas propias). B gana.
3. **El roadmap contempla que el sitio crezca a CMS de verdad**: blog con decenas de posts, múltiples
   idiomas, otros editores, borradores y flujo de aprobación. B gana, y por bastante.

**Configuración exacta de B si se activa la reversión** (ya verificada, para que nadie la investigue de
nuevo): `next@16.3.x` (nunca 16.0.x–16.1.x) + `payload@3.88.0` + `@payloadcms/next@3.88.0` +
`@payloadcms/db-postgres@3.88.0` + `@payloadcms/richtext-lexical@3.88.0` +
`@payloadcms/storage-vercel-blob@3.88.0`, con React 19.2.x y Node ≥ 20.9. El modelo de datos de
`docs/data-model.md` se traduce entonces a `collections` + `globals` prácticamente 1:1; el diseño está
hecho para soportar esa traducción.

---

## 7. Consecuencias

### 7.1 Lo que se vuelve fácil

- **Actualizar cualquier dependencia sin permiso de nadie.** Next 17 el día que salga.
- **Diseñar el panel** exactamente como pide §1 (dashboard limpio, compartiendo tokens con el sitio).
- **Testear.** Server Actions y esquemas Zod son unidades puras: Vitest sin montar un CMS. Playwright
  golpea selectores propios y estables, no el DOM interno de un tercero.
- **Leer el modelo de datos.** Un `schema.prisma` de ~200 líneas es la documentación viva del dominio.
- **Rendimiento del sitio público.** El bundle del admin no toca las rutas públicas; el objetivo
  Lighthouse ≥ 90 depende solo de nuestro propio código.
- **Compartir validación** cliente/servidor con un único esquema Zod por entidad (§6 del brief).

### 7.2 Lo que se vuelve difícil

- **Todo formulario nuevo es trabajo manual.** No hay panel que se genere solo.
- **Los medios son responsabilidad nuestra**: subida, preview, reemplazo, borrado, huérfanos, y la
  coherencia entre el registro en base y el archivo en el proveedor.
- **El reordenamiento hay que implementarlo** (contrato en `docs/data-model.md` §7).
- **La autenticación es nuestra**, con todo lo aburrido que implica: hashing, expiración, rotación,
  CSRF, rate limiting de login.
- **Sin versionado ni borradores.** Si el dueño rompe un texto, no hay historial. Se acepta a
  conciencia; el campo `isPublished` da un paliativo (despublicar en vez de borrar).

### 7.3 Deuda técnica que aceptamos a conciencia

| # | Deuda | Por qué se acepta | Cuándo se paga |
|---|---|---|---|
| D-1 | Sin historial de versiones del contenido | §5 no lo pide; el respaldo lógico de Postgres cubre el desastre | Solo si el dueño lo pide |
| D-2 | `next-auth` v5 fijado en una beta | Es la ruta canónica de Auth.js para App Router; el escape está documentado (R-2) | Al salir 5.0.0 estable |
| D-3 | Markdown en vez de rich text WYSIWYG | Autorizado explícitamente por §5; ahorra el ítem más caro del panel | Si el dueño pide WYSIWYG |
| D-4 | Cambiar de proveedor de storage no migra archivos ya subidos | Cambio raro y de una sola vez | Script `media:migrate` cuando toque |
| D-5 | Sin caché de aplicación (Redis) | La caché de Next basta a esta escala | Nunca, previsiblemente |
| D-6 | Drag & drop de reordenamiento diferido a mejora opcional | §5 acepta explícitamente "drag & drop **o** control de orden" | Cuando el resto esté verde |

---

## 8. Riesgos y mitigación concreta

| # | Riesgo | Prob. | Impacto | Mitigación **concreta** |
|---|---|:--:|:--:|---|
| **R-1** | **Subestimar el tiempo del panel** y comerse la Fase 3 | Media | Alto | Un único componente `<SectionForm>` genérico parametrizado por esquema Zod, reutilizado por las 7 secciones. Orden de construcción obligatorio: auth → un CRUD completo (Experiencia) como plantilla → replicar. Los 4 singletons son el mismo formulario plano tres veces más. |
| **R-2** | **`next-auth` v5 sigue en beta** (verificado: `5.0.0-beta.32`) y publica cambios sin previo aviso | Media | Alto | (1) Fijar la versión **exacta** `5.0.0-beta.32` en `package.json`, sin `^`. (2) Aislar TODO el contacto con la librería en `src/lib/auth/` exponiendo solo `getSession()`, `requireAdmin()`, `signIn()`, `signOut()` — ningún otro archivo importa `next-auth`. (3) Usar **provider Credentials con estrategia de sesión JWT**: Credentials no es compatible con sesiones en base de datos, así que **no se instalan las tablas de adaptador de Auth.js** (dato crítico para `backend-engineer`). (4) Escape documentado: `better-auth@1.7.1` (estable, peers `next ^16` / `react ^19` / `prisma ^7`); con el aislamiento de (2), el cambio toca ~4 archivos. |
| **R-3** | **Fricción Prisma 7 + Turbopack** (bundler por defecto de Next 16) | Media | Medio | Prisma 7 es Rust-free y usa `@prisma/adapter-pg`, lo que ya elimina los binarios nativos que causaban la mayoría de los fallos. Cliente instanciado en un singleton `src/lib/db.ts` con `globalThis` en dev. Salida de emergencia documentada y oficial: `next build --webpack` / `next dev --webpack`. **`backend-engineer` debe validar `pnpm build` con Turbopack como primera tarea de la Fase 2**, antes de escribir el panel. |
| **R-4** | **Agotamiento del pool de conexiones** de Postgres desde funciones serverless | Media | Alto | En producción, `DATABASE_URL` debe apuntar a un pooler (PgBouncer en modo transaction, pooler de Neon/Supabase) con `connection_limit=1` en la query string. En Docker local, conexión directa. Documentado en `.env.example` con las dos formas. |
| **R-5** | Las imágenes locales de desarrollo no cargan en `next/image` | Media | Bajo | Next 16 exige `images.localPatterns` para `src` locales con query string, y `remotePatterns` para el proveedor de producción. `next.config.ts` declara ambos desde el día 1: `localPatterns` para `/uploads/**` y `remotePatterns` para Cloudinary y Vercel Blob. |
| **R-6** | Archivos huérfanos: se borra el registro y el binario queda, o al revés | Alta | Bajo | `MediaAsset` nunca se borra en cascada: las FKs que apuntan a él son `onDelete: SetNull`. El borrado es explícito desde el gestor de medios, y avisa cuántas entidades lo referencian antes de confirmar. La escritura sigue el orden **subir al proveedor → crear fila**; el borrado, **borrar fila → borrar del proveedor** (un huérfano en el proveedor es barato; una fila apuntando a la nada rompe el sitio). |
| **R-7** | Fuerza bruta contra `/admin/login` | Media | Alto | Contraseña con hash `bcryptjs` (JS puro, sin binarios nativos en Vercel), coste 12. `AdminUser.failedLoginCount` + `lockedUntil`: 5 intentos fallidos → bloqueo 15 min. Comparación en tiempo constante y mensaje de error genérico (nunca "ese email no existe"). Cookie de sesión `httpOnly` + `secure` + `sameSite=lax`. |
| **R-8** | Una ruta de `/admin` queda sin proteger por olvido | Media | Crítico | Defensa en dos capas: (1) `proxy.ts` (ex `middleware.ts`, runtime Node en Next 16) rechaza todo `/admin/:path*` salvo `/admin/login`; (2) **cada Server Action llama `requireAdmin()` como primera línea, sin excepción** — el proxy solo protege navegación, no invocaciones de acción. Un test E2E de Playwright verifica que `/admin/*` sin sesión redirige a login. |
| **R-9** | El contenido migrado se desvía de la fuente original | Media | Alto | El seed lee **solo** de `content-source/` (entregable de `content-researcher`) y del CV; nunca se transcribe a mano dentro del código del panel. `qa-tester` compara base contra `content-source/` (DoD §7). |
| **R-10** | Lighthouse < 90 por el peso de las animaciones nórdicas | Media | Medio | La estrategia de caché (§9) sirve HTML estático desde CDN. Framer Motion solo en componentes cliente hoja, nunca en layouts. `next/image` con `sizes` explícito y `priority` únicamente en el LCP del hero. Presupuesto de rendimiento verificado por `qa-tester` en Fase 3, no al final. |

---

## 9. Estrategia de revalidación de datos

**Requisito (§5):** *"Todo cambio se refleja en el sitio público sin redeploy manual"*.
**Restricción (§7):** Lighthouse ≥ 90 en la home.

### 9.1 Opciones consideradas

| Estrategia | Efecto en el requisito | Costo en rendimiento | Veredicto |
|---|---|---|---|
| **Fetch en cliente** (`useEffect` / SWR) | Cumple | **Inaceptable**: el contenido no está en el HTML → destruye SEO y LCP, y agrega CLS. La home de un portfolio *es* su contenido. | **Descartada** |
| **SSR dinámico puro** (`dynamic = "force-dynamic"`) | Cumple, consistencia perfecta | Cada visita ejecuta función serverless + viaje a Postgres. TTFB de 200–600 ms en frío, y peor con un pooler de por medio. Castiga LCP y Speed Index justo donde Lighthouse mide. | **Descartada** |
| **ISR temporal a secas** (`export const revalidate = 60`) | Cumple **a medias**: hasta 60 s de desfase; el dueño guarda y no ve el cambio | Excelente | **Descartada como estrategia principal; se conserva como red de seguridad** |
| **Renderizado cacheado + invalidación por tags disparada desde el panel** | **Cumple de forma exacta e inmediata** | Excelente: HTML servido desde CDN, cero consultas en la ruta caliente | **ELEGIDA** |

### 9.2 Estrategia elegida

> **⚠️ CORRECCIÓN (2026-08-21, tras la Fase 2).** Esta sección afirmaba más abajo que hay que llamar
> `revalidateTag(tag, 'max')` *"siempre con el segundo argumento"*. **Es falso y hace lo contrario de
> lo que se busca.** `backend-engineer` lo verificó leyendo `next/dist/server/revalidation-utils.js`:
> el perfil se traduce a `{ expire: cacheLife.expire }`, y el `expire` del perfil `'max'` es *nunca*,
> de modo que `revalidateTag(tag, 'max')` **no invalida nada**. Se comprobó en caliente: con `'max'`
> la home seguía sirviendo HTML viejo. La implementación usa `revalidateTag(tag, { expire: 0 })` en
> `src/app/api/revalidate/route.ts`, y `updateTag()` dentro de las Server Actions, que sí es correcto.
> El resto de la estrategia de esta sección se mantiene válido y así se implementó.

**Render estático/cacheado de las rutas públicas + invalidación explícita por tags emitida desde cada
Server Action del panel.** El sitio público se sirve como HTML pre-renderizado desde el CDN de Vercel;
Postgres solo se consulta cuando un tag fue invalidado. Guardar en `/admin` invalida los tags afectados
y la siguiente request del sitio público ya trae el contenido nuevo — sin redeploy, sin espera.

**Tags canónicos** (única fuente de verdad; `backend-engineer` los centraliza en `src/lib/cache-tags.ts`):

```
hero            about           experience        projects
project:<slug>  skills          contact           settings         media
```

**Mecánica en Next 16** — las APIs cambiaron en esta versión y hay que usar las nuevas (§2.4):

- **Lectura**: cada función de la capa de datos (`src/server/queries/*.ts`) marca su resultado con el
  tag correspondiente. Vía primaria: `cacheComponents: true` en `next.config.ts` + directiva
  `"use cache"` + `cacheTag('projects')` + `cacheLife('max')`.
- **Escritura**: **`updateTag('projects')`** dentro de la Server Action. Es la API nueva de Next 16,
  exclusiva de Server Actions, con semántica **read-your-writes**: el dueño ve su cambio reflejado en la
  misma request, que es exactamente el "guardado inmediato con feedback visual" que pide §5.
  `revalidateTag(tag, 'max')` queda para invalidaciones fuera de una acción, y **siempre con el segundo
  argumento** — la forma de un solo argumento está deprecada en Next 16.
- **Red de seguridad**: `export const revalidate = 3600` a nivel de ruta pública. Si alguna vez se
  pierde una invalidación por un bug, el desfase máximo es una hora en lugar de ser permanente.
- **Reglas de invalidación**:

  | Acción en el panel | Tags a invalidar |
  |---|---|
  | Guardar Hero / Sobre Mí / Contacto | `hero` / `about` / `contact` |
  | Guardar Configuración del sitio (SEO, CV, tema) | `settings` **y** `hero` (el CTA del CV se resuelve por settings) |
  | Crear / editar / borrar / reordenar Experiencia | `experience` |
  | Crear / editar / borrar / reordenar Proyecto | `projects` **y** `project:<slug>` (y el slug viejo si cambió) |
  | Crear / editar / borrar / reordenar Skill o Categoría | `skills` |
  | Subir / reemplazar / borrar un medio | `media` **+ el tag de cada sección que lo referencia** |

**Plan B declarado**: `cacheComponents` es reciente en Next 16. Si `backend-engineer` encuentra
fricción real (por ejemplo con Prisma 7 dentro de `"use cache"`), la alternativa es envolver las
consultas en el helper de caché de datos por tags de Next y seguir invalidando con
`revalidateTag(tag, 'max')` desde las acciones. **El contrato de tags de arriba no cambia en ninguno de
los dos caminos**, que es precisamente por qué se centraliza en `src/lib/cache-tags.ts`. La elección
final de API se confirma contra la documentación vigente al implementar; ver §11, incertidumbre I-2.

**Por qué esto sostiene Lighthouse ≥ 90:** la home sirve HTML ya renderizado desde el CDN. TTFB de
CDN, LCP dominado por la imagen del hero (`next/image` con `priority`), cero consultas a base en la
ruta caliente y cero JavaScript de obtención de datos en el cliente. Es el techo de rendimiento
alcanzable en Next para contenido dinámico.

**Rutas excluidas de la caché, a propósito:** todo `/admin/**` es dinámico y `no-store` — el panel
jamás debe servir contenido cacheado; y la ruta `/api/cv` es una redirección dinámica al asset vigente.

---

## 10. Arquitectura resultante (contrato para `backend-engineer`)

### 10.1 Capas

```
app/(public)/…        → Server Components. Leen SOLO de src/server/queries/*.
                        Nunca importan Prisma directamente.
app/admin/…           → Panel. Layout con requireAdmin(). Client Components para
                        formularios (RHF), Server Actions para escribir.
app/api/cv            → Redirección dinámica al MediaAsset del CV vigente.
                        Así reemplazar el CV no obliga a editar ningún enlace.
app/api/media/[...]   → Solo en desarrollo: sirve archivos del filesystem local.
proxy.ts              → Guardia de /admin (ex middleware.ts; runtime Node en Next 16).

src/server/queries/   → Lecturas. Cacheadas y etiquetadas. Nada de escritura.
src/server/actions/   → Server Actions. requireAdmin() → Zod.parse → Prisma →
                        updateTag(...) → retorno tipado { ok } | { error }.
src/lib/schemas/      → Esquemas Zod. ÚNICA fuente de validación, compartida
                        entre el formulario cliente y la acción servidor.
src/lib/storage/      → Adaptador de storage (interfaz en docs/data-model.md §8).
src/lib/auth/         → Único punto de contacto con next-auth (ver R-2).
src/lib/cache-tags.ts → Tags canónicos y helpers de invalidación.
src/lib/db.ts         → Singleton de PrismaClient con @prisma/adapter-pg.
prisma/schema.prisma  → Esquema. Ver docs/data-model.md §4.
prisma/seed.ts        → Lee content-source/. Idempotente (upsert por clave natural).
```

**Regla de oro:** una Server Action jamás confía en el cliente. El orden es siempre
`requireAdmin()` → `schema.parse()` → escritura → invalidación de tags. Sin excepciones.

### 10.2 Stack final con versiones verificadas

| Pieza | Versión | Estado de verificación |
|---|---|---|
| Node | 20.19.4 (fijar en `.nvmrc`) | ✅ Cumple Next ≥20.9 y Prisma `^20.19`. **No bajar.** |
| next | `16.3.1` | ✅ Última estable; Node ≥20.9; Turbopack por defecto |
| react / react-dom | `19.2.x` | ✅ |
| typescript | `^5.9` | ✅ Next 16 exige ≥5.1 |
| tailwindcss | `^4` | ✅ Continuidad con el sitio actual |
| prisma / @prisma/client | `7.9.x` | ✅ Rust-free; exige `@prisma/adapter-pg` + `pg` |
| next-auth | `5.0.0-beta.32` **exacta** | ⚠️ Beta. Aislada tras `src/lib/auth/`. Ver R-2 |
| zod | `^4` | ⚠️ Confirmar la última estable al instalar (I-3) |
| react-hook-form + @hookform/resolvers | `^7` | ✅ |
| bcryptjs | `^3` | ✅ JS puro: sin binarios nativos en Vercel |
| shadcn/ui + Radix | vigente | ✅ Recomendado por §2 para el panel |
| framer-motion | `^12` | ✅ Solo en el sitio público |
| vitest / @playwright/test | vigentes | ✅ Exigidos por DoD §7 |
| eslint + prettier + husky | vigentes | ⚠️ `next lint` fue **eliminado** en Next 16: invocar ESLint directo |
| PostgreSQL | 16 (Docker) | ✅ Sin extensiones propietarias |

### 10.3 Variables de entorno (para `.env.example`)

```
DATABASE_URL              # dev: postgresql://postgres:postgres@localhost:5432/portfolio
                          # prod: URL del pooler + ?connection_limit=1&pgbouncer=true   (R-4)
AUTH_SECRET               # openssl rand -base64 32
AUTH_URL                  # http://localhost:3000 | https://<dominio>
NEXT_PUBLIC_SITE_URL      # usado en metadatos, canonical y OG

STORAGE_DRIVER            # local | vercel-blob | cloudinary        ← el interruptor de §3
STORAGE_LOCAL_DIR         # ./public/uploads        (solo driver local)
STORAGE_PUBLIC_BASE_URL   # /uploads                (solo driver local)
BLOB_READ_WRITE_TOKEN     # solo driver vercel-blob
CLOUDINARY_CLOUD_NAME     # solo driver cloudinary
CLOUDINARY_API_KEY        # solo driver cloudinary
CLOUDINARY_API_SECRET     # solo driver cloudinary

SEED_ADMIN_EMAIL          # usuario inicial del panel
SEED_ADMIN_PASSWORD       # solo para el seed; se cambia al primer login
```

Ningún secreto se commitea. `.env.example` documenta todas las claves con valores falsos (§6).

---

## 11. Supuestos e incertidumbres declaradas

Declarados, no disfrazados de hechos. **Los marcados con ⚠️ requieren confirmación humana antes de que
arranque la Fase 2.**

| # | Supuesto / incertidumbre | Impacto si es falso |
|---|---|---|
| ⚠️ **S-1** | **No existe fecha límite dura.** Es la base del peso de 25% asignado a "tiempo de desarrollo" (§4). | Si hay deadline de días, **la decisión se invierte a la Opción B** (§6, condición 1). |
| ⚠️ **S-2** | **El dueño acepta ser responsable del código del panel**, incluidas sus futuras correcciones. | Si prefiere depender de un proveedor, **se invierte a B** (§6, condición 2). |
| ⚠️ **S-3** | **El alcance se queda en portfolio**: sin blog, sin multi-idioma, sin segundo editor en el horizonte previsible. | Si hay blog o i18n en el roadmap, **se invierte a B** (§6, condición 3). |
| ⚠️ **S-4** | **Markdown es aceptable** para "Sobre Mí" y el detalle de proyectos, con vista previa en vivo (§5 lo autoriza: *"texto enriquecido (o markdown)"*). | Si exige WYSIWYG, hay que sumar Tiptap/Lexical: +1 a 2 jornadas. |
| ⚠️ **S-5** | **Vercel Blob o Cloudinary, indistinto**, para producción. Cloudinary ya se usa en el sitio actual, así que se asume Cloudinary como destino probable. | Ninguno: el adaptador soporta ambos. Solo hay que saber cuál se implementa primero. |
| ⚠️ **S-6** | **El formulario de contacto público se conserva.** El diseño guarda los mensajes en `ContactMessage` (§5 no pide bandeja de entrada en el panel, así que solo se expone una lista de solo lectura). | Si se elimina el formulario, sobra una tabla. Si se quiere notificación por email, hay que elegir proveedor (Resend/SMTP) — no decidido aquí. |
| **I-1** | El issue #15429 de Payload (config `null` en build de producción con Next 16 + Turbopack) sigue **abierto** y etiquetado `invalid-reproduction`. No pude confirmar si es un bug real o un error de configuración del reportante. | Solo relevante si se invierte a la Opción B. |
| **I-2** | La API exacta de caché de Next 16 (`cacheComponents` + `"use cache"` + `cacheTag` frente al helper clásico de caché de datos) está **verificada en el anuncio oficial de Next 16, pero no probada en este proyecto**. | Ninguno para la arquitectura: el contrato de tags (§9.2) es idéntico en ambos caminos. |
| **I-3** | Las versiones menores exactas de `zod`, `shadcn/ui`, `dnd-kit` y `bcryptjs` no se fijaron: se resuelven al instalar. | Bajo. `backend-engineer` fija las versiones reales en el lockfile. |
| **I-4** | `content-source/` está **vacío** al escribirse este documento: es el entregable paralelo de `content-researcher`. El mapeo del seed (`docs/data-model.md` §9) se diseñó contra los datos reales del sitio actual y define el **contrato de nombres de archivo esperado**. | Si `content-researcher` usa otros nombres o formas, se ajusta el mapeo del seed, no el modelo de datos. |

---

## 12. Fuentes consultadas (2026-08-20)

- [Payload — Support for Next.js 16 with turbopack? (Discussion #14330)](https://github.com/payloadcms/payload/discussions/14330) — declaración oficial del maintainer sobre 3.73.0, Next 16.2.x y la banda 15.5–16.1.x no soportada.
- [Payload — Issue #15429: Config returns null in production build (Next.js 16 + Turbopack RSC)](https://github.com/payloadcms/payload/issues/15429) — abierto.
- [Payload — Release v3.73.0](https://github.com/payloadcms/payload/releases/tag/v3.73.0)
- Registro npm: `@payloadcms/next@3.88.0`, `@payloadcms/ui@3.88.0`, `@payloadcms/db-postgres@3.88.0`, `@payloadcms/richtext-lexical@3.88.0`, `@payloadcms/plugin-cloud-storage@3.88.0`, `payload@3.88.0`, `payload-storage-cloudinary@1.2.1` — `peerDependencies` y `engines`.
- [Figma — Welcoming Payload to the Figma Team (2025-06-17)](https://www.figma.com/blog/payload-joins-figma/)
- [Payload CMS 4.0: what to expect, and what's next](https://beease.fr/en/blog/payload-cms-4-0-what-to-expect-and-whats-next/) — breaking changes anunciados.
- [Next.js 16 — anuncio oficial](https://nextjs.org/blog/next-16) — Turbopack por defecto y `--webpack`, `proxy.ts`, `cacheComponents`, `updateTag()`, `revalidateTag(tag, profile)`, Node 20.9+, eliminación de `next lint`, `images.localPatterns`.
- Registro npm: `next@16.3.1`, `prisma@7.9.1`, `next-auth` (dist-tags `latest=4.24.15`, `beta=5.0.0-beta.32`), `better-auth@1.7.1`.
- [Vercel KB — Build a fullstack app with Next.js 16 and Prisma Postgres](https://vercel.com/kb/guide/nextjs-prisma-postgres)
- Código fuente del sitio actual (solo lectura): `E:/portfolio-ayrton-catri/data/*`, `components/sections/*`, `app/*`.
