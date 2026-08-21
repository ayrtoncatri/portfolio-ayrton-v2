# Rediseño Portfolio Ayrton Catri — Especificación maestra

Documento contrato del proyecto. Todo subagente debe leerlo completo antes de producir código.

## 0. Contexto

Portfolio actual en producción: <https://portfolio-ayrton-seven.vercel.app/> (Next.js en Vercel).
Código fuente del sitio actual disponible localmente en `E:/portfolio-ayrton-catri`
(remoto `github.com/ayrtoncatri/portfolio-ayrton`), stack Next 16.0.7 + React 19.2.1 +
Tailwind 4 + framer-motion 12. El contenido vive en `data/experience.ts`,
`data/projects.ts`, `data/skills.json` y en las páginas de `app/`.

Estado actual, como referencia y **no** para copiar literal:

- Identidad: Ayrton Catri, Ingeniero en Informática, FullStack & Automatización TI. Lo Prado, Chile.
- Estética: tema oscuro (`#02040a`), motivo vikingo/nórdico con runas muy marcadas,
  tono gamer/fantasy (imagen OG referencia God of War).
- Secciones: Hero, Sobre Mí, Proyectos (Beatbox Chile, Tensalud Web, Ferretería Elemento),
  Experiencia (Evoluciona SPA, Intellicore), Skills, Contacto.
- Recursos: CV descargable en PDF, imágenes vía Cloudinary, links a LinkedIn y GitHub.
- CV adjunto como fuente primaria en `docs/cv-ayrton-catri.pdf`.

## 1. Objetivo

Pasar de un sitio estático de presentación a una plataforma con panel de administración
propio, donde el dueño edite sin tocar código:

- Todo texto de cada sección (Hero, Sobre Mí, Experiencia, Proyectos, Skills, Contacto).
- Todas las imágenes (fondo hero, foto de perfil, imágenes de proyectos, íconos de skills).
- Contenido estructurado de experiencia y proyectos (crear, editar, eliminar, reordenar).
- Metadatos SEO (title, description, og:image) y el CV descargable (reemplazable).

### Dirección de diseño: "nórdico serio"

Mantener la identidad nórdica pero madurarla hacia estudio de diseño escandinavo,
alejándola del tono gamer/fantasy:

- **Paleta** reducida y sobria: azules pizarra / carbón profundo de base (`#0B1220`, `#111827`),
  un acento frío tipo hielo (`#7FA8C9` o similar) y un acento cálido hueso/pergamino (`#E8E2D5`)
  para contraste. Nada de negro puro con brillos.
- **Tipografía**: serif editorial con carácter para titulares (Fraunces, Playfair Display o
  similar, con presencia pero legible) + sans neutra y limpia para cuerpo/UI
  (Inter, Manrope, General Sans).
- **Runas y motivos vikingos** como acento secundario y contenido, nunca dominantes:
  separadores, favicon, micro-detalles, watermarks sutiles. Jamás compitiendo con la
  legibilidad del contenido profesional.
- Mucho whitespace oscuro, grid ordenado, animaciones sutiles (fade/slide con Framer Motion),
  sin excesos.
- El panel `/admin` tiene **su propio lenguaje visual**: limpio, funcional, tipo dashboard
  profesional. Puede compartir tokens de color, pero prioriza usabilidad sobre estética nórdica.

## 2. Stack

**No negociable:** Next.js (App Router) + TypeScript + Tailwind CSS. Despliegue en Vercel.

**Decisión abierta** para `solutions-architect`, a justificar por escrito en
`docs/architecture-decision.md`:

- **Opción A (custom):** PostgreSQL (Neon o Supabase) + Prisma ORM + Auth.js (NextAuth) para
  auth del admin + Vercel Blob o Cloudinary para imágenes + Zod para validación +
  React Hook Form en los formularios del panel.
- **Opción B (CMS embebido):** Payload CMS (modelo de datos, panel admin y auth nativos dentro
  del proyecto Next.js), manteniendo el frontend público 100% custom con el diseño solicitado.

Criterios a pesar: tiempo de desarrollo, mantenibilidad a largo plazo por una sola persona,
facilidad para agregar nuevos tipos de sección a futuro, costo de hosting.

**Complementos recomendados** (usar salvo justificación del arquitecto): shadcn/ui para el panel,
Framer Motion para el sitio público, Vitest (unitarios) y Playwright (E2E),
ESLint + Prettier + Husky en pre-commit.

## 3. Decisiones de entorno ya cerradas con el dueño

| Tema | Decisión |
|------|----------|
| Repositorio | Git local en `E:/portfolio-ayrton-new`, sin remoto. PRs documentados en `docs/prs/` con diff y motivo. |
| Base de datos | PostgreSQL en Docker local para desarrollo y QA. La URL de producción la provee el dueño al desplegar. |
| Imágenes | Adaptador de storage abstraído: filesystem local en desarrollo, Cloudinary o Vercel Blob en producción cambiando solo variables de entorno. |
| Ejecución | Pausa para revisión humana al terminar la Fase 1 (arquitectura + research). |

Toolchain verificado en la máquina: Node 20.19.4, pnpm 10.13.1, Docker 28.4.0 activo,
git 2.50.1, gh 2.97.0.

## 4. Flujo de trabajo Git

- **Nunca commitear directo a `main`.** `main` es producción estable y protegida.
- `develop` es la rama de integración.
- Cada rol trabaja en su rama: `feat/architecture`, `feat/content-research`, `feat/backend-core`,
  `feat/ui-design`, `test/qa`.
- Commits en formato Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`).
- Cada rama entra a `develop` vía PR documentado en `docs/prs/` (diff y motivo del merge).
- A `main` solo se mergea con visto bueno documentado de `qa-tester` **y** aprobación humana.
- **El orquestador es el único que ejecuta comandos git.** Los subagentes escriben archivos;
  no hacen commit, checkout, merge ni branch. Esto evita colisiones de `index.lock`
  entre agentes concurrentes.

## 5. Requisitos funcionales del panel

- Login protegido en `/admin/login`. Ninguna ruta bajo `/admin` es accesible sin sesión válida.
- Un módulo de edición por sección, con guardado inmediato y feedback visual (toast éxito/error):
  - **Hero**: título, subtítulo, descripción corta, ubicación, imagen de fondo, botones CTA.
  - **Sobre Mí**: texto enriquecido (o markdown), foto.
  - **Experiencia**: lista ordenable (drag & drop o control de orden) con empresa, cargo, fechas,
    ubicación, descripción, bullets de impacto, tags de tecnologías.
  - **Proyectos**: lista ordenable con título, rol, año, descripción, tags, links (demo/código),
    imágenes y contenido de la página de detalle.
  - **Skills**: categorías y su lista de habilidades (nivel o ícono opcional).
  - **Contacto**: email, redes sociales, mensaje de disponibilidad.
  - **Configuración del sitio**: metadatos SEO, colores/tema si aplica, CV descargable reemplazable.
- Gestión de imágenes: subir, reemplazar, eliminar, con preview antes de guardar.
- Todo cambio se refleja en el sitio público **sin redeploy manual** (SSR/ISR o fetch en tiempo
  real, según decida `solutions-architect`).

## 6. Buenas prácticas transversales

- TypeScript estricto (`strict: true`), props tipadas explícitamente, sin `any` salvo justificación.
- Componentes pequeños y reutilizables; separación clara entre lógica de datos y presentación.
- Validación en cliente **y** servidor (Zod o equivalente).
- Manejo de errores explícito, nunca fallos silenciosos. Loading states y estados vacíos cuidados.
- Variables sensibles solo en `.env`, jamás hardcodeadas ni commiteadas. `.env.example` documentado.
- Comentarios donde la lógica no sea obvia. README con setup local actualizado.
- Accesibilidad mínima: contraste AA, `alt` en imágenes, navegación por teclado en el panel.

## 7. Definition of Done

- [ ] `docs/architecture-decision.md` y `docs/data-model.md` existen y están justificados.
- [ ] Todo el contenido del sitio actual está migrado y verificado por `qa-tester` contra la
      fuente original y el CV.
- [ ] `/admin` permite editar el 100% de las secciones de §5 sin tocar código.
- [ ] El sitio público refleja la identidad "nórdico serio" de §1.
- [ ] Tests E2E cubren: login admin, CRUD de al menos una entidad de cada tipo, carga del sitio público.
- [ ] Lighthouse (performance + accesibilidad + SEO) ≥ 90 en la home.
- [ ] `main` solo contiene código aprobado por `qa-tester`, con historial de ramas limpio.

## 8. Fases de ejecución

| Fase | Agentes | Rama | Dependencia |
|------|---------|------|-------------|
| 0 | orquestador | `main` → `develop` | — |
| 1 | `solutions-architect`, `content-researcher` (paralelo) | `feat/architecture`, `feat/content-research` | ninguna |
| 2 | `backend-engineer` | `feat/backend-core` | Fase 1 completa |
| 3 | `ui-designer` + `qa-tester` (paralelo) | `feat/ui-design`, `test/qa` | Fase 2 |
| 4 | orquestador + `qa-tester` | `develop` | Fase 3 |
