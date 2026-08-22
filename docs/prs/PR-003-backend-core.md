# PR-003 — `feat/backend-core` → `develop`

| | |
|---|---|
| **Commit de merge** | `5a9f4c5` |
| **Fecha** | 2026-08-21 |
| **Autor** | subagente `backend-engineer` |
| **Fase** | 2 |

## Motivo

Sin capa de datos no hay panel ni sitio público. Es la base sobre la que se construyó la Fase 3.

## Contenido

Scaffolding de Next 16 + TypeScript estricto + Tailwind 4 con ESLint, Prettier, Husky, Vitest y
Playwright. Esquema Prisma con 22 modelos y 6 enums, migración inicial y seed idempotente que lee
`content-source/` aplicando `docs/decisiones-contenido.md` como autoridad. Autenticación del panel
con Auth.js, 10 server actions con validación Zod en servidor, reordenamiento transaccional,
adaptador de storage con drivers local, Cloudinary y Vercel Blob, y formulario de contacto con
Resend y antispam.

## Verificación

`pnpm typecheck`, `pnpm lint`, `pnpm test` (9), `pnpm test:e2e` (6), `pnpm build` y
`pnpm build:webpack`, más migración desde cero y seed ejecutado dos veces con conteos idénticos.
El orquestador reverificó typecheck, lint y tests de forma independiente.

## Notas de revisión

**Encontró un error factual en el ADR y lo corrigió.** El documento indicaba usar
`revalidateTag(tag, 'max')`; leyendo el código de Next resulta que el perfil `'max'` traduce a
*expire: nunca*, de modo que esa llamada no invalida nada. Comprobado en caliente. Se corrigió el
ADR en `bc3834b` porque `ui-designer` lee ese documento.

**Doble capa de defensa verificada empíricamente:** desactivando una cuenta en la base con el JWT
aún válido, el proxy dejó pasar la navegación y la mutación fue rechazada en servidor.
`requireAdmin()` revalida contra la base, no contra el token.

## Desviaciones aceptadas

Endpoint `/api/revalidate` no previsto en el ADR, necesario porque el seed escribe fuera de una
request. Tres proyectos quedan publicados sin portada, contra la regla del modelo, para no vaciar
el sitio público. La escala numérica de skills (Avanzado 90 / Intermedio 70 / Básico 45) es un
supuesto del agente, registrado como tal en el log del seed.

## Sin verificar

Cloudinary y Vercel Blob no se probaron contra cuentas reales por falta de credenciales; solo se
ejercitó el driver `local`. El envío real de Resend tampoco, solo su rama de fallo.
