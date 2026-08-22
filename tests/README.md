# Tests

| Carpeta | Corredor | Comando |
|---|---|---|
| `tests/unit/` | Vitest | `pnpm test` |
| `tests/e2e/` | Playwright | `pnpm test:e2e` |

La infraestructura la dejó lista `backend-engineer` (Fase 2); los escenarios los escribió
`qa-tester` (Fase 4), contra el Definition of Done del `PROJECT_BRIEF.md` §7.

## Unitarios (`pnpm test`)

| Archivo | Qué cubre |
|---|---|
| `unit/humo.test.ts` | Línea base heredada de la Fase 2 |
| `unit/esquemas.test.ts` | Los 12 esquemas Zod, con la forma en que un formulario HTML manda los datos de verdad: strings, vacíos, `"on"` de los checkboxes y números como texto |
| `unit/logica-de-negocio.test.ts` | Cálculo de orden, adaptador de storage local (incluida la defensa contra `../`), antispam del formulario, tags de caché y transformaciones del seed |

No necesitan Postgres: el cliente de Prisma está sustituido por un doble donde hace falta, y lo
que escribe en disco usa un directorio temporal propio que se borra al terminar.

## E2E (`pnpm test:e2e`)

| Archivo | Qué cubre | Dónde corre |
|---|---|---|
| `e2e/humo.spec.ts` | Línea base heredada | los dos proyectos |
| `e2e/publico.spec.ts` | Carga de las 7 rutas públicas, detalle de proyecto, 404, contenido migrado, CV, zoom, `alt`, salto al contenido | los dos proyectos |
| `e2e/admin-acceso.spec.ts` | Login correcto e incorrecto, 13 rutas protegidas sin sesión, cierre de sesión, foco visible y navegación por teclado | los dos proyectos; el teclado solo en `chromium` |
| `e2e/admin-crud.spec.ts` | CRUD y reordenamiento de Experiencia, Proyectos, Skills y Hero | solo `chromium` |
| `e2e/admin-medios.spec.ts` | Subir, editar, eliminar imágenes y reemplazar el CV | solo `chromium` **y solo contra `pnpm dev`** |
| `e2e/responsive.spec.ts` | Desbordamiento horizontal y navegación a 375, 768 y 1280 px | los dos proyectos |

### Por qué algunos escenarios se saltan a propósito

- **Escritura solo en `chromium`.** Los dos proyectos de Playwright comparten una única base de
  Postgres. Correr las mutaciones en paralelo produciría colisiones que no dicen nada del
  producto.
- **Medios solo contra `pnpm dev`.** `src/lib/storage/index.ts` prohíbe `STORAGE_DRIVER="local"`
  cuando `NODE_ENV=production`, porque el filesystem de Vercel es efímero. Sin credenciales de
  Cloudinary ni de Vercel Blob no hay forma de ejercitar la subida contra `pnpm start`. Los
  escenarios lo detectan y se saltan con motivo explícito en vez de fallar.
- **Login en serie.** `verificarCredenciales` bloquea la cuenta 15 minutos tras 5 intentos
  fallidos. En paralelo, un worker bloquearía a los demás.

### Escenarios marcados `test.fail()`

Describen el comportamiento **correcto** de defectos ya documentados. Playwright los da por buenos
mientras fallen y avisa de que "pasaron inesperadamente" el día que se arreglen, que es justo
cuando hay que quitarles la marca.

| Escenario | Hallazgo |
|---|---|
| `publicar sin portada avisa al usuario` | QA-012 |
| `movil (375px) > ninguna ruta publica desborda horizontalmente` | QA-015 |

## Antes de correr los E2E

1. `pnpm exec playwright install` (una sola vez: descarga los navegadores).
2. `docker compose up -d`, `pnpm db:migrate` y `pnpm db:seed`: los escenarios leen contenido real.
   **Postgres escucha en el 5433**, no en el 5432(`PR-004`).
3. Levantar el servidor contra el que se quiere probar:

```bash
# Build de producción, que es contra lo que se valida el Definition of Done
pnpm build && PORT=3210 NEXT_PUBLIC_SITE_URL=http://localhost:3210 \
  AUTH_URL=http://localhost:3210 pnpm start
PLAYWRIGHT_BASE_URL=http://localhost:3210 pnpm test:e2e

# Servidor de desarrollo, necesario SOLO para la batería de medios
PORT=3211 NEXT_PUBLIC_SITE_URL=http://localhost:3211 \
  AUTH_URL=http://localhost:3211 pnpm dev -p 3211
PLAYWRIGHT_BASE_URL=http://localhost:3211 pnpm test:e2e tests/e2e/admin-medios.spec.ts
```

`playwright.config.ts` levanta `pnpm dev` por su cuenta si no hay nada escuchando en
`PLAYWRIGHT_BASE_URL`, y reutiliza el servidor si ya lo hay.

**Ojo con el puerto 3000:** en la máquina del dueño conviven servidores de otros proyectos. Si se
usa el puerto por defecto se puede acabar probando contra otra aplicación y creyendo que el
portfolio está roto (o sano). Fijar `PLAYWRIGHT_BASE_URL` a un puerto propio evita el problema.

## Higiene de datos

Cada escenario que escribe deja la base como la encontró: los nombres llevan un sufijo único por
proyecto y reloj, y todo lo creado se borra dentro del mismo test. El CV y el título del hero se
leen antes de tocarlos y se restauran al valor original.
