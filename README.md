# Portfolio Ayrton Catri — v2

Rediseño y re-arquitectura del portfolio personal: de sitio estático a plataforma con panel de
administración propio, donde todo el contenido se edita sin tocar código.

**Stack:** Next.js 16 (App Router) · TypeScript estricto · Tailwind CSS 4 · PostgreSQL · Prisma 7 ·
Auth.js · Zod · React Hook Form · Framer Motion.

## Qué hace

- **Sitio público** con identidad "nórdico serio": Hero, Sobre Mí, Experiencia, Proyectos con
  detalle por slug, Skills y Contacto con formulario funcional.
- **Panel `/admin`** protegido, con un módulo de edición por sección: textos, imágenes, listas
  ordenables de experiencia y proyectos, categorías de skills, datos de contacto, metadatos SEO y
  reemplazo del CV descargable.
- **Los cambios del panel se reflejan en el sitio público sin redeploy**, mediante invalidación
  por tags.

## Setup local

Requisitos: Node 20.19+ (hay `.nvmrc`), pnpm 10+, Docker.

```bash
pnpm install
```

Levanta PostgreSQL en Docker. **Usa el puerto 5433**, no el 5432, para no chocar con otros
proyectos:

```bash
docker compose up -d
```

Copia `.env.example` a `.env` y rellena lo que falte. Para desarrollo, los valores por defecto de
la base ya coinciden con `docker-compose.yml`.

```bash
pnpm db:migrate:deploy
pnpm db:seed
pnpm dev
```

El seed carga el contenido real desde `content-source/` y crea el usuario administrador con las
credenciales de `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD`.

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción (genera el cliente Prisma antes) |
| `pnpm typecheck` | TypeScript sin emitir |
| `pnpm lint` | ESLint |
| `pnpm test` | Unitarios con Vitest |
| `pnpm test:e2e` | End to end con Playwright |
| `pnpm db:migrate` | Migración en desarrollo |
| `pnpm db:seed` | Siembra el contenido (idempotente) |
| `pnpm db:studio` | Prisma Studio |
| `pnpm admin:create` | Crea un administrador sin sembrar contenido |

Hay un hook de pre-commit (Husky + lint-staged) que corre Prettier, ESLint y `typecheck` sobre lo
que vas a commitear.

## Despliegue

Ver **[docs/despliegue-vercel.md](docs/despliegue-vercel.md)**: nombres de las variables de
entorno, ajustes del proyecto en Vercel, orden correcto de migración y seed, y los límites
conocidos de este MVP.

## Documentación

| Documento | Contenido |
|---|---|
| [PROJECT_BRIEF.md](PROJECT_BRIEF.md) | Especificación maestra del proyecto |
| [docs/architecture-decision.md](docs/architecture-decision.md) | ADR-001: por qué stack custom y no un CMS |
| [docs/data-model.md](docs/data-model.md) | Modelo de datos completo |
| [docs/decisiones-contenido.md](docs/decisiones-contenido.md) | Resolución de las 17 discrepancias de contenido |
| [docs/despliegue-vercel.md](docs/despliegue-vercel.md) | Guía de despliegue |
| [docs/prs/](docs/prs/) | Registro de los pull requests integrados |
| [content-source/](content-source/) | Contenido migrado del sitio anterior |

## Estado

| Fase | Alcance | Estado |
|------|---------|--------|
| 0 | Bootstrap del repositorio y subagentes | completada |
| 1 | Arquitectura y research de contenido | completada |
| 2 | Backend, datos y panel de administración | completada |
| 3 | Diseño "nórdico serio" y sitio público | completada |
| 4 | QA formal contra el Definition of Done | **pendiente** |

La Fase 4 no se ejecutó: las ejecuciones de la Fase 3 fueron interrumpidas por límites de sesión y
se priorizó dejar el MVP desplegable. Falta la pasada de `qa-tester` con Lighthouse, cobertura E2E
completa, responsive verificado y contraste AA medido. Ver
[docs/prs/PR-004-ui-design.md](docs/prs/PR-004-ui-design.md).

## Verificación actual

`pnpm typecheck`, `pnpm lint` y `pnpm build` en verde. El build produce 30 rutas, con las páginas
de detalle de proyecto prerenderizadas como HTML estático.
