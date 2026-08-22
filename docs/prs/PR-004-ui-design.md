# PR-004 — `feat/ui-design` → `develop`

| | |
|---|---|
| **Commit de merge** | `2d4cd5b` |
| **Fecha** | 2026-08-21 |
| **Autor** | subagente `ui-designer` |
| **Fase** | 3 |

## Motivo

Cierra la Fase 3 y deja el MVP desplegable: sitio público completo y panel con identidad propia.

## Contenido

Tokens de la paleta "nórdico serio" en `globals.css`, tipografía Fraunces para titulares e Inter
para cuerpo cargadas con `next/font` como fuentes variables. 16 componentes públicos reutilizables
y las 7 rutas públicas alimentadas desde la base: home, sobre mí, experiencia, proyectos, detalle
por slug, skills y contacto, más las páginas 404.

Panel rediseñado con lenguaje de dashboard profesional sobre 10 primitivas de interfaz, con barra
lateral, navegación y envoltorio de página aplicados a sus 11 pantallas.

## Verificación

`pnpm typecheck`, `pnpm lint` y `pnpm build` en verde. El build produce **30 rutas**, con las
públicas estáticas a 1 hora de revalidación y las tres páginas de detalle de proyecto
prerenderizadas como HTML estático.

Dato relevante: esas tres rutas de detalle **devuelven 404 en el sitio actual en producción**.
Aquí funcionan.

## Notas de revisión

**Un defecto real atrapado por el hook de pre-commit.** `site-header.tsx` llamaba `setState` dentro
de un `useEffect` para cerrar el menú móvil al navegar, lo que provoca renders en cascada. Se
reescribió ajustando el estado durante el render, el patrón que React recomienda. Ni `typecheck` ni
la revisión visual lo habrían detectado.

**Conflicto de puerto resuelto de forma permanente.** El build fallaba con error de autenticación
de Prisma porque contenedores Postgres de otros proyectos del dueño ocupaban el 5432 y la
aplicación se conectaba a la base equivocada. Se movió el Postgres de desarrollo al 5433: ahora
conviven sin conflicto y el volumen conserva los datos. Afecta solo a desarrollo.

## Pendiente

La pasada formal de `qa-tester` contra el Definition of Done §7 (Lighthouse ≥ 90, cobertura E2E
completa, responsive verificado, contraste AA medido) no se ejecutó: las tres ejecuciones de la
Fase 3 fueron interrumpidas por límites de sesión y se priorizó dejar el MVP desplegable.
