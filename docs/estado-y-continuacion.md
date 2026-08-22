# Estado del proyecto y cómo continuar

**Última actualización:** 2026-08-21, 04:30
**Para qué sirve:** retomar el trabajo tras un corte por límite de sesión, sin releer toda la
conversación ni reconstruir el contexto desde cero.

## Dónde estamos

| Fase | Alcance | Estado |
|------|---------|--------|
| 0 | Bootstrap del repositorio y subagentes | completada |
| 1 | Arquitectura y research de contenido | completada |
| 2 | Backend, datos y panel de administración | completada |
| 3 | Diseño "nórdico serio" y sitio público | **completada al 90%** |
| 4 | QA formal contra el Definition of Done | **en curso** |

El repositorio está publicado en <https://github.com/ayrtoncatri/portfolio-ayrton-v2> con las 6
ramas empujadas. `main` tiene el MVP desplegable.

## Arrancar el entorno

```bash
docker compose up -d          # Postgres en el puerto 5433, NO el 5432
pnpm install
pnpm dev
```

**El puerto es 5433.** El 5432 lo ocupan contenedores de otros proyectos del dueño
(`beatbox-postgres`, `medicamentos_db`, `anbp_postgres`). Si Prisma da error de autenticación, es
que se conectó a la base equivocada.

Los puertos 3000, 3001 y 3002 también suelen estar ocupados por otros proyectos.

Credenciales del panel: están en `.env`, variables `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD`.
El usuario ya está sembrado y activo en la base.

## Pendientes, en orden de prioridad

### 1. Bloqueantes de QA (arreglar antes de tocar `main`)

Ver `docs/qa-report.md` para el detalle reproducible de cada uno.

| # | Hallazgo | Severidad |
|---|---|---|
| QA-003 | Una cuenta desactivada conserva acceso de **lectura** a todo el panel. La escritura sí se bloquea. | alta |
| QA-001 | El build de producción falla al ejecutarse dos veces seguidas con caché caliente | media |
| QA-004 | La home descarga el CV completo (271 KB) en cada visita por el prefetch de `next/link` | media |
| QA-005 | `/favicon.ico` devuelve 404 | baja |
| QA-002 | El puerto 3000 estaba ocupado por otro proyecto durante las pruebas | informativo |

### 2. Cerrar la Fase 3

Trabajo de `ui-designer`, que quedó a medias por el límite semanal:

- **7 pantallas del panel sin rediseñar**: `admin/experiencia` (listado, `nueva`, `[id]`),
  `admin/proyectos` (listado, `nuevo`, `[id]`) y `admin/login`. Las otras 9 ya usan las primitivas
  de `src/components/ui/`.
- **Gestor de galería de imágenes de proyecto sin UI.** `project-form.tsx` ya carga `galeria` en el
  estado del formulario, pero no hay interfaz para agregar ni quitar imágenes: solo hay selectores
  para portada y og:image.

### 3. Cerrar la Fase 4

Completar la pasada de QA y documentar el veredicto final en `docs/qa-report.md`.

### 4. Integrar y publicar

`test/qa` y `feat/ui-design` → `develop` con sus PR documentados en `docs/prs/`, luego `develop` →
`main`, y `git push origin --all`.

## Decisiones ya tomadas — no reabrir

- **Stack: Opción A** (PostgreSQL + Prisma 7 + Auth.js + Zod + React Hook Form). Confirmada por el
  dueño pese a que la matriz del ADR favorecía a Payload. Ver `docs/architecture-decision.md`.
- **Las 17 discrepancias de contenido están resueltas** en `docs/decisiones-contenido.md`, que es
  la autoridad del seed.
- **Tres campos de experiencia son provisionales** (fechas de término de Evoluciona e Intellicore,
  modalidad de Intellicore): se sembraron con la versión del sitio y el dueño los corrige desde el
  panel.
- **Formulario de contacto con envío real vía Resend**, no mock.
- **El teléfono no se publica** en el sitio.
- **Niveles de skills derivados de los repos de GitHub del dueño**, no del CV ni del sitio.

## Cosas que no se pueden verificar en local

Sin credenciales, y por tanto sin probar nunca:

- Drivers de Cloudinary y Vercel Blob. Solo se ejercitó el driver `local`.
- Envío real de Resend. Solo se probó su rama de fallo.

La primera subida de imagen en producción será también su primera prueba real.

## Antes de desplegar

Ver `docs/despliegue-vercel.md`. Los dos errores que más fácil se cometen:

1. `STORAGE_DRIVER=local` está **prohibido** en producción: el filesystem de Vercel es efímero y la
   app se niega a arrancar.
2. Las migraciones van contra la **conexión directa**, no contra el pooler.

Y una tarea de contenido: **reemplazar el fondo del hero**, que hoy apunta a una imagen de
Cloudinary de 2,2 MB y hunde la métrica de Lighthouse.

## Cambios hechos en la máquina del dueño, fuera del repositorio

1. `%LOCALAPPDATA%\Docker\run` renombrado a `run-roto-20260821072001` porque dos sockets huérfanos
   impedían arrancar el engine. **Se puede borrar.**
2. El contenedor `medicamentos_db` quedó detenido. Tiene `restart: always`, así que volverá a
   competir por el 5432 — ya no importa, porque este proyecto usa el 5433.
3. Se instaló el navegador chromium de Playwright.
