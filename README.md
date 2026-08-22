# Portfolio Ayrton Catri — v2

Rediseno y re-arquitectura del portfolio personal: de sitio estatico a plataforma
con panel de administracion propio.

La especificacion completa vive en [PROJECT_BRIEF.md](PROJECT_BRIEF.md). La decision
de stack y sus razones, en [docs/architecture-decision.md](docs/architecture-decision.md).

## Stack

| Pieza | Version |
|---|---|
| Node | 20.19.4 (fijada en `.nvmrc`; Prisma 7 exige `^20.19`) |
| pnpm | 10.13.1 |
| Next.js | 16.3.1 (App Router, Turbopack) |
| React | 19.2 |
| TypeScript | 5.9 en modo `strict` |
| Tailwind CSS | 4 |
| PostgreSQL | 16 en Docker (desarrollo y QA) |
| Prisma | 7.9 con `@prisma/adapter-pg` |
| Auth.js | `5.0.0-beta.32` (version exacta) |
| Zod · React Hook Form | 4 · 7 |
| Vitest · Playwright | tests unitarios · E2E |

## Setup local, paso a paso

Cada paso de esta seccion se ejecuto y se verifico en Windows 11 con Docker Desktop 28.4.0.

### 1. Clonar e instalar

```bash
git clone <repo> portfolio-ayrton-new
cd portfolio-ayrton-new
pnpm install
```

### 2. Variables de entorno

```bash
cp .env.example .env
```

Abre `.env` y completa, como minimo:

| Variable | Que poner en desarrollo |
|---|---|
| `DATABASE_URL` | Ya viene lista para el `docker-compose.yml` de este repo. |
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `CONTACT_IP_SALT` | `openssl rand -hex 16` |
| `REVALIDATE_SECRET` | `openssl rand -hex 32` |
| `SEED_ADMIN_EMAIL` | Tu correo de acceso al panel. |
| `SEED_ADMIN_PASSWORD` | Minimo 12 caracteres, con mayuscula, minuscula y numero. |

`.env.example` documenta las 16 variables una por una: para que sirve cada una, si es
obligatoria y que formato tiene. **Nunca commitees tu `.env`.**

### 3. Levantar PostgreSQL

```bash
docker compose up -d
```

Levanta `postgres:16-alpine` con volumen persistente `portfolio_ayrton_pgdata`, atado
a `127.0.0.1:5432` (no se expone a la red).

Comprobar que quedo sano antes de seguir:

```bash
docker compose ps
# STATUS debe decir (healthy)
```

> **Si el puerto 5432 esta ocupado** por otro contenedor o por un PostgreSQL instalado
> en el sistema, `docker compose up -d` falla con `port is already allocated`. Detén el
> otro servicio, o cambia el mapeo de puertos en `docker-compose.yml` **y** el puerto de
> `DATABASE_URL` en tu `.env`.

Apagar sin perder datos: `docker compose down`.
Borrar tambien el volumen: `docker compose down -v`.

### 4. Migrar

```bash
pnpm db:generate      # genera el cliente de Prisma en src/generated/prisma
pnpm db:migrate       # aplica las migraciones versionadas de prisma/migrations
```

En un entorno ya desplegado se usa `pnpm db:migrate:deploy`, que aplica sin preguntar y
sin generar migraciones nuevas.

### 5. Sembrar el contenido

```bash
pnpm db:seed
```

El seed lee `content-source/*.md` y `docs/cv-ayrton-catri.pdf`, y aplica las
resoluciones de `docs/decisiones-contenido.md`. Es **idempotente**: correrlo dos veces
deja la base identica.

Al terminar imprime dos bloques:

- **Conteo por entidad** — lo que `qa-tester` contrasta contra `content-source/`.
- **Huecos, decisiones y provisionales** — cada campo que se sembro con un valor por
  defecto, cada decision de contenido aplicada y cada valor que el dueno debe revisar
  desde el panel. Nada se aplica en silencio.

Si prefieres crear el usuario administrador aparte del seed:

```bash
pnpm admin:create              # lo crea si no existe
pnpm admin:create -- --reset   # ademas reescribe su contrasena
```

### 6. Arrancar

```bash
pnpm dev
```

- Sitio publico: <http://localhost:3000>
- Panel: <http://localhost:3000/admin> (rebota a `/admin/login` si no hay sesion)

Entra con `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` y **cambia la contrasena** en
`/admin/cuenta`.

## Scripts

| Script | Que hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo. |
| `pnpm build` | Build de produccion con Turbopack. |
| `pnpm build:webpack` | Mismo build con webpack. Salida documentada si Turbopack diera problemas (ADR R-3). |
| `pnpm start` | Sirve el build de produccion. |
| `pnpm lint` / `pnpm lint:fix` | ESLint (`next lint` fue eliminado en Next 16). |
| `pnpm typecheck` | `tsc --noEmit`. |
| `pnpm format` / `pnpm format:check` | Prettier. |
| `pnpm test` / `pnpm test:watch` | Tests unitarios con Vitest. |
| `pnpm test:e2e` | Tests E2E con Playwright. |
| `pnpm db:generate` | Genera el cliente de Prisma. |
| `pnpm db:migrate` | Crea y aplica migraciones en desarrollo. |
| `pnpm db:migrate:deploy` | Aplica migraciones en un entorno desplegado. |
| `pnpm db:seed` | Siembra el contenido desde `content-source/`. |
| `pnpm db:reset` | **Destructivo.** Borra la base y la reconstruye desde cero. |
| `pnpm db:studio` | Prisma Studio. |
| `pnpm admin:create` | Crea o actualiza el administrador leyendo `SEED_ADMIN_*`. |

## Tests

```bash
pnpm test                        # unitarios
pnpm exec playwright install     # una sola vez: descarga los navegadores
pnpm test:e2e                    # E2E (necesita Postgres arriba y base sembrada)
```

Playwright levanta `pnpm dev` por su cuenta y reutiliza el servidor si ya hay uno
escuchando en `PLAYWRIGHT_BASE_URL`.

## Como se refleja un cambio del panel en el sitio publico

Sin redeploy. La estrategia esta en el ADR §9.2 y se implementa asi:

1. Cada consulta de `src/server/queries/*` marca su resultado con el tag de su seccion
   (`hero`, `about`, `experience`, `projects`, `project:<slug>`, `skills`, `contact`,
   `settings`, `media`). Los nombres viven **solo** en `src/lib/cache-tags.ts`.
2. Cada Server Action de `src/server/actions/*` termina llamando `updateTag(...)` con
   los tags que toco. Un guardado que no invalida es un bug.
3. Las rutas publicas llevan ademas `export const revalidate = 3600` como red de
   seguridad: si alguna vez se perdiera una invalidacion, el desfase maximo es una hora.

**Escrituras que NO pasan por el panel** (el seed, una migracion de datos, un script)
ocurren fuera de una request y por eso no pueden usar `updateTag`. Para esas existe
`POST /api/revalidate`, autorizado con la cabecera `x-revalidate-secret`
(`REVALIDATE_SECRET`) o con una sesion de administrador:

```bash
curl -X POST http://localhost:3000/api/revalidate \
  -H "x-revalidate-secret: $REVALIDATE_SECRET" \
  -H 'content-type: application/json' \
  -d '{"tags":["settings","projects"]}'      # sin cuerpo, invalida todos
```

`pnpm db:seed` ya lo llama solo al terminar si `NEXT_PUBLIC_SITE_URL` y
`REVALIDATE_SECRET` estan definidas; si el servidor esta apagado, lo avisa en el log.

## Imagenes y CV

El almacenamiento esta detras de un adaptador con una sola interfaz
(`src/lib/storage/`). El interruptor es `STORAGE_DRIVER`, y **ningun otro archivo lee
esa variable**:

| `STORAGE_DRIVER` | Donde escribe | Notas |
|---|---|---|
| `local` | `STORAGE_LOCAL_DIR` (por defecto `./public/uploads`, ignorado por git) | Solo desarrollo. La fabrica lo **rechaza** si `NODE_ENV=production`, porque el filesystem de Vercel es efimero. |
| `cloudinary` | Cuenta de Cloudinary | Necesita `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`. |
| `vercel-blob` | Vercel Blob | Necesita `BLOB_READ_WRITE_TOKEN`. |

Si falta una variable del driver elegido, el adaptador falla **al construirse**, con un
mensaje que dice cual falta — nunca a mitad de una subida.

El CV usa exactamente el mismo mecanismo (`kind = DOCUMENT`). El sitio publico enlaza
siempre a `/api/cv`, que redirige al PDF vigente: reemplazarlo desde el panel no obliga
a editar ningun enlace.

## Estructura

```
prisma/schema.prisma      Esquema (transcripcion de docs/data-model.md §4)
prisma/migrations/        Migraciones versionadas y reproducibles
prisma/seed.ts            Seed idempotente; lee content-source/
prisma/seed/              Lector de frontmatter, decisiones de contenido y log
scripts/create-admin.ts   Alta del administrador desde variables de entorno

src/app/(publico)         Server Components. Leen solo de src/server/queries
src/app/admin/login       Unica ruta de /admin accesible sin sesion
src/app/admin/(panel)     Panel. Layout con guardia + un modulo por seccion
src/app/api/cv            Redireccion dinamica al CV vigente
src/app/api/revalidate    Invalidacion de cache fuera de una Server Action
src/proxy.ts              Guardia de /admin (ex middleware.ts en Next 16)

src/server/queries/       Lecturas cacheadas y etiquetadas. Nada de escritura
src/server/actions/       Server Actions: requireAdmin -> Zod -> Prisma -> updateTag
src/lib/schemas/          Esquemas Zod. Unica fuente de validacion (cliente y servidor)
src/lib/storage/          Adaptador de storage (local | cloudinary | vercel-blob)
src/lib/auth/             Unico punto de contacto con next-auth
src/lib/cache-tags.ts     Tags canonicos de cache
src/lib/db.ts             Singleton de PrismaClient
src/components/admin/     Formularios y controles del panel
```

Tres reglas que el codigo respeta sin excepciones:

1. Una Server Action jamas confia en el cliente: siempre `requireAdmin()` →
   `schema.parse()` → escritura → invalidacion de tags.
2. El sitio publico filtra siempre por `isPublished` / `isVisible`; el panel nunca.
3. Ninguna consulta selecciona `passwordHash`, y ninguna consulta publica selecciona el
   telefono del dueno.

## Estado por fase

| Fase | Alcance | Estado |
|------|---------|--------|
| 0 | Bootstrap del repo y subagentes | completada |
| 1 | Arquitectura + research de contenido | completada |
| 2 | Backend, datos y panel admin | completada |
| 3 | Diseno "nordico serio" + QA | pendiente |
| 4 | Integracion y entrega | pendiente |

## Documentacion

- [PROJECT_BRIEF.md](PROJECT_BRIEF.md) — especificacion maestra
- [docs/architecture-decision.md](docs/architecture-decision.md) — ADR-001, decision de stack
- [docs/data-model.md](docs/data-model.md) — modelo de datos
- [docs/decisiones-contenido.md](docs/decisiones-contenido.md) — autoridad del seed
- [content-source/](content-source/) — contenido migrado del sitio actual
- [docs/prs/](docs/prs/) — registro de pull requests integrados
