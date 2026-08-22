# Tests

| Carpeta | Corredor | Comando |
|---|---|---|
| `tests/unit/` | Vitest | `pnpm test` |
| `tests/e2e/` | Playwright | `pnpm test:e2e` |

La infraestructura la deja lista `backend-engineer` (Fase 2); los escenarios los
escribe `qa-tester` (Fase 3), segun el Definition of Done del `PROJECT_BRIEF.md` §7.

## Antes de correr los E2E

1. `pnpm exec playwright install` (una sola vez: descarga los navegadores).
2. `docker compose up -d` y `pnpm db:migrate` + `pnpm db:seed`, porque los
   escenarios leen contenido real de la base.

`playwright.config.ts` levanta `pnpm dev` automaticamente y reutiliza el servidor
si ya hay uno escuchando en `PLAYWRIGHT_BASE_URL` (por defecto
`http://localhost:3000`).
