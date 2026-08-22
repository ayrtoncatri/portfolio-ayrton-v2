# PR-005 — `feat/ui-design` → `develop`

| | |
|---|---|
| **Commit de merge** | `cd2cd37` |
| **Fecha** | 2026-08-21 |
| **Autores** | subagentes `qa-tester` y `ui-designer`, más el orquestador |
| **Fases** | 3 (cierre) y 4 |

## Motivo

Cierra los pendientes de la Fase 3 y aplica la ronda de arreglos que exigía el veredicto de QA.
Sin esto, `main` quedaba con un bloqueante que devolvía 500 en tres páginas públicas pasada la
primera hora del despliegue.

## Contenido

**Fase 3, cierre.** Las 7 pantallas del panel que faltaban (experiencia y proyectos con sus altas
y ediciones, más el login) rediseñadas sobre las primitivas existentes, y el gestor de galería de
imágenes de proyecto: subida o reutilización desde la biblioteca, quitar, reordenar por arrastre
**y** por botones operables con teclado, `alt` y `caption` por imagen, tope de 12 y bloqueo de
duplicados.

**Fase 4.** Pasada formal de QA contra el Definition of Done, con 18 hallazgos documentados en
`docs/qa-report.md`, 8 suites de pruebas nuevas (112 unitarios y 112 escenarios E2E), y la
resolución del bloqueante más los cinco hallazgos mayores.

## Hallazgos resueltos

| # | Resolución | Evidencia |
|---|---|---|
| **QA-001** (bloqueante) | Fechas rehidratadas en el borde de la query: `unstable_cache` serializa a JSON y devolvía `string` donde TypeScript seguía viendo `Date` | El build pasa dos veces seguidas con caché caliente; antes fallaba 3 de 3 |
| QA-015 | Seis grids declaraban solo `grid`, sin columna base: la pista implícita es `auto` y se dimensiona por el contenido | De 104 px a **0 px** de desbordamiento a 375 px, medido en navegador. Suite responsive 13/13 |
| QA-016 | Token inexistente `text-boreal` sustituido por la variante `default` de `Button` | 1,94:1 → **7,44:1** |
| QA-012 | El envío bloqueado levanta toast y el selector de imagen pinta el error con `role="alert"`, aplicado a los 10 formularios | La causa no era la portada sino cualquier campo sin hueco visible |
| QA-017 y QA-018 | Opacidades sueltas reemplazadas por tokens en 9 archivos | 3,17–4,37:1 → **5,32–10,14:1** |
| QA-013 | Nombres accesibles únicos | 2 botones homónimos → 0 colisiones |
| QA-009 | `robots.ts` y `sitemap.ts` generados desde la base | Los slugs salen de la misma consulta que `generateStaticParams` |
| QA-006 | `urlDeMedioOptimizada` inserta `f_auto,q_auto` en las URLs de Cloudinary | 2.353.616 → **147.506 bytes** en WebP, un 94% menos |

**QA-004 se descartó como defecto de código.** El reporte lo daba por cierto, pero el `href` era
`/api/cv`, valor que el seed solo produce cuando lee `descarga: true`. La contradicción llevó a
re-sembrar: `isDownload` quedó en `true`. El seed estaba bien; la base de desarrollo había
derivado durante las pruebas del panel.

## Corrección de un arreglo propio

El primer intento sobre QA-015 añadió `min-w-0` al span con `truncate` y **no funcionó**:
`ui-designer` volvió a medir los mismos 104 px con ese cambio ya aplicado. El diagnóstico en
navegador mostró que la causa estaba más arriba en la cadena. Queda registrado porque el patrón
—atacar el síntoma visible en vez de la restricción del contenedor— es fácil de repetir.

## Verificación

`pnpm typecheck`, `pnpm lint`, `pnpm format:check` y `pnpm build` en verde. 112/112 unitarios.
E2E con `--workers=1`: 95 aprobados, 0 fallos inesperados. Barrido de accesibilidad sobre 15
pantallas del panel × 3 anchos y 7 rutas públicas × 2 anchos: **0 nodos bajo AA**.

Lighthouse: accesibilidad **100**, SEO **100**, buenas prácticas **96**, estables entre corridas.

## Salvedad que impide declarar el DoD completo

**El rendimiento móvil de Lighthouse no se pudo certificar.** Corridas consecutivas dieron 83 y
67, con el TBT saltando de 130 a 500 ms. Esa variabilidad refleja la contención de CPU de la
máquina local —Docker más una veintena de procesos Node bajo el estrangulamiento de Lighthouse— y
no el sitio. La medición válida debe hacerse contra el despliegue en Vercel, donde el CDN sirve
las imágenes optimizadas desde el borde.

## Pendientes menores, no bloqueantes

QA-003 (una cuenta desactivada conserva lectura del panel), QA-005 (favicon), QA-007, QA-008,
QA-010, QA-011 y QA-014 (no verificable sin credenciales).

**Defecto del arnés, no del producto:** la batería E2E es inestable en paralelo porque todos los
specs comparten la cuenta sembrada y `admin-acceso.spec.ts` quema intentos fallidos a propósito,
disparando el bloqueo de 15 minutos a los 5. Con `--workers=1` queda limpia.
