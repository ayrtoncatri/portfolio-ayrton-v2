# Reporte de QA — Rediseño del portfolio de Ayrton Catri

**Responsable:** subagente `qa-tester`
**Rama:** `test/qa`
**Contrato verificado:** `PROJECT_BRIEF.md` §5 (requisitos del panel) y §7 (Definition of Done)
**Verdad de contenido:** `docs/decisiones-contenido.md` + `content-source/`

## Bitácora de pasadas

| Pasada | Fecha | Alcance | Estado |
|---|---|---|---|
| 1 | 2026-08-22 | Cobertura completa del DoD §7 | Cerrada. Veredicto: **no aprobado** |

---

## Entorno de la pasada 1

| Ítem | Valor |
|---|---|
| SO | Windows 11 Pro 10.0.26200 |
| Node | 20.19.4 · pnpm 10.13.1 |
| Next.js | 16.3.1 (Turbopack) |
| Base de datos | PostgreSQL en Docker, contenedor `portfolio-ayrton-db`, **puerto 5433** |
| Driver de storage | `local` (`./public/uploads`) |
| Playwright | 1.62.1 con Chromium |
| Línea base heredada | 9 tests unitarios, 3 escenarios E2E |

**No verificable por falta de credenciales** (no se marca ni aprobado ni fallido):
drivers de storage Cloudinary y Vercel Blob, y el envío real de correo con Resend.

---

## Resumen ejecutivo

**Veredicto: NO puede avanzar a `main` todavía.** Hay un hallazgo **bloqueante** que deja tres
páginas públicas devolviendo 500 en producción, más cinco hallazgos **mayores** y un incumplimiento
del propio Definition of Done (Lighthouse móvil). El resto del sistema está sólido y en varios
frentes resiste mejor el escrutinio de lo que los PR anteriores prometían.

### Lo que está listo

- **Seguridad del panel.** Las 13 rutas bajo `/admin` rechazan la navegación sin sesión, las
  Server Actions rechazan la escritura aunque se las invoque por POST directo, y la revalidación
  contra la base corta a una cuenta desactivada aunque su JWT siga vivo. Verificado con `curl`
  saltándose el cliente, no solo desde el navegador.
- **Fidelidad del contenido migrado.** 15 de las 17 decisiones de `docs/decisiones-contenido.md`
  están aplicadas al pie de la letra; las otras dos, a medias. **Ningún texto perdido, ninguna
  fecha cambiada, ningún proyecto faltante** respecto del sitio original.
- **CRUD y reordenamiento.** Alta, lectura, edición, baja y reordenamiento funcionan, y el orden
  sobrevive a una recarga real contra Postgres.
- **Sin redeploy.** Un cambio guardado en el panel aparece en el sitio público en la misma sesión.
- **Validación de servidor.** Rechaza todo lo inválido que se le mandó, incluso esquivando el
  cliente.
- **Reemplazo del CV sin huérfanos.** Tras varias sustituciones queda un solo archivo en disco y
  una sola fila en la base.
- **Accesibilidad del sitio público.** 0 violaciones de axe en las 7 rutas, Lighthouse 100,
  jerarquía de encabezados correcta, zoom no bloqueado, foco visible y navegación por teclado.
- **Lighthouse de escritorio:** 95 / 99 / 99 en rendimiento, 100 en accesibilidad y 100 en SEO.

### Lo que está roto

| | Hallazgo | Efecto |
|---|---|---|
| Bloqueante | **QA-001** | Las 3 páginas de detalle de proyecto responden **500** cuando la ISR de 1 h caduca y la caché de datos (1 año) sigue viva. Reproducido con el servidor en marcha, no inferido. Por lo mismo, el segundo `pnpm build` seguido falla. |
| Mayor | **QA-015** | Scroll horizontal en `/` y `/proyectos` en **todos los móviles** (320–479 px). |
| Mayor | **QA-004** | La home descarga el CV entero (271 KB) dos veces por visita: el 47% del peso de la página. |
| Mayor | **QA-012** | Publicar un proyecto sin portada falla **en silencio**: ni toast ni mensaje. |
| Mayor | **QA-016** | El botón principal de dos pantallas del panel usa un token de color inexistente: contraste 1,94:1. |
| Mayor | **QA-009** | No existen `robots.txt` ni `sitemap.xml`. |
| — | **Lighthouse móvil: 76 de mediana** en rendimiento, contra el ≥ 90 que exige el §7. |

### Lo que quedó sin verificar, y por qué

- **Cloudinary y Vercel Blob:** no hay credenciales en el entorno. Solo se ejercitó el driver
  `local`.
- **Envío real de Resend:** mismo motivo.
- **Todo el módulo de medios contra el build de producción:** la fábrica de storage prohíbe el
  driver `local` con `NODE_ENV=production` a propósito (QA-014). Verificado solo contra `pnpm dev`.
- **Edición de los formularios de Sobre Mí, Contacto y Configuración (salvo el CV), y el
  reordenamiento de Proyectos y de categorías de skills:** se priorizó cubrir un caso de cada
  *tipo* de entidad, que es lo que exige el §7. Comparten primitivas con lo que sí se probó, pero
  eso es un argumento, no una prueba.
- **El campo `technologies` de Tensalud contra el repositorio real de GitHub**, pendiente que el
  propio D15 dejó abierto.

### Cifras de la pasada

| | |
|---|---|
| Escenarios E2E ejecutados | **112** (92 aprobados · 3 fallos esperados de defectos documentados · 0 fallos inesperados · 17 saltados con motivo) |
| Tests unitarios | **112** (todos en verde) |
| Corridas de Lighthouse | 6 (3 escritorio + 3 móvil) sobre build de producción |
| Pantallas auditadas con axe-core | 20 |
| Rutas verificadas sin sesión | 16 |
| Hallazgos | 18: **1 bloqueante**, 5 mayores, 11 menores, 1 no verificable |
| Estado de la base al terminar | idéntico al de partida, 0 residuos |

---

## Hallazgos

Severidades: **bloqueante** (impide desplegar o rompe una función central) ·
**mayor** (funcionalidad incorrecta con impacto en el usuario) · **menor** (defecto acotado
o con workaround) · **cosmético**.

### QA-001 — Las páginas de detalle de proyecto devuelven 500 con la caché de datos caliente, y el build falla por lo mismo

| | |
|---|---|
| **Severidad** | **Bloqueante** |
| **Archivo** | `src/app/(public)/proyectos/[slug]/page.tsx:64` y `src/server/queries/projects.ts` |
| **Estado** | Reproducido 3 de 3 veces en build y 3 de 3 en tiempo de ejecución |

**Causa raíz.** `getProyectoPorSlug()` envuelve la consulta de Prisma en `unstable_cache`, que
**serializa a JSON** el valor cacheado. En un *miss* devuelve el objeto vivo de Prisma, donde
`publishedAt` es un `Date`; en un *hit* devuelve el objeto deserializado, donde `publishedAt` es
un **`string` ISO**. TypeScript lo sigue tipando como `Date` —por eso `pnpm typecheck` pasa en
verde y el defecto es invisible al análisis estático— pero en ejecución `.toISOString()` no
existe sobre un string.

Comprobado leyendo la caché en disco. Las entradas de `unstable_cache` viven en
`.next/cache/fetch-cache` como JSON plano, y su caducidad **es de un año**:

```json
{"kind":"FETCH","data":{"body":"{\"id\":\"cmt2v2mpq...\",\"title\":\"Tensalud Web\",...}"},
 "revalidate":31536000,"tags":["projects","project:tensalud-web","media"]}
```

Ahí está el desajuste que lo dispara: **la página caduca en 1 hora (`revalidate = 3600`) y el
dato que consume caduca en 1 año.** En cuanto la página se regenera con la caché de datos aún
vigente, `generateMetadata` recibe un string y lanza.

#### Reproducción A — el build falla en su segunda ejecución

```bash
rm -rf .next
pnpm build      # 1ra ejecución: verde, 30 rutas
pnpm build      # 2da ejecución, sin limpiar: FALLA con código 1
```

```
Error occurred prerendering page "/proyectos/beatbox-chile-plataforma-web".
TypeError: c.publishedAt.toISOString is not a function
> 64 |         ? { publishedTime: proyecto.publishedAt.toISOString() }
Export encountered an error on /(public)/proyectos/[slug]/page, exiting the build.
```

Reproducido 3 de 3 veces, con el control positivo correspondiente: con `.next` limpio, siempre
verde. Vercel restaura la caché de build entre despliegues, así que el primer despliegue pasa y
el siguiente falla sin que nadie haya tocado ese archivo.

#### Reproducción B — la página responde 500 en tiempo de ejecución

Esta es la consecuencia que de verdad importa, y **se reprodujo**, no se infirió. Se simuló la
caducidad natural de la ISR de 1 hora borrando el HTML prerenderizado de **un solo** slug y
dejando la caché de datos intacta, que es exactamente el estado del sistema a partir de los 60
minutos:

```bash
pnpm build                 # deja el HTML y la fetch-cache calientes
rm -rf .next/server/app/proyectos/tensalud-web.{html,rsc,meta,segments}
pnpm start                 # la fetch-cache NO se toca

curl -o /dev/null -w "%{http_code}\n" http://localhost:3210/proyectos/tensalud-web
curl -o /dev/null -w "%{http_code}\n" http://localhost:3210/proyectos/beatbox-chile-plataforma-web
```

Resultado:

```
tensalud-web           intento 1: 500
tensalud-web           intento 2: 500
tensalud-web           intento 3: 500
beatbox (control, con su HTML intacto): 200
```

Y en el log del servidor, en cada petición:

```
⨯ TypeError: c.publishedAt.toISOString is not a function
    at Module.r [as generateMetadata] (.next/server/chunks/ssr/_1u202h4._.js:1:10580)
  digest: '584243321'
```

**Es 500, no 404.** Una página rota, no una ausente: mala para el visitante y peor para el
buscador. Y no es intermitente en el sentido de "a veces": una vez que la página entra en ese
estado, **falla en todas las peticiones** hasta que algo invalide el tag de datos.

**Qué lo enmascara.** Mientras el HTML prerenderizado siga vigente, se sirve tal cual y
`generateMetadata` no se ejecuta. Por eso el sitio parece sano recién construido, y por eso
guardar desde el panel tampoco lo destapa: `updateTag()` invalida a la vez la página **y** el
dato, así que la regeneración va a *miss* y funciona. La ventana peligrosa es la caducidad por
tiempo, donde solo expira una de las dos capas. Se confirmó ese comportamiento: tras
`POST /api/revalidate {"tags":["projects"]}` las tres rutas siguieron respondiendo 200.

`PR-004-ui-design.md` presume que "el build produce 30 rutas" y destaca que estas tres rutas
"devuelven 404 en el sitio actual en producción. Aquí funcionan". Esa verificación se hizo sobre
una caché fría y describe la primera hora de vida del despliegue, no el estado estacionario.

**Nota de alcance.** Se auditaron todos los usos de métodos de `Date` sobre datos que cruzan
`unstable_cache` (`grep -rn "toISOString\|getFullYear\|toLocale" src/`). El resto de las
ocurrencias está en páginas del panel, que leen con las consultas `...ParaPanel` y `...PorId`
**sin** `unstable_cache`, así que no están afectadas. La única ruta expuesta es la señalada.

### QA-002 — El puerto 3000 estaba ocupado por otro proyecto: riesgo de verificar contra la app equivocada

| | |
|---|---|
| **Severidad** | **Menor** (proceso de QA, no del producto) |
| **Estado** | Reproducido y neutralizado |

Al levantar `pnpm start` el puerto 3000 y el 3001 ya estaban tomados por dos servidores de
`E:\beatbox-chile-web`. `curl http://localhost:3000/` devolvía **200 con el sitio de Beatbox
Chile**, no el portfolio. La primera tanda de pruebas de protección de rutas de esta pasada dio
resultados falsos (redirecciones a `/auth/login`, que es una ruta de Beatbox) y **se descartó
por completo**.

```bash
netstat -ano | grep ":300"      # 3000 y 3001 -> PID de beatbox-chile-web
```

**Mitigación aplicada:** toda la pasada corre contra `http://localhost:3210`, con el build
regenerado con `NEXT_PUBLIC_SITE_URL` y `AUTH_URL` apuntando a ese puerto para que los
canónicos y las redirecciones de Auth.js sean coherentes.

Se deja registrado porque afecta a cualquiera que repita estas pruebas y porque es el mismo
tipo de colisión que ya obligó a mover Postgres del 5432 al 5433 (`PR-004`).

---

## Bloque 1 — Protección de rutas y autorización

Servidor: build de producción (`pnpm build && pnpm start`) en `http://localhost:3210`.

### 1.1 Navegación sin sesión — 16 rutas comprobadas

| Ruta | Resultado | Estado |
|---|---|---|
| `/admin` | 307 → `/admin/login?redirectTo=%2Fadmin` | aprobado |
| `/admin/hero` | 307 → login con `redirectTo` | aprobado |
| `/admin/sobre-mi` | 307 → login con `redirectTo` | aprobado |
| `/admin/experiencia` | 307 → login con `redirectTo` | aprobado |
| `/admin/experiencia/nueva` | 307 → login con `redirectTo` | aprobado |
| `/admin/experiencia/<id>` | 307 → login con `redirectTo` | aprobado |
| `/admin/proyectos` | 307 → login con `redirectTo` | aprobado |
| `/admin/proyectos/nuevo` | 307 → login con `redirectTo` | aprobado |
| `/admin/proyectos/<id>` | 307 → login con `redirectTo` | aprobado |
| `/admin/skills` | 307 → login con `redirectTo` | aprobado |
| `/admin/contacto` | 307 → login con `redirectTo` | aprobado |
| `/admin/configuracion` | 307 → login con `redirectTo` | aprobado |
| `/admin/medios` | 307 → login con `redirectTo` | aprobado |
| `/admin/mensajes` | 307 → login con `redirectTo` | aprobado |
| `/admin/cuenta` | 307 → login con `redirectTo` | aprobado |
| `/admin/login` | 200 (correctamente accesible) | aprobado |

Comando usado: bucle `curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}"` sobre las 16
rutas. **Ninguna** ruta bajo `/admin` distinta de `/admin/login` responde contenido sin sesión.

### 1.2 Invocación directa de Server Actions sin sesión

Los IDs de acción se extrajeron del build real:

```bash
node -e "const m=require('./.next/server/server-reference-manifest.json'); \
  console.log(Object.keys(m.node).length)"     # 32 acciones registradas
```

| Caso | Resultado | Estado |
|---|---|---|
| `POST /admin/hero` con `Next-Action: <id de guardarHero>` y **sin cookie** | 307 al login; sin ejecución; base intacta | aprobado |
| Misma acción POSTeada a `/` (ruta pública) sin cookie | 200 con cuerpo vacío `{}`; Next no despacha la acción fuera de su ruta; base intacta | aprobado |
| Misma acción POSTeada a `/contacto` sin cookie | idem | aprobado |
| **Control positivo:** misma acción **con** cookie válida y payload correcto | `{"ok":true}` y la base cambia | aprobado |

El control positivo es lo que le da valor a los tres casos anteriores: demuestra que el ID de
acción, la cabecera y el formato del cuerpo eran correctos y que la ausencia de escritura se
debe al rechazo y no a una petición mal formada.

### 1.3 Doble capa de defensa — cuenta desactivada con JWT vivo

Reproducción independiente de lo que declara `PR-003-backend-core.md`:

```bash
# con sesión válida ya establecida
docker exec portfolio-ayrton-db psql -U postgres -d portfolio \
  -c "UPDATE \"AdminUser\" SET \"isActive\"=false WHERE email='catriayrton@gmail.com';"
curl -b cookies.txt -X POST http://localhost:3210/admin/hero -H "Next-Action: <id>" ...
```

Resultado: `{"ok":false,"error":"Tu cuenta ya no tiene acceso al panel."}` y el título en la base
**no cambia**. `requireAdmin()` revalida contra Postgres, no contra el token. **Aprobado.**

### QA-003 — Una cuenta desactivada conserva acceso de LECTURA a todo el panel

| | |
|---|---|
| **Severidad** | **Menor** |
| **Archivo** | `src/proxy.ts` |
| **Estado** | Reproducido |

**Pasos:** con sesión iniciada, poner `isActive=false` en `AdminUser` y navegar a
`/admin/mensajes` con la misma cookie.

**Resultado esperado:** la revocación de acceso corta también la navegación.

**Resultado obtenido:** `200 OK`. El panel se renderiza completo, incluida la bandeja de
**mensajes de contacto**, que contiene nombre, correo y texto de terceros. Solo las escrituras
quedan bloqueadas.

`proxy.ts` únicamente comprueba `Boolean(sesion?.user?.id)` sobre el JWT; no consulta la base.
Hasta que el JWT expire (8 h) un administrador dado de baja sigue leyendo datos personales de
los visitantes. No es explotable sin la cookie previa, por eso es menor y no mayor, pero
contradice el comentario del propio archivo, que promete que desactivar un usuario "corte sus
sesiones vivas de inmediato" (`src/lib/auth/index.ts`, docstring de `requireAdmin`).

### 1.4 Endpoint `/api/revalidate`

| Caso | Resultado | Estado |
|---|---|---|
| `POST` sin secreto ni sesión | `401` con mensaje explicativo | aprobado |
| `POST` con `x-revalidate-secret` correcto | `200 {"ok":true,"tags":[8 tags]}` | aprobado |

---

## Bloque 2 — Lighthouse sobre build de producción

**Condiciones de medición**

| | |
|---|---|
| Fecha | 2026-08-22 |
| Herramienta | Lighthouse 12.8.2 (CLI), Chrome estable de escritorio, `--headless=new` |
| Servidor | `pnpm build && pnpm start` — **build de producción**, nunca `pnpm dev` |
| URL | `http://localhost:3210/` (home) |
| Throttling | el simulado por defecto de Lighthouse en cada preset |
| Repeticiones | 3 por preset; se reporta cada corrida, no un promedio maquillado |

### Resultados — escritorio (`--preset=desktop`)

| Corrida | Performance | Accesibilidad | Buenas prácticas | SEO | LCP | TBT |
|---|---|---|---|---|---|---|
| 1 | **95** | **100** | 96 | **100** | 1,4 s | 0 ms |
| 2 | **99** | **100** | 96 | **100** | 0,9 s | 50 ms |
| 3 | **99** | **100** | 96 | **100** | 0,9 s | 0 ms |

**Escritorio: DoD cumplido.** Performance, accesibilidad y SEO ≥ 90 en las tres corridas.

### Resultados — móvil (preset por defecto de Lighthouse)

| Corrida | Performance | Accesibilidad | Buenas prácticas | SEO | LCP | TBT |
|---|---|---|---|---|---|---|
| 1 | **69** | **100** | 96 | **100** | 4,7 s | 540 ms |
| 2 | **76** | **100** | 96 | **100** | 4,6 s | 330 ms |
| 3 | **78** | **100** | 96 | **100** | 4,5 s | 290 ms |

**Móvil: DoD incumplido en performance.** Mediana 76, muy por debajo de 90, de forma
consistente en tres corridas. Accesibilidad y SEO sí cumplen (100 y 100).

> El Definition of Done no distingue perfil de dispositivo. El preset **móvil es el
> predeterminado de Lighthouse** y es el que usan PageSpeed Insights y el reporte que verá el
> dueño si audita el sitio publicado. Se reporta como **fallido** en móvil y **aprobado** en
> escritorio, sin promediar los dos para esconder el resultado malo.

Peso total de la página en móvil: **1.154 KiB**.

### QA-004 — La home descarga el CV completo (271 KB) en cada visita por el prefetch de `next/link`

| | |
|---|---|
| **Severidad** | **Mayor** |
| **Archivo** | `src/components/public/hero.tsx:132` · `prisma/seed.ts` (campo `HeroCta.isDownload`) · `src/app/api/cv/route.ts` |
| **Estado** | Reproducido |

**Pasos de reproducción**

```bash
curl -s http://localhost:3210/ | grep -o '<a[^>]*href="/api/cv"[^>]*>'
```

Devuelve tres enlaces al CV. Dos llevan `download=""` (cabecera y pie) y **el del hero no**:

```html
<a class="inline-flex items-center ... px-7 py-3.5 text-base" href="/api/cv">
```

Sin `download`, `EnlaceAccion` renderiza un `next/link`, que **prefetchea** el destino. Y
`/api/cv` no es una página: es un `307` al PDF.

```bash
curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}\n" "http://localhost:3210/api/cv?_rsc=abc"
# 307 -> http://localhost:3210/uploads/documents/cv-ayrton-catri.pdf
curl -s -L -o /dev/null -w "%{size_download}\n" "http://localhost:3210/api/cv?_rsc=abc"
# 277240
```

**Resultado esperado:** visitar la home no descarga el CV.

**Resultado obtenido:** la traza de red de Lighthouse registra el PDF **dos veces**, 271 KB
cada una, como los **dos recursos más pesados de toda la página**:

```
271 KB Fetch http://localhost:3210/uploads/documents/cv-ayrton-catri.pdf
271 KB Fetch http://localhost:3210/uploads/documents/cv-ayrton-catri.pdf?_rsc=5CB68i4pnAekjehf
```

Son ~542 KB de los 1.154 KB del peso total: **el 47% de la página es un PDF que nadie pidió.**

**Causa raíz.** El propio `EnlaceAccion` documenta la defensa —"`download` y los destinos
externos necesitan `<a>` nativo: `next/link` prefetch-earía una descarga"— pero el hero pasa
`descarga={cta.isDownload}`, y el seed siembra ese CTA con `isDownload = false`:

```
     label     |    href    | isDownload | opensInNewTab |  variant
---------------+------------+------------+---------------+-----------
 Descargar CV  | /api/cv    | f          | f             | SECONDARY
```

Es decir: la protección existe y el dato la desactiva. El defecto es de datos, pero un
`href` que empieza por `/api/` nunca debería tratarse como navegación prefetcheable.

**Impacto adicional en producción:** en Vercel esto es ancho de banda facturado por cada
visita, y el CV crecerá cuando el dueño lo reemplace por uno con más páginas.

### QA-005 — `/favicon.ico` devuelve 404 y ensucia la consola del navegador

| | |
|---|---|
| **Severidad** | **Menor** |
| **Archivo** | `public/` · `src/app/layout.tsx` |
| **Estado** | Reproducido |

**Pasos:** `curl -o /dev/null -w "%{http_code}" http://localhost:3210/favicon.ico`

**Obtenido:** `404`. Es el único error de consola que detecta Lighthouse y es lo que baja
Buenas prácticas de 100 a **96** en las seis corridas:

```
errors-in-console | score 0
  "Failed to load resource: the server responded with a status of 404 (Not Found)"
  url: http://localhost:3210/favicon.ico
```

El `PROJECT_BRIEF.md` §1 menciona el favicon rúnico como parte de la identidad, así que además
de ser un error de consola es un elemento de identidad que falta.

### QA-006 — La imagen de fondo del hero pesa 2,3 MB en origen

| | |
|---|---|
| **Severidad** | **Menor** (mitigado en entrega, no en origen) |
| **Estado** | Reproducido |

```bash
curl -s -o /dev/null -w "%{size_download} %{content_type}\n" \
  "https://res.cloudinary.com/dfd1byvwn/image/upload/v1764081732/fondo-nordico_wfv6z4.png"
# 2353616 image/png
```

**Se confirma la advertencia previa: el origen pesa 2,3 MB en PNG.** Sin embargo la entrega
**sí está mitigada** por `next/image`, y esto corrige la expectativa con la que se me pidió
medir:

```bash
curl -H "Accept: image/avif,image/webp,*/*" \
  ".../_next/image?url=...fondo-nordico_wfv6z4.png&w=1920&q=75"
# w=640  -> 14 KB webp
# w=1080 -> 39 KB webp
# w=1920 -> 76 KB webp
```

Es decir, **el hero no es lo que hunde el móvil**: llega como 76 KB de WebP. Lo que hunde el
LCP móvil es la combinación de los 542 KB del CV (QA-004), 312 KB de fuentes y ~170 KB de JS.

Queda como hallazgo menor por dos razones reales: en Vercel cada transformación de una fuente
de 2,3 MB consume cuota de optimización de imágenes, y sin cabecera `Accept` moderna el
optimizador devuelve **622 KB** (medido), que es lo que recibiría un cliente antiguo.

---

## Bloque 3 — Fidelidad del contenido migrado

Método: se descargó el HTML servido por el build de producción de las 9 rutas públicas, se
extrajo el texto y se comparó línea por línea contra `content-source/*.md` y contra las 17
resoluciones de `docs/decisiones-contenido.md`.

### 3.1 Resoluciones D1–D17

| # | Decisión | Lo que muestra el sitio | Estado |
|---|---|---|---|
| D1 | Evoluciona: término Julio 2025 | "Agosto 2024 – Julio 2025" | aprobado |
| D2 | Cargo "Encargado del Área TI y FullStack Developer" | idéntico | aprobado |
| D3 | Ubicación "Santiago, Chile" | idéntico | aprobado |
| D4 | Intellicore: término Abril 2024 | "Noviembre 2023 – Abril 2024" | aprobado |
| D5 | Intellicore: "Remoto, Chile" | idéntico | aprobado |
| D6 | Auditoría M365 = 60% | "reduciendo el tiempo de supervisión en un 60%" | aprobado |
| D7 | Incorporar las 3 métricas del CV | 20% licencias, 15% conversión, 40% inactividad: las tres presentes | aprobado |
| D8 | Redacción larga del CV (7 y 10 bullets) | Evoluciona 7, Intellicore 10 | aprobado |
| D8 | Trabajo omitido por el sitio | SSMS/Softland, pasarelas de pago, Sophos, mantenimiento preventivo, backend del formulario y About/Help: los cinco presentes | aprobado |
| D9 | "Titulado con dos votos de distinción" | idéntico en `/sobre-mi` | aprobado |
| D10 | 7 certificados | los 7, en orden | aprobado |
| D11 | No publicar formación secundaria | no aparece | aprobado |
| D12 | Niveles derivados de GitHub | ver QA-007 | parcial |
| D13 | `catriayrton@gmail.com` | presente en `/contacto` y en el pie de las 9 páginas; las dos direcciones ficticias no aparecen en ninguna | aprobado |
| D14 | No publicar teléfono | ningún número en las 9 páginas | aprobado |
| D15 | Angular en Tensalud es real, corregir descripción | ver QA-008 | parcial |
| D16 | Repo `beatbox-chile-web` | correcto en base y en la ficha | aprobado |
| D17 | Ferretería dentro de Evoluciona | el bullet de Evoluciona menciona ELEMENTO y además existe la ficha de proyecto | aprobado |

### 3.2 Estructura y volumen

| Sección | Esperado | En el sitio | Estado |
|---|---|---|---|
| Experiencias | 2 (Evoluciona, Intellicore) | 2, en ese orden | aprobado |
| Proyectos publicados | 3 (Beatbox, Tensalud, Ferretería) | 3, en ese orden | aprobado |
| Skills | 21 en 4 categorías | "21 habilidades en 4 categorías" | aprobado |
| Certificaciones | 7 | 7 | aprobado |
| Fortalezas de Sobre Mí | 4 | 4 | aprobado |
| Formación | 2 titulaciones Duoc UC | 2 | aprobado |
| Páginas de detalle de proyecto | 3 | 3, con 200 (en el sitio original dan 404) | aprobado |

**Nota positiva verificada:** las tres rutas `/proyectos/<slug>` responden 200 y renderizan
contenido completo. En el sitio original en producción devuelven 404. Es una mejora real.

### QA-007 — 5 de los 12 niveles derivados de GitHub (D12) no se aplicaron porque esas skills no existen

| | |
|---|---|
| **Severidad** | **Menor** |
| **Archivo** | `prisma/seed.ts` y `docs/decisiones-contenido.md` seccion Skills |
| **Estado** | Reproducido |

Los niveles que D12 sí pudo aplicar están correctos y verificados uno a uno contra la escala
declarada (Avanzado 90 / Intermedio 70 / Básico 45):

| Skill | D12 | Sitio | Valor anterior |
|---|---|---|---|
| TypeScript | Avanzado | 90 | 90 |
| React / Next.js | Avanzado | 90 | 75, corregido |
| Tailwind CSS / CSS | Avanzado | 90 | 85, corregido |
| PostgreSQL | Intermedio | 70 | 75, corregido |
| Angular | Básico | 45 | 90, corregido |
| Python | Básico | 45 | 80, corregido |
| SQL Server / MongoDB / Power Platform | Intermedio (CV) | 70 / 70 / 70 | 80 / 60 / 85, corregidos |

**El problema:** la tabla de D12 lista 12 skills y 5 no existen en el sitio: Auth.js, Zod,
React Hook Form, PHP y Testing (Vitest). El nivel derivado para esas cinco nunca se aplicó
porque no hay ninguna fila que actualizar.

**Resultado esperado:** o las cinco skills aparecen con el nivel derivado, o el documento de
decisiones anota que esas filas solo servían de evidencia y no se publican.

**Resultado obtenido:** ninguna de las dos cosas. La evidencia de GitHub del apartado D12 queda
a medias sin que ningún documento lo registre.

Puede ser intencional, porque D12 se titula "niveles" y no "catálogo", pero tal como está
escrito un lector del documento esperaría ver PHP y Vitest en `/skills` y no están. Se deja como
hallazgo para que lo decida el dueño, no como defecto de implementación.

### QA-008 — D15 se aplicó a medias: se agregó la etiqueta Angular pero no se corrigió la descripción

| | |
|---|---|
| **Severidad** | **Menor** |
| **Archivo** | contenido del `Project` `tensalud-web`, campo `description` |
| **Estado** | Reproducido |

`docs/decisiones-contenido.md` D15 dice literalmente: *"La descripción correcta es que hubo una
primera versión en Angular y una reescritura posterior en Next."*

Obtenido en `/proyectos/tensalud-web`:

- La etiqueta Angular sí se agregó (quinta tecnología, tras Next.js, Tailwind, TypeScript, CSS).
- La descripción es la original sin tocar: *"...demostrando manejo de frameworks potentes como
  Angular en entornos de alta sensibilidad (salud)."*

La ficha sigue afirmando Next.js y Angular a la vez sin explicar que son dos versiones
distintas, que es exactamente la contradicción interna que `_inventario.md` marcó y que D15
mandaba resolver.

Efecto secundario: la tarjeta de `/proyectos` corta en 4 tecnologías (comportamiento heredado y
correcto), así que Angular no se ve en el listado, solo en el detalle.

Queda además **sin verificar** el pendiente explícito de D15, contrastar el campo
`technologies` contra el repositorio real, porque exige auditar el repo en GitHub y está fuera
del alcance de esta pasada.

### 3.3 Observaciones de fidelidad que NO son defectos

Verificadas contra `content-source/` para descartar falsos positivos:

- **Sin foto de perfil en Sobre Mí.** `content-source/sobre-mi.md:19` documenta
  *"HUECO — el sitio actual no publica ninguna foto de perfil"*. No hay contenido perdido: nunca
  existió. El apartado 5 del brief exige que el panel permita subirla, no que exista.
- **Sin imágenes de proyecto.** `content-source/proyectos.md:149`: *"HUECO TOTAL — ningún
  proyecto tiene imagen"*. Igual que arriba, y coherente con la desviación que `PR-003` declaró.
- **El proyecto `[Plantilla] Automatización con Python` está despublicado.** En el sitio original
  está publicado. `_inventario.md` lo marcó como decisión pendiente del dueño y
  `decisiones-contenido.md` no la resolvió: no hay ningún ítem D que lo cubra. La base lo
  conserva íntegro con `isPublished = false`, así que no hay pérdida de datos y el dueño puede
  publicarlo desde el panel. Se registra como decisión implícita del seed, no como defecto.
- **La errata de los asteriscos en `/contacto` quedó corregida.** `content-source/contacto.md:9`
  pedía migrar los asteriscos literales tal cual; el sitio los renderiza como negrita. Es una
  mejora, no una pérdida.
- Del hero solo se migró el fondo de escritorio; el de móvil (`fondo_nordico_chnxwf.png`) no está
  en `MediaAsset`. Sin impacto visible: `next/image` sirve el mismo activo a 640 px en móvil.

---

## Bloque 4 — SEO

| Ítem | Resultado | Estado |
|---|---|---|
| `title` único por página | 9/9 con título propio y plantilla `%s \| Ayrton Catri` | aprobado |
| `meta description` | presente en las 9 | aprobado |
| Open Graph (title, description, url, site_name, locale, type) | presente | aprobado |
| Twitter Card | `summary_large_image` presente | aprobado |
| `og:image` | ausente | ver QA-010 |
| `robots.txt` | 404 | ver QA-009 |
| `sitemap.xml` | 404 | ver QA-009 |
| Datos estructurados (JSON-LD) | 0 bloques en las 9 páginas | ver QA-011 |
| `noindex` en el panel | las páginas de `/admin` emiten `robots: noindex, nofollow` | aprobado |
| Lighthouse SEO | 100 en las 6 corridas | aprobado |

### QA-009 — No existen `robots.txt` ni `sitemap.xml`

| | |
|---|---|
| **Severidad** | **Mayor** |
| **Archivo** | faltan `src/app/robots.ts` y `src/app/sitemap.ts` |
| **Estado** | Reproducido |

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3210/robots.txt    # 404
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3210/sitemap.xml   # 404
ls src/app/    # (public) admin api globals.css layout.tsx not-found.tsx
```

No hay `robots.ts` ni `sitemap.ts` en `src/app/`, ni archivos estáticos equivalentes en
`public/`, cuyo contenido completo es:

```
public/uploads/.gitkeep
public/uploads/documents/cv-ayrton-catri.pdf
```

**Impacto.** Sin sitemap, las tres páginas de detalle de proyecto (justamente el contenido nuevo
que el sitio original no servía) quedan libradas a que el crawler las descubra por enlaces. Sin
`robots.txt`, `/admin` y `/api` no quedan desautorizados explícitamente; hoy eso se sostiene solo
en el `noindex` del metadata, que es una capa menos.

**Por qué Lighthouse no lo detecta:** su categoría SEO no audita la existencia de un sitemap y
trata la ausencia de `robots.txt` como "todo permitido", que es válido. Los 100/100 de SEO son
reales pero no cubren este ítem, y la pauta de SEO de esta pasada sí lo pide.

### QA-010 — El sitio no emite ninguna `og:image`

| | |
|---|---|
| **Severidad** | **Menor** |
| **Archivo** | `SiteSettings.ogImageId = null` y `src/app/layout.tsx:34` |
| **Estado** | Reproducido |

```bash
curl -s http://localhost:3210/ | grep -c 'og:image'   # 0
```

`SiteSettings.ogImageId` y `faviconId` están en `null`. El seed lo registra como desviación
consciente (`prisma/seed.ts:187`: *"La og:image original devuelve 404: ogImageId queda en null
hasta que se suba una nueva 1200x630"*), así que no es un descuido.

Se reporta igual porque el efecto para el usuario es el mismo que en el sitio viejo: cualquier
enlace compartido en LinkedIn o WhatsApp sale sin imagen, que es exactamente el problema que
`content-source/site-settings.md:176` denunciaba. El código no ofrece un respaldo generado
(`opengraph-image.tsx`), así que la única salida es que el dueño suba el archivo desde el panel.

### QA-011 — Sin datos estructurados (JSON-LD)

| | |
|---|---|
| **Severidad** | **Menor** |
| **Estado** | Reproducido |

Ninguna de las 9 páginas incluye `application/ld+json`. Un portfolio personal es el caso de uso
canónico de `Person` y `BreadcrumbList`, y las fichas de proyecto encajan en `CreativeWork`.

### Observación operativa (no es hallazgo)

El `canonical` que sirve el build es `http://localhost:3000` porque sale de
`SiteSettings.canonicalUrl`, no de una constante del código. El seed lo toma de
`NEXT_PUBLIC_SITE_URL` (`prisma/seed.ts:229`) y el dueño lo edita desde
`/admin/configuracion`. Está documentado en `docs/despliegue-vercel.md`. Se anota solo porque un
despliegue que reutilice esta base sin corregir ese campo publicaría un canónico a localhost.

---

## Bloque 5 — CRUD del panel y tests E2E

Toda la ejecución de este bloque corre contra el **build de producción** en
`http://localhost:3210`, salvo la batería de medios, por el motivo que explica QA-014.

### 5.1 Cobertura por entidad de §5

| Entidad (§5) | Crear | Leer | Editar | Eliminar | Reordenar | Persiste tras recargar |
|---|---|---|---|---|---|---|
| Hero (singleton) | n/a | aprobado | aprobado | n/a | n/a | aprobado |
| Sobre Mí (singleton) | n/a | aprobado | no verificado | n/a | n/a | — |
| Experiencia | aprobado | aprobado | aprobado | aprobado | aprobado | aprobado |
| Proyectos | aprobado | aprobado | aprobado | aprobado | no verificado | — |
| Skills (categoría) | aprobado | aprobado | no verificado | aprobado | no verificado | — |
| Skills (habilidad) | aprobado | aprobado | no verificado | aprobado | aprobado | aprobado |
| Contacto (singleton) | n/a | aprobado | no verificado | n/a | n/a | — |
| Configuración (singleton) | n/a | aprobado | aprobado (CV) | n/a | n/a | aprobado |
| Medios | aprobado | aprobado | aprobado | aprobado | n/a | aprobado |

Los "no verificado" de esta tabla son deuda declarada de esta pasada: se priorizó cubrir al menos
un caso de cada **tipo** de entidad, como pide el DoD, y no las 9 pantallas exhaustivamente. Los
formularios no cubiertos comparten primitivas (`campos.tsx`, `usar-accion.ts`) y el mismo camino
de servidor, pero eso es un argumento, no una prueba, y por eso no se marcan como aprobados.

### 5.2 Reordenamiento: verificado con recarga real

El caso crítico, que el orden persista, se comprueba así, sin confiar en el estado del cliente:

1. Se lee el orden de la lista.
2. Se pulsa "Subir" y luego "Guardar orden".
3. Se hace `page.reload()`, una recarga completa que vuelve a leer de Postgres.
4. Se comprueba que el índice bajó exactamente una posición.

Verificado en **Experiencia** y en **Skills**. Aprobado en ambos.

### 5.3 Cambio del panel reflejado en el sitio público sin redeploy

Escenario `Hero, singleton editable > editar el titulo, verlo en el sitio publico sin redeploy y
revertir`: guardar el hero en `/admin/hero` y navegar a `/` muestra el título nuevo en el `h1` en
la misma sesión, sin reconstruir ni reiniciar el servidor. **Aprobado.**

Comprobado además que la vía es `updateTag()` y no la expiración de 1 hora: se editó por SQL
directo sin invalidar y el sitio siguió sirviendo el valor viejo; solo cambió al pasar por la
Server Action o por `POST /api/revalidate`.

### 5.4 Validación de servidor con datos inválidos

| Caso | Resultado | Estado |
|---|---|---|
| Experiencia con `endDate` anterior a `startDate` | rechazada, mensaje exacto del esquema, nada creado | aprobado |
| Hero con título vacío | rechazado; al recargar, el valor de la base sigue intacto | aprobado |
| Login con correo mal formado | rechazado antes de enviar | aprobado |
| Login con contraseña incorrecta | rechazado, sin sesión | aprobado |
| Imagen con MIME no permitido (`text/plain`) | rechazada, nada creado | aprobado |
| Proyecto publicado sin portada, invocando la Server Action por POST directo | rechazado con el mensaje correcto | aprobado |
| Proyecto publicado sin portada, desde el formulario | ver QA-012 | **fallido** |
| Server Action de hero con todos los campos vacíos, por POST directo | devuelve los 6 errores por campo | aprobado |

La regla que pedía el encargo, "que el servidor los rechaza aunque el cliente los deje pasar", se
verificó saltándose el cliente por completo con `curl` y la cabecera `Next-Action`. El servidor
valida bien en todos los casos probados.

### QA-012 — Publicar un proyecto sin portada falla en SILENCIO en el panel

| | |
|---|---|
| **Severidad** | **Mayor** |
| **Archivo** | `src/components/admin/forms/project-form.tsx` y `src/lib/schemas/project.ts:66-69` |
| **Estado** | Reproducido 3 de 3 veces |

**Pasos de reproducción**

1. Entrar a `/admin/proyectos/nuevo`.
2. Rellenar título, slug, categoría, año, rol, resumen y descripción con datos válidos.
3. **No** elegir portada.
4. Marcar "Publicado en el sitio".
5. Pulsar "Crear proyecto".

**Resultado esperado:** un mensaje que explique que hace falta una portada.

**Resultado obtenido:** nada. Medido con instrumentación en el navegador:

```
URL tras enviar: http://localhost:3210/admin/proyectos/nuevo
TOASTS: []
ROLE=ALERT: [""]
mensaje-de-portada-visible-en-la-pagina: false
```

Ni toast, ni mensaje de campo, ni navegación. El botón parece estropeado.

**Causa raíz.** El `refine` del esquema adjunta el error a `path: ['coverImageId']`. Ese campo no
es un input con hueco de error: lo gestiona `SelectorDeImagen`. Como el mismo esquema corre en el
cliente vía `zodResolver`, React Hook Form corta el envío antes de llegar al servidor y deja el
mensaje en un campo que nunca se pinta.

**El servidor está bien.** Invocando la acción directamente, sin pasar por el formulario:

```bash
curl -b cookies.txt -X POST http://localhost:3210/admin/proyectos/nuevo \
  -H "Next-Action: 4078a2a010bb544d043c8ce43861dfb750adbd7e06" \
  -H "Content-Type: text/plain;charset=UTF-8" \
  --data-binary @payload.json
# {"ok":false,"error":"Para publicar un proyecto necesitas una imagen de portada.",
#  "errores":{"coverImageId":["Para publicar un proyecto necesitas una imagen de portada."]}}
```

**Por qué es mayor y no menor.** El §6 del brief es explícito: *"Manejo de errores explícito,
nunca fallos silenciosos"*. Además es el camino natural del dueño el día que suba su primera
imagen de proyecto: hoy los tres proyectos están publicados **sin portada** (desviación aceptada
en `PR-003`), así que en cuanto edite uno y vuelva a guardar se topará con esto. La integridad de
los datos no corre riesgo, el proyecto no se crea (verificado), pero el usuario no tiene forma de
saber por qué.

Queda cubierto por un escenario marcado `test.fail()` en `tests/e2e/admin-crud.spec.ts`: describe
el comportamiento correcto y avisará solo cuando se arregle.

### QA-013 — Dos botones distintos comparten el nombre accesible "Agregar habilidad"

| | |
|---|---|
| **Severidad** | **Menor** |
| **Archivo** | `src/components/admin/forms/skills-manager.tsx:223` y `:294` |
| **Estado** | Reproducido |

En `/admin/skills`, dentro de cada categoría conviven:

- el botón que **abre** el formulario de alta: `<Boton>Agregar habilidad</Boton>`;
- el botón que **envía** ese formulario: `{skill ? 'Guardar' : 'Agregar habilidad'}`.

Con el formulario abierto hay dos controles con nombre accesible idéntico y comportamiento
distinto en la misma región. Para un lector de pantalla son indistinguibles, y para un test
automatizado también: `getByRole('button', { name: 'Agregar habilidad' })` resuelve a dos nodos y
hay que desambiguar por el `form` contenedor.

Compárese con el formulario de categoría, que sí distingue: abre con "Nueva categoría" y envía con
"Crear categoría".

### QA-014 — La subida de archivos no se puede ejercitar en un build de producción

| | |
|---|---|
| **Severidad** | **No verificable en producción** (comportamiento intencional, con dos consecuencias reales) |
| **Archivo** | `src/lib/storage/index.ts:46-55` |
| **Estado** | Reproducido |

Con `pnpm start` (que fuerza `NODE_ENV=production`) y `STORAGE_DRIVER="local"`, subir una imagen
devuelve:

> El almacenamiento de archivos no está configurado correctamente. Revisa las variables STORAGE_*
> del servidor.

Es **deliberado**: la fábrica prohíbe el driver local en producción porque el filesystem de Vercel
es efímero. La decisión es correcta y está documentada.

Consecuencias que sí importan para esta pasada:

1. **Todo el módulo de medios y el reemplazo del CV quedaron verificados solo contra `next dev`**
   (`http://localhost:3211`), nunca contra el build de producción. En un despliegue real necesitan
   credenciales de Cloudinary o Vercel Blob, que **no existen en este entorno**; ese camino queda
   **no verificado**, no aprobado.
2. **El mensaje al usuario desorienta.** El error interno es preciso, *"STORAGE_DRIVER='local' no
   puede usarse en produccion: el filesystem es efimero"*, pero `src/lib/actions/result.ts:106` lo
   aplasta en un genérico "revisa las variables STORAGE_*". Quien despliegue sin configurar el
   proveedor irá a revisar variables que están puestas y son correctas.

Los escenarios de `tests/e2e/admin-medios.spec.ts` detectan la situación y **se saltan con motivo
explícito** en vez de fallar, para que la batería no dé un rojo engañoso.

### 5.5 Lo que sí quedó probado del módulo de medios (contra `next dev`)

| Caso | Resultado |
|---|---|
| Subir PNG, con preview en la biblioteca | aprobado |
| El `alt` obligatorio se guarda y se pinta en la miniatura | aprobado |
| Editar `alt` y título interno | aprobado |
| Eliminar el medio: desaparece de la base y del disco | aprobado |
| Rechazo de MIME no permitido | aprobado |
| Reemplazar el CV: `/api/cv` sirve el archivo nuevo | aprobado |
| **Reemplazar el CV no deja archivos huérfanos** | aprobado |

Sobre el último punto, que era una pregunta explícita del encargo. Tras varias sustituciones el
disco queda con un solo PDF:

```
public/uploads/.gitkeep
public/uploads/documents/cv-ayrton-catri-0355029b.pdf
```

y la base con un solo `MediaAsset` de tipo DOCUMENT, el mismo id de siempre: `reemplazarCv`
reutiliza la fila, borra el binario anterior y escribe el nuevo con sufijo de hash. Sin huérfanos.

### 5.6 Estado de la base al terminar

```
Experience 2 · Project 4 · Skill 21 · SkillCategory 4 · MediaAsset 2
residuos con marca "qa-": 0 en todas las tablas
Hero: "AYRTON CATRI" / eyebrow "ᚨᚱᛏᛟᚾ · ᚲᚨᛏᚱᛁ"
```

Los mismos conteos que antes de empezar. Única diferencia registrada: el CV vive ahora en
`cv-ayrton-catri-0355029b.pdf` en lugar de `cv-ayrton-catri.pdf`, con bytes idénticos
(comprobado por SHA-256) y el mismo id de `MediaAsset`. Es consecuencia de subir y restaurar el
archivo por la interfaz, que renombra con hash de contenido.

---

## Bloque 6 — Responsive

Medido con Chromium sobre el build de producción, en los tres anchos del encargo. El criterio no
es estético (un test no puede afirmar que "se ve bien"), sino un hecho objetivo: si
`document.documentElement.scrollWidth` supera al viewport, hay scroll horizontal.

| Ancho | Rutas públicas sin desbordar | Navegación alcanzable | Estado |
|---|---|---|---|
| 375 px (móvil) | **5 de 7** | sí, menú hamburguesa | **fallido** (QA-015) |
| 768 px (tablet) | 7 de 7 | sí | aprobado |
| 1280 px (escritorio) | 7 de 7 | sí, barra completa | aprobado |
| Panel `/admin` a 375 px | sin desbordar | sí, menú lateral desplegable | aprobado |

### QA-015 — Scroll horizontal en `/` y `/proyectos` en todos los móviles

| | |
|---|---|
| **Severidad** | **Mayor** |
| **Archivo** | `src/components/public/tarjeta-de-proyecto.tsx:52-56` |
| **Estado** | Reproducido, con el ancho exacto de corte identificado |

**Pasos de reproducción**

Abrir `/` o `/proyectos` con el viewport a 375 x 812 y desplazar hacia los lados.

**Resultado esperado:** ancho de scroll igual al del viewport, una sola columna de tarjetas.

**Resultado obtenido:** `scrollWidth = 479 px` con `clientWidth = 375 px`. Las tarjetas de
proyecto miden 459 px dentro de un contenedor de 375. Barrido de anchos:

```
viewport 320 -> scrollWidth 479  DESBORDA +159
viewport 360 -> scrollWidth 479  DESBORDA +119
viewport 375 -> scrollWidth 479  DESBORDA +104
viewport 414 -> scrollWidth 479  DESBORDA  +65
viewport 480 -> scrollWidth 480  ok
viewport 639 -> scrollWidth 639  ok
viewport 768 -> scrollWidth 768  ok
```

Es decir: **todos los teléfonos**, de 320 a 479 px, arrastran contenido fuera de pantalla. A
partir de 480 px desaparece.

**Causa raíz.** En `tarjeta-de-proyecto.tsx`:

```tsx
<div className="flex items-center gap-3 font-sans text-xs tracking-[0.16em] uppercase text-faint">
  <span>{proyecto.year}</span>
  <span aria-hidden="true" className="h-px w-4 bg-edge-strong" />
  <span className="truncate">{proyecto.category}</span>
</div>
```

`truncate` implica `white-space: nowrap`. Medido en el navegador:

```
SPAN .truncate -> { whiteSpace: "nowrap", overflow: "hidden", ancho: 245,
                    padreDisplay: "flex", padreMinWidth: "auto" }
```

El padre es un flex con `min-width: auto`, y el elemento de la rejilla también. Con
`nowrap`, el ancho mínimo intrínseco del span (245 px para "FullStack / High-Level Logic") sube
por toda la cadena y fija el ancho mínimo de la tarjeta en 459 px. **`truncate` no puede recortar
si ningún ancestro flexible tiene `min-w-0`:** en lugar de truncar, empuja.

La rejilla (`bloques.tsx:75`, `grid gap-6 sm:grid-cols-2 lg:grid-cols-3`) es correcta y sí pide
una sola columna en móvil; lo que falla es que la columna no puede encogerse.

**Impacto.** Afecta a la home y al listado de proyectos, las dos páginas más visitadas, en el
perfil de dispositivo más común. Es además el tipo de defecto que un vistazo en el navegador de
escritorio con el modo responsive no siempre delata, porque el contenido *parece* correcto: lo
que hay es un desplazamiento lateral.

**Nota:** el resto de rutas (`/sobre-mi`, `/experiencia`, `/skills`, `/contacto` y el detalle de
proyecto) están limpias a 375 px. El defecto está localizado en la tarjeta de proyecto.

Cubierto por `tests/e2e/responsive.spec.ts`, marcado `test.fail()` con referencia a este hallazgo.

---

## Bloque 7 — Accesibilidad

Tres fuentes distintas, no una: cálculo WCAG sobre los tokens reales, **axe-core** ejecutado en
las 20 pantallas del build de producción, y recorrido con teclado real en el panel.

### 7.1 Contraste medido sobre la paleta real

Ratios calculados con la fórmula de luminancia relativa de WCAG 2.1 sobre los hex exactos de
`src/app/globals.css`. Umbral AA: 4,5:1 para texto normal, 3:1 para componentes de interfaz.

| Color de texto | sobre `night` | sobre `carbon` | sobre `surface` | sobre `raised` |
|---|---|---|---|---|
| `parchment` #E8E2D5 | 14,51 AAA | 13,74 AAA | 12,94 AAA | 12,07 AAA |
| `parchment-dim` #CFC9BD | 11,36 AAA | 10,76 AAA | 10,14 AAA | 9,45 AAA |
| `muted` #A9B4C4 | 8,93 AAA | 8,46 AAA | 7,97 AAA | 7,42 AAA |
| `faint` #8B98AA | 6,39 AA | 6,06 AA | 5,70 AA | 5,32 AA |
| `ice` #7FA8C9 | 7,44 AAA | 7,05 AAA | 6,64 AA | 6,19 AA |
| `ice-bright` #9CC0DC | 9,80 AAA | 9,28 AAA | 8,74 AAA | 8,15 AAA |
| `ember` / `moss` / `rust` | 11,83 / 11,10 / 9,40 AAA | — | — | — |

Botón primario: `night` sobre `ice` = **7,44:1** (AAA). Hover sobre `ice-bright` = **9,80:1**.

**Los comentarios de `globals.css` son exactos.** Se recalcularon los 11 valores anotados en el
archivo y coinciden hasta el segundo decimal.

Borde de control `edge-strong` #5B6A80: 3,40:1 sobre `night` y 3,04:1 sobre `surface`, ambos por
encima del 3:1 que exige WCAG 1.4.11. Cumple, con poco margen.

### 7.2 axe-core sobre las 20 pantallas

| Ámbito | Violaciones |
|---|---|
| 7 páginas públicas | **0** |
| `/admin/login`, `/admin`, `/admin/hero`, `/admin/skills`, `/admin/contacto`, `/admin/cuenta` | **0** |
| Otras 7 pantallas del panel | 15 nodos, todos de `color-contrast` (ver QA-016 y QA-017) |

**Falso positivo descartado antes de reportarlo.** La primera pasada acusó 12 nodos de
`color-contrast` en `/proyectos` y `/contacto` con ratios absurdos (1,04:1). Al repetir la
auditoría dejando asentar el fade-in de Framer Motion (espera, scroll al fondo, vuelta arriba) el
resultado fue **0 violaciones** y ningún elemento con opacidad menor que 1. axe estaba midiendo
opacidades intermedias de la animación. No se reporta como hallazgo porque no lo es.

### QA-016 — El botón principal de dos pantallas del panel usa un token de color inexistente

| | |
|---|---|
| **Severidad** | **Mayor** |
| **Archivo** | `src/app/admin/(panel)/experiencia/page.tsx:27` y `src/app/admin/(panel)/proyectos/page.tsx:27` |
| **Estado** | Reproducido en las dos pantallas |

```tsx
className="rounded-md bg-ice px-4 py-2 text-sm font-medium text-boreal hover:bg-ice/85"
```

**`--color-boreal` no existe.** No está en `@theme` de `src/app/globals.css` ni en ningún otro
archivo del proyecto:

```bash
grep -rn "boreal" src/app/globals.css     # sin resultados
grep -rn "boreal" src/ --include=*.tsx    # solo estos dos usos
```

Tailwind no genera la utilidad y el texto **hereda `parchment` del `body`**. Resultado medido por
axe en el navegador:

```
[serious] color-contrast :: .text-boreal
  contraste 1,94 (texto #e8e2d5 sobre fondo #7fa8c9), 14px. Exigido: 4,5:1
```

Hueso claro sobre azul hielo: **1,94:1**, cuando el mínimo AA es 4,5:1. El botón afectado es
"Nueva experiencia" y "Nuevo proyecto", es decir la acción principal de las dos pantallas de
colección del panel.

La corrección evidente sería `text-night`, que sobre `ice` da 7,44:1 (AAA) y es justamente lo que
usa `EnlaceAccion` en su variante primaria. El defecto de fondo es que estas dos pantallas no
pasaron por las primitivas de `components/ui/button.tsx` y escriben clases sueltas, contra la
regla que el propio `globals.css` declara: *"Ningún componente escribe un hex a mano: todo pasa
por estos tokens"*.

### QA-017 — Texto secundario del panel por debajo de AA en 6 pantallas

| | |
|---|---|
| **Severidad** | **Menor** |
| **Archivo** | `media-manager.tsx:151,158,222` · `message-list.tsx:27,49` · `selector-de-imagen.tsx:155` · `hero-form.tsx:159` |
| **Estado** | Reproducido, estable entre corridas |

Clases con transparencia sobre `parchment` que quedan por debajo de 4,5:1, todas en texto de
12 a 14 px:

| Clase | Contraste medido | Pantallas |
|---|---|---|
| `text-parchment/40` dentro de `.border-dashed` | **3,15:1** | `/admin/sobre-mi`, `/admin/experiencia/nueva`, `/admin/proyectos/nuevo`, `/admin/configuracion` |
| `text-parchment/50` | **4,13:1** | `/admin/sobre-mi`, `/admin/configuracion` |
| `text-parchment/50` en la fila de medios | **4,27:1** | `/admin/medios` |
| `text-parchment/50` en estado vacío | **4,36:1** | `/admin/mensajes`, `/admin/medios` |

Son 15 nodos. Todos aparecen en estados vacíos y metadatos: "Todavía no hay botones", "Sin imagen
seleccionada", el peso y el proveedor de cada archivo, la fecha de cada mensaje. Nada crítico para
operar, por eso es menor y no mayor, pero es texto informativo que un usuario con poca visión no
va a leer.

Patrón común con QA-016: estos componentes usan `parchment/40`, `white/10`, `white/15` en lugar de
los tokens (`faint` cumple con 5,32:1 incluso sobre `raised`). Es residuo del panel anterior al
rediseño de la Fase 3, que no se migró a las primitivas nuevas.

### QA-018 — El texto de marcador de posición de los formularios queda en 3,33:1

| | |
|---|---|
| **Severidad** | **Menor** |
| **Archivo** | `src/components/ui/input.tsx:19` |
| **Estado** | Calculado sobre los tokens reales; axe no audita este caso |

`CLASES_DE_CONTROL` incluye `placeholder:text-faint/70` sobre `bg-raised`. Componiendo el 70% de
`faint` #8B98AA sobre `raised` #1B2434 sale #697587, que contra el propio relleno da **3,33:1**,
por debajo del 4,5:1 de WCAG 1.4.3. El `faint` puro daría 5,32:1 y cumpliría.

Se marca aparte de QA-017 porque **axe no lo detecta**: el texto del `::placeholder` no es un nodo
de texto del DOM. Solo aparece calculándolo sobre los tokens.

En la misma clase, `hover:border-edge-strong/80` compone a #4E5C71, que contra `surface` da
**2,46:1**: al pasar el ratón por encima de un campo, su borde pasa de 3,04:1 (cumple 1.4.11) a
2,46:1 (no cumple). El estado de foco no está afectado: usa `outline-ice-bright`, 9,80:1.

### 7.3 Lo que sí está bien, verificado y no supuesto

| Comprobación | Método | Estado |
|---|---|---|
| Jerarquía de encabezados | extracción de `h1` a `h6` de las 9 rutas: un único `h1` por página, sin saltos de nivel | aprobado |
| `alt` en imágenes | recorrido de todas las `img` en 4 rutas: ninguna sin atributo; la decorativa del hero lleva `alt=""` y `aria-hidden="true"`, que es lo correcto | aprobado |
| Zoom del usuario NO bloqueado | `<meta name="viewport" content="width=device-width, initial-scale=1">`, sin `user-scalable=no` ni `maximum-scale` | aprobado |
| Salto al contenido | primer `Tab` en el sitio público enfoca "Saltar al contenido principal", que apunta a `#contenido`, y ese ancla existe | aprobado |
| Salto al contenido del panel | primer `Tab` en `/admin` enfoca "Saltar al contenido del panel" | aprobado |
| Foco visible en el panel | recorrido con `Tab` real, no `.focus()` programático (que falsea `:focus-visible`), sobre los controles de `/admin/hero`: todos presentan `outline` o `box-shadow` | aprobado |
| Navegación por teclado del panel | se llega al enlace "Hero" de la barra lateral y se activa con `Enter`, sin ratón | aprobado |
| Reordenar sin ratón | `ListaOrdenable` ofrece botones "Subir" y "Bajar" con `aria-label` descriptivo y anuncia cada movimiento en una región `aria-live`. El arrastrar y soltar nativo no es operable con teclado en ningún navegador, y aquí no es la única vía | aprobado |
| Lighthouse accesibilidad | **100** en las 6 corridas (3 escritorio + 3 móvil) | aprobado |

Sobre el último punto, y para que el 100 no se lea como más de lo que es: **Lighthouse solo
auditó la home pública**, donde efectivamente no hay violaciones. Los 15 nodos de QA-016 y QA-017
están todos en el panel, que Lighthouse nunca visitó por estar detrás del login.

---

## Bloque 8 — Tests automatizados entregados

### Vitest — 112 tests, todos en verde

```bash
pnpm test
#  ✓ tests/unit/humo.test.ts             (9 tests)   — línea base heredada
#  ✓ tests/unit/esquemas.test.ts        (62 tests)   — nuevo
#  ✓ tests/unit/logica-de-negocio.test.ts (41 tests) — nuevo
#  Tests  112 passed (112)
```

| Archivo | Qué cubre |
|---|---|
| `tests/unit/esquemas.test.ts` | Los 12 esquemas Zod con la forma en que un formulario HTML manda los datos de verdad: strings, vacíos, `"on"` de checkbox y números como texto. Incluye el caso de QA-012 fijando que el error viaja en `path: ['coverImageId']` |
| `tests/unit/logica-de-negocio.test.ts` | `siguienteOrden` y el mapeo del reordenamiento; el adaptador de storage local, incluida su **defensa contra el escape con `../`**; el antispam (hash con sal de la IP, cabeceras de proxy, tiempo mínimo de llenado); los tags de caché; y las transformaciones del seed, verificando que ninguna tecnología real colapsa en el mismo slug |

No necesitan Postgres: el cliente de Prisma está sustituido por un doble donde hace falta, y lo
que escribe en disco usa un directorio temporal que se borra al terminar.

### Playwright — 112 escenarios

```bash
PLAYWRIGHT_BASE_URL=http://localhost:3210 pnpm test:e2e
#  95 passed · 17 skipped · 0 fallos inesperados
#  (los "95 passed" incluyen los 3 fallos esperados de QA-012 y QA-015)
```

| Archivo | Exigido por §7 | Escenarios |
|---|---|---|
| `tests/e2e/publico.spec.ts` | "carga del sitio público" | 13 |
| `tests/e2e/admin-acceso.spec.ts` | "login admin" y acceso denegado sin sesión | 22 |
| `tests/e2e/admin-crud.spec.ts` | "CRUD de al menos una entidad de cada tipo" | 8 |
| `tests/e2e/admin-medios.spec.ts` | gestión de imágenes y CV del §5 | 3 |
| `tests/e2e/responsive.spec.ts` | responsive de 375 / 768 / 1280 | 7 |
| `tests/e2e/humo.spec.ts` | línea base heredada | 3 |

### Los dos escenarios marcados `test.fail()`

Describen el comportamiento **correcto** de defectos ya documentados, no lo aceptan. Playwright
los da por buenos mientras fallen y avisa de que "pasaron inesperadamente" el día que se
arreglen, que es exactamente cuando hay que quitarles la marca.

| Escenario | Hallazgo |
|---|---|
| `publicar sin portada avisa al usuario` | QA-012 |
| `movil (375px) > ninguna ruta publica desborda horizontalmente` | QA-015 |

### Los 17 escenarios saltados, con su motivo

| Cuántos | Motivo |
|---|---|
| 10 | Escenarios de escritura en `mobile-chrome`: los dos proyectos de Playwright comparten una única base de Postgres y correrlos en paralelo produciría colisiones que no dicen nada del producto |
| 6 | Batería de medios en ambos proyectos: el driver `local` está prohibido con `NODE_ENV=production` (QA-014) |
| 1 | Auditoría del panel en móvil, ya cubierta en `chromium` |

Ninguno se salta por conveniencia ni para maquillar el resultado.

### Higiene de la base

Cada escenario que escribe deja la base como la encontró: sufijo único por proyecto y reloj en los
nombres, borrado de todo lo creado dentro del mismo test, y lectura del valor original antes de
tocar un singleton para restaurarlo después. Comprobado al cierre:

```
Experience 2 · Project 4 · Skill 21 · SkillCategory 4 · MediaAsset 2 · ContactMessage 0
residuos con marca "qa-": 0 en las cinco tablas
Hero: "AYRTON CATRI" / eyebrow "ᚨᚱᛏᛟᚾ · ᚲᚨᛏᚱᛁ"
AdminUser: activo, failedLoginCount 0, sin bloqueo
public/uploads: solo .gitkeep y cv-ayrton-catri.pdf
```

### Puertas de calidad tras añadir los tests

| Comando | Resultado |
|---|---|
| `pnpm typecheck` | verde |
| `pnpm lint` | verde |
| `pnpm format:check` | verde |
| `pnpm test` | 112 / 112 |
| `pnpm test:e2e` | 0 fallos inesperados |
| `pnpm build` (con caché limpia) | verde, 30 rutas |
| `pnpm build` (dos veces seguidas) | **falla** — QA-001 |
| `/proyectos/<slug>` con la ISR caducada | **500** — QA-001 |

---

## Cobertura del Definition of Done (§7)

| # | Ítem del DoD | Estado | Evidencia |
|---|---|---|---|
| 1 | `docs/architecture-decision.md` y `docs/data-model.md` existen y están justificados | **aprobado** | Ambos presentes. El ADR-001 se leyó completo y su error factual sobre `revalidateTag` ya venía corregido en `bc3834b`; el contrato de tags de §9.2 se verificó vivo (`POST /api/revalidate` invalida los 8 tags y el sitio refleja el cambio) |
| 2 | Todo el contenido migrado y verificado contra la fuente original y el CV | **aprobado con salvedades** | Bloque 3. 15 de 17 decisiones D aplicadas al pie de la letra; D12 y D15 a medias (QA-007, QA-008). Ningún texto perdido, fecha cambiada ni proyecto faltante |
| 3 | `/admin` permite editar el 100% de las secciones de §5 sin tocar código | **parcialmente verificado** | Bloque 5.1. Las 9 pantallas existen y cargan; se ejercitó CRUD completo en Experiencia, Proyectos, Skills, Hero y Medios. Sobre Mí, Contacto y Configuración (salvo el CV) quedan no verificados en escritura. Un camino de edición falla en silencio: QA-012 |
| 4 | El sitio público refleja la identidad "nórdico serio" de §1 | **aprobado** | Paleta `#0B1220` y `#111827` con acento hielo `#7FA8C9` y hueso `#E8E2D5`, Fraunces para titulares e Inter para cuerpo, runas como acento (eyebrow, separadores, marca) y nunca dominando. Es una valoración de diseño, no una medición, y así se marca |
| 5 | Tests E2E cubren login admin, CRUD de al menos una entidad de cada tipo, y carga del sitio público | **aprobado** | Bloque 8. 112 escenarios, 0 fallos inesperados. Añadido además el caso de acceso denegado a las 13 rutas de `/admin` sin sesión |
| 6 | Lighthouse (rendimiento + accesibilidad + SEO) igual o mayor a 90 en la home | **fallido en móvil, aprobado en escritorio** | Bloque 2. Escritorio 95/99/99 en rendimiento, 100 en accesibilidad, 100 en SEO. Móvil: rendimiento **69 / 76 / 78** |
| 7 | `main` solo contiene código aprobado por `qa-tester`, con historial limpio | **NO aprobado** | Este reporte niega la aprobación mientras QA-001 siga vivo |

### Cobertura de los requisitos del panel (§5)

| Requisito | Estado | Evidencia |
|---|---|---|
| Login protegido; ninguna ruta bajo `/admin` accesible sin sesión | **aprobado** | Bloque 1.1: 13 de 13 rutas redirigen con 307 |
| Guardado inmediato con feedback visual (toast éxito/error) | **aprobado con una excepción** | Toasts verificados en todos los guardados probados. La excepción es QA-012 |
| Hero: título, subtítulo, descripción, ubicación, imagen de fondo, botones CTA | **aprobado** | Editado y revertido por la interfaz; validación de servidor comprobada |
| Sobre Mí: texto enriquecido, foto | **no verificado en escritura** | La pantalla carga con sus campos y el selector de foto; no se ejercitó el guardado |
| Experiencia: lista ordenable con todos sus campos | **aprobado** | CRUD completo más reordenamiento persistente |
| Proyectos: lista ordenable con todos sus campos | **aprobado en CRUD, reordenamiento no verificado** | Alta, edición y baja verificadas; el reordenamiento se probó en Experiencia y Skills, no aquí |
| Skills: categorías y su lista de habilidades | **aprobado** | Alta de categoría y de habilidades, reordenamiento persistente y limpieza |
| Contacto: email, redes, mensaje de disponibilidad | **no verificado en escritura** | La pantalla carga con sus campos; el esquema sí está cubierto por tests unitarios |
| Configuración: metadatos SEO, tema, CV reemplazable | **CV aprobado, resto no verificado** | El reemplazo del CV se verificó de punta a punta con huella SHA-256 |
| Imágenes: subir, reemplazar, eliminar, con preview | **aprobado solo contra `pnpm dev`** | QA-014 |
| Todo cambio se refleja sin redeploy manual | **aprobado** | Bloque 5.3 |

---

## Índice de hallazgos

| # | Severidad | Título | Archivo principal |
|---|---|---|---|
| QA-001 | **Bloqueante** | Las páginas de detalle de proyecto devuelven 500 con la caché de datos caliente, y el build falla por lo mismo | `src/app/(public)/proyectos/[slug]/page.tsx:64` |
| QA-002 | Menor (proceso) | El puerto 3000 estaba ocupado por otro proyecto: riesgo de verificar contra la app equivocada | — |
| QA-003 | Menor | Una cuenta desactivada conserva acceso de lectura a todo el panel | `src/proxy.ts` |
| QA-004 | **Mayor** | La home descarga el CV completo (271 KB) en cada visita por el prefetch de `next/link` | `src/components/public/hero.tsx:132` |
| QA-005 | Menor | `/favicon.ico` devuelve 404 y ensucia la consola | `public/` |
| QA-006 | Menor | La imagen de fondo del hero pesa 2,3 MB en origen | `MediaAsset` del hero |
| QA-007 | Menor | 5 de los 12 niveles derivados de GitHub (D12) no se aplicaron | `prisma/seed.ts` |
| QA-008 | Menor | D15 se aplicó a medias: se agregó la etiqueta Angular pero no se corrigió la descripción | `Project` `tensalud-web` |
| QA-009 | **Mayor** | No existen `robots.txt` ni `sitemap.xml` | faltan `src/app/robots.ts` y `sitemap.ts` |
| QA-010 | Menor | El sitio no emite ninguna `og:image` | `SiteSettings.ogImageId` |
| QA-011 | Menor | Sin datos estructurados (JSON-LD) | — |
| QA-012 | **Mayor** | Publicar un proyecto sin portada falla en silencio en el panel | `project-form.tsx` |
| QA-013 | Menor | Dos botones distintos comparten el nombre accesible "Agregar habilidad" | `skills-manager.tsx` |
| QA-014 | No verificable | La subida de archivos no se puede ejercitar en un build de producción | `src/lib/storage/index.ts:46` |
| QA-015 | **Mayor** | Scroll horizontal en `/` y `/proyectos` en todos los móviles | `tarjeta-de-proyecto.tsx:52` |
| QA-016 | **Mayor** | El botón principal de dos pantallas del panel usa un token de color inexistente | `admin/(panel)/experiencia/page.tsx:27` y `proyectos/page.tsx:27` |
| QA-017 | Menor | Texto secundario del panel por debajo de AA en 6 pantallas | `media-manager.tsx`, `message-list.tsx` y otros |
| QA-018 | Menor | El texto de marcador de posición de los formularios queda en 3,33:1 | `src/components/ui/input.tsx:19` |

**Total: 18 hallazgos.** 1 bloqueante, 5 mayores, 11 menores, 1 no verificable.

### Orden sugerido de atención

1. **QA-001**: sin esto no hay despliegue fiable. Es una línea de código.
2. **QA-015** y **QA-004**: afectan a todos los visitantes móviles, que son la mayoría. Los dos
   son cambios de una línea (`min-w-0` y `isDownload = true`) y entre ambos suben el Lighthouse
   móvil.
3. **QA-016** y **QA-012**: el dueño se topa con los dos la primera vez que use el panel en serio.
4. **QA-009**: condiciona que el sitio sea encontrable.
5. El resto puede ir en una segunda pasada.

---

## Veredicto

**No aprobado para `main`.**

QA-001 por sí solo lo impide, y no por el build sino por lo que hace en producción: **las tres
páginas de detalle de proyecto devuelven 500 en cuanto la ISR de una hora caduca** con la caché de
datos —que vive un año— todavía vigente. Está reproducido con el servidor en marcha, con control
positivo y con la traza del error en el log, no inferido de leer el código. Son justamente las
páginas que este rediseño arregló respecto del sitio original, según presume `PR-004`: hoy
pasarían de dar 404 a dar 500 al cabo de una hora.

Dicho eso, y para que el mérito quede donde corresponde: **la mayor parte del sistema aguanta bien
el escrutinio.** La capa de seguridad es genuinamente de doble barrera y lo demostró contra
invocaciones directas por POST; el contenido migrado resistió una comparación campo a campo
contra el CV, el sitio original y el documento de decisiones sin perder una sola frase; y los
comentarios de contraste de `globals.css` resultaron exactos al recalcularlos, algo que casi nunca
ocurre.

Los cinco defectos mayores son todos de arreglo corto y localizado. Con QA-001, QA-004, QA-012,
QA-015 y QA-016 resueltos, y una nueva pasada de Lighthouse móvil que confirme el 90, este trabajo
puede volver a presentarse con expectativas razonables de aprobación.
