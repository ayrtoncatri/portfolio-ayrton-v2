# PR-001 — `feat/architecture` → `develop`

| | |
|---|---|
| **Rama origen** | `feat/architecture` |
| **Rama destino** | `develop` |
| **Commit de merge** | `18bd1d8` |
| **Fecha** | 2026-08-20 |
| **Autor** | subagente `solutions-architect` |
| **Fase** | 1 |
| **Estado** | integrado |

## Motivo del merge

La Fase 2 (backend) está bloqueada por completo hasta que exista una decisión de stack
justificada y un modelo de datos sin huecos. Ambos documentos son la especificación de
implementación de `backend-engineer`: sin ellos no hay esquema que migrar, ni contrato de
validación, ni interfaz de storage que construir.

## Diff

```
docs/architecture-decision.md |  549 ++++++++++++
docs/data-model.md            | 1422 ++++++++++++++++++++++++++++
2 files changed, 1971 insertions(+)
```

Solo agrega archivos bajo `docs/`. Cero modificaciones, cero eliminaciones, sin conflictos con
PR-002 (rutas disjuntas).

## Commits

- `9f9e6e3` — `docs: decidir arquitectura del portfolio (ADR-001), stack custom sobre CMS`
- `aaed4a9` — `docs: definir modelo de datos completo del portfolio`

## Contenido

### `docs/architecture-decision.md` (ADR-001)

Decisión: **Opción A — PostgreSQL + Prisma 7 + Auth.js + Zod + React Hook Form**, por sobre
Payload CMS embebido.

Incluye contexto y dimensión real del dominio, verificaciones de compatibilidad con resultados
reales, las dos opciones evaluadas, matriz de decisión ponderada, la decisión con su
argumentación, condiciones explícitas que la invertirían, consecuencias y deuda técnica aceptada,
riesgos con mitigación, estrategia de revalidación sin redeploy, stack final con versiones
verificadas, supuestos declarados y fuentes consultadas.

### `docs/data-model.md`

Las 9 entidades exigidas por el brief más `MediaAsset` como soporte del adaptador de storage.
Incluye diagrama ER en Mermaid, catálogo campo por campo, esquema Prisma de referencia, índices
justificados por consulta, contrato de ordenamiento para listas reordenables, reglas Zod con
mensajes en español, interfaz del adaptador de storage y forma del seed desde `content-source/`.

## Notas de revisión

**La matriz favorece a la opción que no se eligió, y el ADR lo dice.** Con los pesos aplicados,
Payload puntúa 3,93 contra 3,60 del stack custom: es superior en tiempo de desarrollo y
extensibilidad, mientras que el stack custom gana en mantenibilidad y costo de hosting. La
decisión es un juicio argumentado por encima de la matriz, no un resultado aritmético. Dejar
visible esa tensión es correcto, pero convierte la elección en una decisión de negocio que el
dueño debe validar, no en un tecnicismo delegable.

**La verificación de Payload salió distinta de lo esperado.** El soporte para Next 16 existe y es
oficial, pero condicionado: `@payloadcms/next@3.88.0` no soporta la banda 15.5–16.1.x, donde cae
justamente el Next 16.0.7 del sitio actual. No obliga a bajar de versión sino a subir, algo
trivial en un proyecto nuevo. El argumento en contra de Payload no es incompatibilidad, sino el
acoplamiento a una ventana de versiones estrecha y móvil.

**Riesgo abierto dentro de la opción elegida:** `next-auth` v5 sigue en beta. Mitigado fijando
versión exacta y aislando el proveedor tras `src/lib/auth/`, con `better-auth` estable como
salida documentada.

## Supuestos pendientes de confirmación humana

La decisión se invierte a Opción B si alguno resulta falso:

- **S-1** — No existe un plazo duro menor a una semana.
- **S-2** — El dueño acepta ser responsable de mantener el código del panel.
- **S-3** — El alcance se mantiene en portfolio: sin blog, sin multi-idioma, sin segundo editor.

Secundarios: markdown en vez de WYSIWYG (S-4), Vercel Blob o Cloudinary indistinto (S-5), se
conserva el formulario de contacto público (S-6).

## Qué desbloquea

La Fase 2 completa. `backend-engineer` implementa contra estos dos documentos.

## Restricción operativa registrada

Node 20.19.4 cumple el requisito de Prisma 7 (`^20.19`) por 0.0.4 de margen. **No bajar de
20.19.**
