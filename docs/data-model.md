# Modelo de datos — Portfolio Ayrton Catri

| Campo | Valor |
|---|---|
| Estado | **Propuesta — pendiente de aprobación humana (pausa de Fase 1)** |
| Fecha | 2026-08-20 |
| Autor | `solutions-architect` |
| Decisión que lo origina | `docs/architecture-decision.md` → **Opción A** (PostgreSQL + Prisma + Auth.js + Zod + RHF) |
| Consumidor | `backend-engineer` (Fase 2), `ui-designer` (Fase 3), `qa-tester` (Fase 3–4) |
| Motor | PostgreSQL 16 en Docker (dev/QA) · Prisma 7.9.x con `@prisma/adapter-pg` |

> Este documento es **referencia, no código ejecutable**. `backend-engineer` transcribe el §4 a
> `prisma/schema.prisma`, el §7 a `src/lib/schemas/*`, el §8 a `src/lib/storage/*` y el §9 a
> `prisma/seed.ts`.

---

## 1. Convenciones transversales

Aplican a **todas** las entidades salvo que se diga lo contrario.

| Convención | Regla |
|---|---|
| **Identificadores** | `id String @id @default(cuid())`. Opacos, seguros en URLs, no revelan volumen. |
| **Singletons** | Entidades de fila única: `id String @id @default("singleton")`. El seed y el panel usan `upsert({ where: { id: "singleton" } })`. La aplicación jamás crea una segunda fila. |
| **Marcas de tiempo** | `createdAt DateTime @default(now())` y `updatedAt DateTime @updatedAt` en toda entidad mutable. Los singletons omiten `createdAt` (nacen en el seed). |
| **Autoría** | `updatedById String?` → `AdminUser`, `onDelete: SetNull`. Trazabilidad mínima sin tabla de auditoría. |
| **Publicación** | `isPublished Boolean @default(true)` en entidades listables; `isVisible Boolean @default(true)` en sub-elementos de lista. **El sitio público filtra siempre por estos campos; el panel nunca.** Despublicar sustituye a borrar (paliativo a la ausencia de historial, deuda D-1 del ADR). |
| **Orden** | `order Int @default(0)`. Contrato completo en §6. |
| **Texto largo** | `@db.Text` explícito en descripciones, markdown y bullets. `String` normal (varchar) solo en etiquetas cortas. |
| **Borrado** | Sub-elementos (`achievements`, `ctas`, `images`, `socialLinks`, tablas puente): `onDelete: Cascade`. Referencias a `MediaAsset`: **siempre `onDelete: SetNull`** — borrar una imagen jamás debe borrar contenido (riesgo R-6 del ADR). |
| **Colación / idioma** | Base en `es-CL`, una sola locale. No hay tablas de traducción: si algún día hay i18n, se agrega `locale` a las entidades de contenido, no se rediseña. |
| **URLs** | Se guardan absolutas (`https://…`) o relativas de raíz (`/uploads/…`). Validadas en Zod (§7). |

---

## 2. Diagrama entidad-relación

```mermaid
erDiagram
    ADMIN_USER ||--o{ MEDIA_ASSET : "sube"

    MEDIA_ASSET ||--o{ HERO_CONTENT : "fondo"
    MEDIA_ASSET ||--o{ ABOUT_CONTENT : "foto"
    MEDIA_ASSET ||--o{ EXPERIENCE : "logo"
    MEDIA_ASSET ||--o{ PROJECT : "portada"
    MEDIA_ASSET ||--o{ PROJECT_IMAGE : "archivo"
    MEDIA_ASSET ||--o{ SKILL : "icono"
    MEDIA_ASSET ||--o{ SITE_SETTINGS : "og-favicon-cv"

    HERO_CONTENT ||--o{ HERO_CTA : "contiene"

    ABOUT_CONTENT ||--o{ ABOUT_HIGHLIGHT : "contiene"
    ABOUT_CONTENT ||--o{ EDUCATION_ITEM : "contiene"

    EXPERIENCE ||--o{ EXPERIENCE_ACHIEVEMENT : "contiene"
    EXPERIENCE ||--o{ EXPERIENCE_TAG : "etiquetada"
    TAG        ||--o{ EXPERIENCE_TAG : "usada_en"

    PROJECT ||--o{ PROJECT_IMAGE : "galeria"
    PROJECT ||--o{ PROJECT_TAG : "etiquetado"
    TAG     ||--o{ PROJECT_TAG : "usado_en"

    SKILL_CATEGORY ||--o{ SKILL : "agrupa"

    CONTACT_INFO ||--o{ SOCIAL_LINK : "contiene"
    CONTACT_INFO ||--o{ CONTACT_MESSAGE : "recibe"

    SITE_SETTINGS ||--o{ NAV_LINK : "contiene"

    ADMIN_USER {
        string id PK
        string email UK
        string passwordHash
        enum   role
        bool   isActive
        int    failedLoginCount
    }
    MEDIA_ASSET {
        string id PK
        enum   kind
        enum   provider
        string storageKey
        string url
        string mimeType
        int    bytes
        string alt
    }
    HERO_CONTENT {
        string id PK
        string title
        string subtitle
        string shortDescription
        string location
        string backgroundImageId FK
    }
    HERO_CTA {
        string id PK
        string heroId FK
        string label
        string href
        enum   variant
        int    order
    }
    ABOUT_CONTENT {
        string id PK
        string heading
        string introMarkdown
        string photoId FK
    }
    ABOUT_HIGHLIGHT {
        string id PK
        string aboutId FK
        string title
        int    order
    }
    EDUCATION_ITEM {
        string id PK
        string aboutId FK
        string institution
        string program
        int    order
    }
    EXPERIENCE {
        string id PK
        string company
        string role
        date   startDate
        date   endDate
        string periodLabel
        int    order
        bool   isPublished
    }
    EXPERIENCE_ACHIEVEMENT {
        string id PK
        string experienceId FK
        string text
        int    order
    }
    PROJECT {
        string id PK
        string title
        string slug UK
        string category
        int    year
        string contentMarkdown
        bool   isFeatured
        int    order
    }
    PROJECT_IMAGE {
        string projectId FK
        string mediaId FK
        int    order
    }
    TAG {
        string id PK
        string name
        string slug UK
        enum   kind
    }
    PROJECT_TAG {
        string projectId FK
        string tagId FK
        int    order
    }
    EXPERIENCE_TAG {
        string experienceId FK
        string tagId FK
        int    order
    }
    SKILL_CATEGORY {
        string id PK
        string name
        string slug UK
        int    order
    }
    SKILL {
        string id PK
        string categoryId FK
        string name
        int    level
        string iconKey
        int    order
    }
    CONTACT_INFO {
        string id PK
        string email
        string availabilityMessage
        bool   formEnabled
    }
    SOCIAL_LINK {
        string id PK
        string contactId FK
        enum   platform
        string url
        int    order
    }
    CONTACT_MESSAGE {
        string id PK
        string name
        string email
        string message
        bool   isRead
    }
    SITE_SETTINGS {
        string id PK
        string defaultTitle
        string defaultDescription
        string ogImageId FK
        string cvAssetId FK
    }
    NAV_LINK {
        string id PK
        string settingsId FK
        string label
        string href
        int    order
    }
```

---

## 3. Catálogo de entidades

Alcance: **9 entidades principales** exigidas por el brief + **10 de soporte**. Cada tabla lista tipo
exacto, nulabilidad, valor por defecto y restricciones.

### 3.1 `AdminUser` — cuentas del panel

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `cuid()` | PK |
| `email` | `String` | No | — | **Único**. Máx. 255. Se normaliza a minúsculas antes de guardar |
| `passwordHash` | `String` | No | — | bcrypt coste 12. **Nunca se expone en ninguna consulta** |
| `name` | `String` | No | — | 2–80 |
| `role` | `AdminRole` | No | `OWNER` | `OWNER` \| `EDITOR`. v1 solo usa `OWNER` |
| `isActive` | `Boolean` | No | `true` | `false` bloquea el login sin borrar la fila |
| `lastLoginAt` | `DateTime` | Sí | `null` | |
| `failedLoginCount` | `Int` | No | `0` | Se reinicia en cada login exitoso (R-7) |
| `lockedUntil` | `DateTime` | Sí | `null` | 5 fallos ⇒ ahora + 15 min |
| `createdAt` / `updatedAt` | `DateTime` | No | `now()` / auto | |

**Relaciones:** 1 —— N `MediaAsset` (`uploadedBy`, `SetNull`); referenciado como `updatedById` por las
entidades de contenido (`SetNull`).
**Índices:** `@@unique([email])`; `@@index([isActive])`.
**Nota crítica para `backend-engineer`:** con provider **Credentials** de Auth.js la estrategia de sesión
es **JWT obligatoriamente**, por lo que **no se crean las tablas `Account`, `Session` ni
`VerificationToken`** del adaptador de Auth.js. Esta única tabla basta (ver ADR, R-2).

### 3.2 `MediaAsset` — toda imagen y documento del sitio

Entidad de soporte central. Cubre fondo del hero, foto de perfil, logos, imágenes de proyecto, íconos
de skills, `og:image`, favicon y **el CV en PDF** (§1 del brief).

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `cuid()` | PK |
| `kind` | `MediaKind` | No | `IMAGE` | `IMAGE` \| `DOCUMENT` (el CV es `DOCUMENT`) |
| `provider` | `StorageProvider` | No | — | `LOCAL` \| `VERCEL_BLOB` \| `CLOUDINARY`. Se graba el proveedor con el que se subió: permite convivencia tras un cambio de driver |
| `storageKey` | `String` | No | — | Clave en el proveedor (`portfolio/projects/beatbox-cover.webp`). Máx. 512 |
| `url` | `String` | No | — | URL pública resuelta al subir. Máx. 2048 |
| `mimeType` | `String` | No | — | `image/webp`, `image/jpeg`, `image/png`, `image/svg+xml`, `application/pdf` |
| `bytes` | `Int` | No | — | > 0. Imágenes ≤ 5 MB, documentos ≤ 10 MB |
| `width` / `height` | `Int` | Sí | `null` | Obligatorios cuando `kind = IMAGE` (evita CLS y alimenta `next/image`) |
| `blurDataUrl` | `String` | Sí | `null` | Placeholder base64 para `next/image`. Máx. 4096 |
| `checksum` | `String` | Sí | `null` | SHA-256 hex(64). Detecta re-subidas del mismo archivo |
| `alt` | `String` | Sí | `null` | **Obligatorio por validación cuando `kind = IMAGE`** (accesibilidad AA, §6 del brief). 3–160 |
| `title` | `String` | Sí | `null` | Nombre legible en el gestor de medios. Máx. 120 |
| `folder` | `String` | No | `"general"` | `hero` \| `about` \| `projects` \| `experience` \| `skills` \| `seo` \| `documents` \| `general` |
| `uploadedById` | `String` | Sí | `null` | → `AdminUser`, `SetNull` |
| `createdAt` / `updatedAt` | `DateTime` | No | `now()` / auto | |

**Índices:** `@@unique([provider, storageKey])` (evita colisiones de clave en un mismo proveedor);
`@@index([kind, folder])`; `@@index([createdAt])` (el gestor lista por recientes).
**Regla de integridad:** todas las FKs hacia `MediaAsset` son `onDelete: SetNull`. Antes de borrar, el
panel cuenta las referencias y las muestra. Orden de operaciones: **subir → crear fila**;
**borrar fila → borrar del proveedor** (R-6 del ADR).

### 3.3 `HeroContent` (singleton) + `HeroCta`

Fuente actual: valores hardcodeados en `components/sections/Hero.tsx`.

**`HeroContent`**

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `"singleton"` | PK |
| `eyebrow` | `String` | Sí | `null` | Línea rúnica superior (hoy `ᚨᚱᛏᛟᚾ · ᚲᚨᛏᚱᛁ`). Máx. 80 |
| `title` | `String` | No | — | Hoy `AYRTON CATRI`. 2–60 |
| `subtitle` | `String` | No | — | Rol. Hoy `INGENIERO INFORMÁTICA / FULLSTACK & AUTOMATIZACIÓN`. 2–120 |
| `shortDescription` | `String` `@db.Text` | No | — | Resumen del hero. 20–400 |
| `location` | `String` | No | — | Hoy `LO PRADO, CHILE`. 2–80. Sin runas decorativas: son responsabilidad del diseño |
| `backgroundImageId` | `String` | Sí | `null` | → `MediaAsset`, `SetNull` |
| `overlayOpacity` | `Int` | No | `60` | 0–100. Legibilidad del texto sobre la imagen |
| `isPublished` | `Boolean` | No | `true` | |
| `updatedAt` / `updatedById` | | | | |

**`HeroCta`** — botones del hero (§5: *"botones CTA"*, en plural)

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `cuid()` | PK |
| `heroId` | `String` | No | — | → `HeroContent`, `Cascade` |
| `label` | `String` | No | — | 2–40 |
| `href` | `String` | No | — | Ruta interna (`/proyectos`) o URL absoluta. **Para el CV se usa `/api/cv`**, que redirige al `MediaAsset` vigente: así reemplazar el CV nunca obliga a editar el botón |
| `variant` | `CtaVariant` | No | `PRIMARY` | `PRIMARY` \| `SECONDARY` \| `GHOST` |
| `isDownload` | `Boolean` | No | `false` | Agrega el atributo `download` |
| `opensInNewTab` | `Boolean` | No | `false` | Fuerza `rel="noopener noreferrer"` |
| `order` | `Int` | No | `0` | **Campo de orden de la lista** |
| `isVisible` | `Boolean` | No | `true` | |

**Índice:** `@@index([heroId, order])`.

### 3.4 `AboutContent` (singleton) + `AboutHighlight` + `EducationItem`

Fuente actual: `components/sections/AboutContent.tsx`, que ya trae dos listas (soft skills y formación);
por eso se modelan como entidades hijas y no como un blob de markdown.

**`AboutContent`**

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `"singleton"` | PK |
| `heading` | `String` | No | — | Hoy `Sobre Mí: La Arquitectura Detrás del Código`. 3–120 |
| `subheading` | `String` | Sí | `null` | Hoy `Ayrton Catri \| Analista Programador & Ingeniero en Informática`. Máx. 200 |
| `introMarkdown` | `String` `@db.Text` | No | — | Cuerpo principal en **Markdown**. 50–8000 |
| `valuePropTitle` | `String` | Sí | `null` | Hoy `Foco y Propuesta de Valor`. Máx. 120 |
| `valuePropMarkdown` | `String` `@db.Text` | Sí | `null` | Máx. 4000 |
| `photoId` | `String` | Sí | `null` | → `MediaAsset`, `SetNull`. Foto de perfil (§1) |
| `ctaLabel` / `ctaHref` | `String` | Sí | `null` | Hoy *"Ver Timeline de Experiencia Completa"* → `/experiencia`. Ambos o ninguno |
| `isPublished` | `Boolean` | No | `true` | |
| `updatedAt` / `updatedById` | | | | |

**`AboutHighlight`** (soft skills) — `id`, `aboutId` (`Cascade`), `title` (3–80), `description`
`@db.Text` nullable (máx. 500), `iconKey` nullable (máx. 40), **`order`**, `isVisible`.
Índice: `@@index([aboutId, order])`.

**`EducationItem`** (formación y logros) — `id`, `aboutId` (`Cascade`), `institution` (2–120),
`program` (2–160), `startYear` `Int?`, `endYear` `Int?` (1980–2100; `endYear >= startYear`),
`status` `String?` (máx. 80: *"Titulado con Distinción"*, *"Último año"*), `detail` `@db.Text?`
(máx. 500), **`order`**, `isVisible`. Índice: `@@index([aboutId, order])`.

### 3.5 `Experience` + `ExperienceAchievement` + `ExperienceTag`

Fuente actual: `data/experience.json` (2 registros reales).

**`Experience`**

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `cuid()` | PK |
| `company` | `String` | No | — | 2–120. Ej. `Evoluciona SPA` |
| `role` | `String` | No | — | 2–160. Campo `title` en la fuente |
| `employmentType` | `String` | Sí | `null` | Máx. 60. *Jornada completa*, *Remoto*, *Práctica* |
| `location` | `String` | No | — | 2–160 |
| `startDate` | `DateTime` `@db.Date` | No | — | Semántica: ordena y calcula duración |
| `endDate` | `DateTime` `@db.Date` | Sí | `null` | `null` ⇒ actual. Debe ser ≥ `startDate` |
| `isCurrent` | `Boolean` | No | `false` | Coherente con `endDate == null` |
| `periodLabel` | `String` | No | — | Etiqueta mostrada: `Agosto 2024 – Julio 2025`. **Se autogenera desde las fechas y el panel permite sobrescribirla.** Se guardan ambos porque el formato editorial en español no se deriva de forma fiable |
| `summary` | `String` `@db.Text` | No | — | 20–1500 |
| `companyUrl` | `String` | Sí | `null` | URL http/https |
| `logoId` | `String` | Sí | `null` | → `MediaAsset`, `SetNull` |
| `order` | `Int` | No | `0` | **Campo de orden de la lista** (§5: reordenable). Independiente de las fechas: el dueño manda |
| `isPublished` | `Boolean` | No | `true` | |
| `createdAt` / `updatedAt` / `updatedById` | | | | |

**Índices:** `@@index([isPublished, order])` (consulta pública); `@@index([startDate])` (orden
cronológico alternativo); `@@unique([company, role, startDate])` (impide duplicar al re-ejecutar el
seed y sirve de clave natural para el `upsert`).

**`ExperienceAchievement`** — `id`, `experienceId` (`Cascade`), `text` `@db.Text` (10–600),
**`order`**, `isVisible`. Índice: `@@index([experienceId, order])`.

**`ExperienceTag`** (puente) — `experienceId`, `tagId`, `order`. PK compuesta
`@@id([experienceId, tagId])`; ambos lados `Cascade`. Índice `@@index([tagId])`.

### 3.6 `Project` + `ProjectImage` + `ProjectTag`

Fuente actual: `data/projects.ts` (4 registros; el #4 es una plantilla no publicada).

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `cuid()` | PK |
| `title` | `String` | No | — | 3–140 |
| `slug` | `String` | No | — | **Único**. 3–140, `^[a-z0-9]+(?:-[a-z0-9]+)*$`. Se genera desde el título y es editable. **Cambiarlo invalida el tag `project:<slug>` viejo y el nuevo** (ADR §9.2) |
| `category` | `String` | No | — | 2–80. Ej. `FullStack / High-Level Logic` |
| `role` | `String` | No | — | 2–140 |
| `client` | `String` | Sí | `null` | Máx. 140 |
| `year` | `Int` | No | — | 2000–2100. La fuente guarda `date: "2024"` como texto; se normaliza a entero |
| `summary` | `String` `@db.Text` | No | — | Texto de tarjeta (`description_short`). 20–600 |
| `description` | `String` `@db.Text` | No | — | Descripción de listado y meta description. 20–900 |
| `contentMarkdown` | `String` `@db.Text` | No | `""` | Cuerpo de la página de detalle, en **Markdown** (§5). Máx. 20000 |
| `demoUrl` | `String` | Sí | `null` | http/https. `link_demo` en la fuente |
| `repoUrl` | `String` | Sí | `null` | http/https. `link_repo` en la fuente |
| `coverImageId` | `String` | Sí | `null` | → `MediaAsset`, `SetNull` |
| `ogImageId` | `String` | Sí | `null` | → `MediaAsset`, `SetNull`. OG propio del detalle |
| `seoTitle` / `seoDescription` | `String` | Sí | `null` | Máx. 70 / 160. Si son `null`, se cae a `title` / `description` |
| `isFeatured` | `Boolean` | No | `false` | Destacado en la home |
| `isPublished` | `Boolean` | No | `true` | El proyecto plantilla entra con `false` |
| `order` | `Int` | No | `0` | **Campo de orden de la lista** |
| `publishedAt` | `DateTime` | Sí | `null` | |
| `createdAt` / `updatedAt` / `updatedById` | | | | |

**Índices:** `@@unique([slug])`; `@@index([isPublished, order])`; `@@index([isFeatured, order])`;
`@@index([year])`.

**`ProjectImage`** (galería) — `id`, `projectId` (`Cascade`), `mediaId` (→ `MediaAsset`, **`Cascade`**:
sin archivo no hay ítem de galería), `altOverride` `String?` (máx. 160), `caption` `String?` (máx. 300),
**`order`**, `isVisible`. Índices: `@@index([projectId, order])`, `@@unique([projectId, mediaId])`.

**`ProjectTag`** (puente) — `projectId`, `tagId`, `order`. `@@id([projectId, tagId])`, ambos `Cascade`,
`@@index([tagId])`.

### 3.7 `Tag` — vocabulario compartido de tecnologías

Unifica `technologies` de proyectos y `tags` de experiencias, que hoy están duplicados como strings
sueltos en dos archivos distintos.

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `cuid()` | PK |
| `name` | `String` | No | — | 1–60. Presentación: `Next.js`, `SQL Server` |
| `slug` | `String` | No | — | **Único**. Normalizado: `next-js`, `sql-server`. Evita `React`/`react` duplicados |
| `kind` | `TagKind` | No | `TECH` | `TECH` \| `DOMAIN` \| `ROLE` |
| `colorToken` | `String` | Sí | `null` | Token de la paleta nórdica. Máx. 40 |
| `createdAt` | `DateTime` | No | `now()` | |

**Índices:** `@@unique([slug])`; `@@index([kind])`.
**Regla del panel:** el campo de tags es un combobox que **crea al vuelo** (`connectOrCreate` por slug).
El dueño nunca administra tags a mano.

### 3.8 `SkillCategory` + `Skill`

Fuente actual: `data/skills.json` (4 categorías, 21 skills).

**`SkillCategory`** — `id`, `name` (2–120, ej. `Desarrollo Web (Frontend/FullStack)`), `slug`
(**único**), `description` `@db.Text?` (máx. 400), `iconKey` `String?` (máx. 40), **`order`**,
`isPublished`, `createdAt`/`updatedAt`. Índices: `@@unique([slug])`, `@@index([isPublished, order])`.

**`Skill`**

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `cuid()` | PK |
| `categoryId` | `String` | No | — | → `SkillCategory`, `Cascade` |
| `name` | `String` | No | — | 1–80 |
| `level` | `Int` | Sí | `null` | 0–100. **Nullable a propósito**: §5 dice *"nivel o ícono opcional"* y el diseño "nórdico serio" puede optar por no mostrar porcentajes |
| `iconKey` | `String` | Sí | `null` | Clave de ícono del set (`angular`, `nodejs`). Máx. 40 |
| `iconAssetId` | `String` | Sí | `null` | → `MediaAsset`, `SetNull`. Ícono subido (§1: *"íconos de skills"*). Si hay `iconAssetId` gana sobre `iconKey` |
| `order` | `Int` | No | `0` | **Campo de orden dentro de la categoría** |
| `isPublished` | `Boolean` | No | `true` | |
| `createdAt` / `updatedAt` | | | | |

**Índices:** `@@unique([categoryId, name])` (no repetir una skill en la misma categoría);
`@@index([categoryId, order])`.

### 3.9 `ContactInfo` (singleton) + `SocialLink` + `ContactMessage`

Fuente actual: `app/contacto/page.tsx` y `components/layout/Footer.tsx`.

**`ContactInfo`**

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `"singleton"` | PK |
| `heading` | `String` | No | `"Conversemos."` | 2–120 |
| `intro` | `String` `@db.Text` | Sí | `null` | Máx. 600 |
| `email` | `String` | No | — | Formato email. **Ojo:** el sitio actual tiene `catriayrton@gmail.com` marcado con un `// REEMPLAZAR`; `content-researcher` debe confirmar el definitivo |
| `phone` | `String` | Sí | `null` | E.164 o formato chileno. Hoy es un marcador de posición (`+56 9 XXXX XXXX`) |
| `showPhone` | `Boolean` | No | `false` | Privacidad por defecto |
| `location` | `String` | Sí | `null` | Máx. 120 |
| `availabilityMessage` | `String` `@db.Text` | Sí | `null` | §5: *"mensaje de disponibilidad"*. Máx. 400 |
| `isAvailable` | `Boolean` | No | `true` | Controla el indicador visual |
| `formEnabled` | `Boolean` | No | `true` | Permite apagar el formulario público sin desplegar |
| `formRecipientEmail` | `String` | Sí | `null` | Si es `null`, se usa `email` |
| `footerNote` | `String` `@db.Text` | Sí | `null` | Máx. 400 |
| `updatedAt` / `updatedById` | | | | |

**`SocialLink`** — `id`, `contactId` (`Cascade`), `platform` (`SocialPlatform`), `label` (1–60),
`url` (http/https o `mailto:`), `handle` `String?` (máx. 80), **`order`**, `isVisible`.
Índices: `@@index([contactId, order])`, `@@unique([contactId, platform])`.
Valores reales de hoy: LinkedIn `https://www.linkedin.com/in/ayrtoncatri/`, GitHub
`https://github.com/ayrtoncatri`.

**`ContactMessage`** *(soporte — el panel solo expone una lista de solo lectura; §5 no pide bandeja de
entrada)* — `id`, `name` (2–120), `email`, `subject` `String?` (máx. 160), `message` `@db.Text`
(10–5000), `sourcePath` `String?`, `ipHash` `String?` (SHA-256 de la IP, **nunca la IP en claro**),
`userAgent` `String?` (máx. 400), `isRead` `Boolean @default(false)`, `isArchived`
`Boolean @default(false)`, `createdAt`. Índices: `@@index([isRead, createdAt])`, `@@index([createdAt])`.
Antispam: honeypot + límite por IP, ambos **fuera** del modelo.

### 3.10 `SiteSettings` (singleton) + `NavLink`

Cubre §5 *"Configuración del sitio: metadatos SEO, colores/tema si aplica, CV descargable reemplazable"*.
Fuente actual: `app/layout.tsx` (`metadata`, `viewport`).

| Campo | Tipo | Nulo | Default | Restricciones / notas |
|---|---|:--:|---|---|
| `id` | `String` | No | `"singleton"` | PK |
| `siteName` | `String` | No | `"Ayrton Catri Portfolio"` | 2–120 |
| `defaultTitle` | `String` | No | — | ≤ 70 (límite práctico de SERP) |
| `titleTemplate` | `String` | No | `"%s \| Ayrton Catri"` | Debe contener `%s` |
| `defaultDescription` | `String` | No | — | 50–160 |
| `keywords` | `String[]` | No | `[]` | Máx. 20 elementos, ≤ 40 caracteres cada uno. `text[]` nativo de Postgres |
| `canonicalUrl` | `String` | No | — | URL absoluta. Hoy el sitio tiene el marcador `https://[tudominio].cl` |
| `locale` | `String` | No | `"es-CL"` | Patrón BCP-47 |
| `ogImageId` | `String` | Sí | `null` | → `MediaAsset`, `SetNull`. Recomendado 1200×630 |
| `faviconId` | `String` | Sí | `null` | → `MediaAsset`, `SetNull` |
| `cvAssetId` | `String` | Sí | `null` | → `MediaAsset` (`kind = DOCUMENT`), `SetNull`. **Lo resuelve `/api/cv`** |
| `cvLabel` | `String` | No | `"Descargar CV"` | 2–60 |
| `cvUpdatedAt` | `DateTime` | Sí | `null` | Se sella al reemplazar el PDF |
| `themeColor` | `String` | No | `"#0B1220"` | Hex `^#[0-9A-Fa-f]{6}$`. Alimenta `viewport.themeColor` |
| `accentCool` | `String` | No | `"#7FA8C9"` | Hex. Acento hielo (§1) |
| `accentWarm` | `String` | No | `"#E8E2D5"` | Hex. Acento hueso/pergamino (§1) |
| `analyticsProvider` | `String` | Sí | `null` | Máx. 40 |
| `analyticsId` | `String` | Sí | `null` | Máx. 80 |
| `maintenanceMode` | `Boolean` | No | `false` | |
| `updatedAt` / `updatedById` | | | | |

**`NavLink`** *(soporte, opcional en v1)* — `id`, `settingsId` (`Cascade`), `label` (1–40),
`href` (1–200), **`order`**, `isVisible`, `opensInNewTab`. Índice `@@index([settingsId, order])`.
Hace editable la barra de navegación; **no lo exige §5**, así que puede diferirse sin afectar el DoD.

---

## 4. Esquema de referencia (`prisma/schema.prisma`)

> **Referencia, no archivo ejecutable.** `backend-engineer` lo transcribe, ejecuta
> `prisma migrate dev --name init` y ajusta lo que el CLI observe.
> **Incertidumbre declarada:** Prisma 7 es *Rust-free* y exige *driver adapters*; la forma exacta del
> bloque `generator` (`prisma-client` con `output` obligatorio frente al histórico `prisma-client-js`)
> **debe confirmarse contra la documentación de Prisma 7.9.x al instalar**. El resto del esquema no
> depende de esa elección.

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─────────────────────────── Enums ───────────────────────────

enum AdminRole       { OWNER EDITOR }
enum MediaKind       { IMAGE DOCUMENT }
enum StorageProvider { LOCAL VERCEL_BLOB CLOUDINARY }
enum CtaVariant      { PRIMARY SECONDARY GHOST }
enum TagKind         { TECH DOMAIN ROLE }
enum SocialPlatform  { LINKEDIN GITHUB EMAIL WHATSAPP X INSTAGRAM YOUTUBE WEBSITE OTHER }

// ─────────────────────── Autenticación ───────────────────────

model AdminUser {
  id               String    @id @default(cuid())
  email            String    @unique
  passwordHash     String
  name             String
  role             AdminRole @default(OWNER)
  isActive         Boolean   @default(true)
  lastLoginAt      DateTime?
  failedLoginCount Int       @default(0)
  lockedUntil      DateTime?
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt

  uploadedMedia    MediaAsset[]    @relation("MediaUploadedBy")
  heroUpdates      HeroContent[]   @relation("HeroUpdatedBy")
  aboutUpdates     AboutContent[]  @relation("AboutUpdatedBy")
  contactUpdates   ContactInfo[]   @relation("ContactUpdatedBy")
  settingsUpdates  SiteSettings[]  @relation("SettingsUpdatedBy")
  experienceUpdates Experience[]   @relation("ExperienceUpdatedBy")
  projectUpdates   Project[]       @relation("ProjectUpdatedBy")

  @@index([isActive])
}

// ───────────────────────── Medios ────────────────────────────

model MediaAsset {
  id           String          @id @default(cuid())
  kind         MediaKind       @default(IMAGE)
  provider     StorageProvider
  storageKey   String          @db.VarChar(512)
  url          String          @db.VarChar(2048)
  mimeType     String          @db.VarChar(120)
  bytes        Int
  width        Int?
  height       Int?
  blurDataUrl  String?         @db.Text
  checksum     String?         @db.VarChar(64)
  alt          String?         @db.VarChar(160)
  title        String?         @db.VarChar(120)
  folder       String          @default("general") @db.VarChar(40)
  uploadedById String?
  createdAt    DateTime        @default(now())
  updatedAt    DateTime        @updatedAt

  uploadedBy   AdminUser?      @relation("MediaUploadedBy", fields: [uploadedById], references: [id], onDelete: SetNull)

  heroBackgrounds HeroContent[]  @relation("HeroBackground")
  aboutPhotos     AboutContent[] @relation("AboutPhoto")
  experienceLogos Experience[]   @relation("ExperienceLogo")
  projectCovers   Project[]      @relation("ProjectCover")
  projectOgImages Project[]      @relation("ProjectOgImage")
  projectImages   ProjectImage[] @relation("ProjectImageMedia")
  skillIcons      Skill[]        @relation("SkillIcon")
  settingsOg      SiteSettings[] @relation("SettingsOgImage")
  settingsFavicon SiteSettings[] @relation("SettingsFavicon")
  settingsCv      SiteSettings[] @relation("SettingsCv")

  @@unique([provider, storageKey])
  @@index([kind, folder])
  @@index([createdAt])
}

// ─────────────────────────── Hero ────────────────────────────

model HeroContent {
  id                String   @id @default("singleton")
  eyebrow           String?  @db.VarChar(80)
  title             String   @db.VarChar(60)
  subtitle          String   @db.VarChar(120)
  shortDescription  String   @db.Text
  location          String   @db.VarChar(80)
  backgroundImageId String?
  overlayOpacity    Int      @default(60)
  isPublished       Boolean  @default(true)
  updatedAt         DateTime @updatedAt
  updatedById       String?

  backgroundImage MediaAsset? @relation("HeroBackground", fields: [backgroundImageId], references: [id], onDelete: SetNull)
  updatedBy       AdminUser?  @relation("HeroUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  ctas            HeroCta[]
}

model HeroCta {
  id            String     @id @default(cuid())
  heroId        String
  label         String     @db.VarChar(40)
  href          String     @db.VarChar(500)
  variant       CtaVariant @default(PRIMARY)
  isDownload    Boolean    @default(false)
  opensInNewTab Boolean    @default(false)
  order         Int        @default(0)
  isVisible     Boolean    @default(true)

  hero HeroContent @relation(fields: [heroId], references: [id], onDelete: Cascade)

  @@index([heroId, order])
}

// ────────────────────────── Sobre Mí ─────────────────────────

model AboutContent {
  id                String   @id @default("singleton")
  heading           String   @db.VarChar(120)
  subheading        String?  @db.VarChar(200)
  introMarkdown     String   @db.Text
  valuePropTitle    String?  @db.VarChar(120)
  valuePropMarkdown String?  @db.Text
  photoId           String?
  ctaLabel          String?  @db.VarChar(60)
  ctaHref           String?  @db.VarChar(500)
  isPublished       Boolean  @default(true)
  updatedAt         DateTime @updatedAt
  updatedById       String?

  photo      MediaAsset?      @relation("AboutPhoto", fields: [photoId], references: [id], onDelete: SetNull)
  updatedBy  AdminUser?       @relation("AboutUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  highlights AboutHighlight[]
  education  EducationItem[]
}

model AboutHighlight {
  id          String  @id @default(cuid())
  aboutId     String
  title       String  @db.VarChar(80)
  description String? @db.Text
  iconKey     String? @db.VarChar(40)
  order       Int     @default(0)
  isVisible   Boolean @default(true)

  about AboutContent @relation(fields: [aboutId], references: [id], onDelete: Cascade)

  @@index([aboutId, order])
}

model EducationItem {
  id          String  @id @default(cuid())
  aboutId     String
  institution String  @db.VarChar(120)
  program     String  @db.VarChar(160)
  startYear   Int?
  endYear     Int?
  status      String? @db.VarChar(80)
  detail      String? @db.Text
  order       Int     @default(0)
  isVisible   Boolean @default(true)

  about AboutContent @relation(fields: [aboutId], references: [id], onDelete: Cascade)

  @@index([aboutId, order])
}

// ──────────────────────── Experiencia ────────────────────────

model Experience {
  id             String    @id @default(cuid())
  company        String    @db.VarChar(120)
  role           String    @db.VarChar(160)
  employmentType String?   @db.VarChar(60)
  location       String    @db.VarChar(160)
  startDate      DateTime  @db.Date
  endDate        DateTime? @db.Date
  isCurrent      Boolean   @default(false)
  periodLabel    String    @db.VarChar(80)
  summary        String    @db.Text
  companyUrl     String?   @db.VarChar(500)
  logoId         String?
  order          Int       @default(0)
  isPublished    Boolean   @default(true)
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
  updatedById    String?

  logo         MediaAsset? @relation("ExperienceLogo", fields: [logoId], references: [id], onDelete: SetNull)
  updatedBy    AdminUser?  @relation("ExperienceUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  achievements ExperienceAchievement[]
  tags         ExperienceTag[]

  @@unique([company, role, startDate])
  @@index([isPublished, order])
  @@index([startDate])
}

model ExperienceAchievement {
  id           String  @id @default(cuid())
  experienceId String
  text         String  @db.Text
  order        Int     @default(0)
  isVisible    Boolean @default(true)

  experience Experience @relation(fields: [experienceId], references: [id], onDelete: Cascade)

  @@index([experienceId, order])
}

// ───────────────────────── Proyectos ─────────────────────────

model Project {
  id              String    @id @default(cuid())
  title           String    @db.VarChar(140)
  slug            String    @unique @db.VarChar(140)
  category        String    @db.VarChar(80)
  role            String    @db.VarChar(140)
  client          String?   @db.VarChar(140)
  year            Int
  summary         String    @db.Text
  description     String    @db.Text
  contentMarkdown String    @default("") @db.Text
  demoUrl         String?   @db.VarChar(500)
  repoUrl         String?   @db.VarChar(500)
  coverImageId    String?
  ogImageId       String?
  seoTitle        String?   @db.VarChar(70)
  seoDescription  String?   @db.VarChar(160)
  isFeatured      Boolean   @default(false)
  isPublished     Boolean   @default(true)
  order           Int       @default(0)
  publishedAt     DateTime?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  updatedById     String?

  coverImage MediaAsset?    @relation("ProjectCover", fields: [coverImageId], references: [id], onDelete: SetNull)
  ogImage    MediaAsset?    @relation("ProjectOgImage", fields: [ogImageId], references: [id], onDelete: SetNull)
  updatedBy  AdminUser?     @relation("ProjectUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  images     ProjectImage[]
  tags       ProjectTag[]

  @@index([isPublished, order])
  @@index([isFeatured, order])
  @@index([year])
}

model ProjectImage {
  id          String  @id @default(cuid())
  projectId   String
  mediaId     String
  altOverride String? @db.VarChar(160)
  caption     String? @db.VarChar(300)
  order       Int     @default(0)
  isVisible   Boolean @default(true)

  project Project    @relation(fields: [projectId], references: [id], onDelete: Cascade)
  media   MediaAsset @relation("ProjectImageMedia", fields: [mediaId], references: [id], onDelete: Cascade)

  @@unique([projectId, mediaId])
  @@index([projectId, order])
}

// ─────────────────────────── Tags ────────────────────────────

model Tag {
  id         String   @id @default(cuid())
  name       String   @db.VarChar(60)
  slug       String   @unique @db.VarChar(60)
  kind       TagKind  @default(TECH)
  colorToken String?  @db.VarChar(40)
  createdAt  DateTime @default(now())

  projects    ProjectTag[]
  experiences ExperienceTag[]

  @@index([kind])
}

model ProjectTag {
  projectId String
  tagId     String
  order     Int    @default(0)

  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  tag     Tag     @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([projectId, tagId])
  @@index([tagId])
}

model ExperienceTag {
  experienceId String
  tagId        String
  order        Int    @default(0)

  experience Experience @relation(fields: [experienceId], references: [id], onDelete: Cascade)
  tag        Tag        @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([experienceId, tagId])
  @@index([tagId])
}

// ─────────────────────────── Skills ──────────────────────────

model SkillCategory {
  id          String   @id @default(cuid())
  name        String   @db.VarChar(120)
  slug        String   @unique @db.VarChar(120)
  description String?  @db.Text
  iconKey     String?  @db.VarChar(40)
  order       Int      @default(0)
  isPublished Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  skills Skill[]

  @@index([isPublished, order])
}

model Skill {
  id          String   @id @default(cuid())
  categoryId  String
  name        String   @db.VarChar(80)
  level       Int?
  iconKey     String?  @db.VarChar(40)
  iconAssetId String?
  order       Int      @default(0)
  isPublished Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  category  SkillCategory @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  iconAsset MediaAsset?   @relation("SkillIcon", fields: [iconAssetId], references: [id], onDelete: SetNull)

  @@unique([categoryId, name])
  @@index([categoryId, order])
}

// ────────────────────────── Contacto ─────────────────────────

model ContactInfo {
  id                  String   @id @default("singleton")
  heading             String   @default("Conversemos.") @db.VarChar(120)
  intro               String?  @db.Text
  email               String   @db.VarChar(255)
  phone               String?  @db.VarChar(40)
  showPhone           Boolean  @default(false)
  location            String?  @db.VarChar(120)
  availabilityMessage String?  @db.Text
  isAvailable         Boolean  @default(true)
  formEnabled         Boolean  @default(true)
  formRecipientEmail  String?  @db.VarChar(255)
  footerNote          String?  @db.Text
  updatedAt           DateTime @updatedAt
  updatedById         String?

  updatedBy   AdminUser?       @relation("ContactUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  socialLinks SocialLink[]
  messages    ContactMessage[]
}

model SocialLink {
  id        String         @id @default(cuid())
  contactId String
  platform  SocialPlatform
  label     String         @db.VarChar(60)
  url       String         @db.VarChar(500)
  handle    String?        @db.VarChar(80)
  order     Int            @default(0)
  isVisible Boolean        @default(true)

  contact ContactInfo @relation(fields: [contactId], references: [id], onDelete: Cascade)

  @@unique([contactId, platform])
  @@index([contactId, order])
}

model ContactMessage {
  id         String   @id @default(cuid())
  contactId  String?
  name       String   @db.VarChar(120)
  email      String   @db.VarChar(255)
  subject    String?  @db.VarChar(160)
  message    String   @db.Text
  sourcePath String?  @db.VarChar(200)
  ipHash     String?  @db.VarChar(64)
  userAgent  String?  @db.VarChar(400)
  isRead     Boolean  @default(false)
  isArchived Boolean  @default(false)
  createdAt  DateTime @default(now())

  contact ContactInfo? @relation(fields: [contactId], references: [id], onDelete: SetNull)

  @@index([isRead, createdAt])
  @@index([createdAt])
}

// ────────────────── Configuración del sitio ──────────────────

model SiteSettings {
  id                 String    @id @default("singleton")
  siteName           String    @default("Ayrton Catri Portfolio") @db.VarChar(120)
  defaultTitle       String    @db.VarChar(70)
  titleTemplate      String    @default("%s | Ayrton Catri") @db.VarChar(60)
  defaultDescription String    @db.VarChar(160)
  keywords           String[]
  canonicalUrl       String    @db.VarChar(500)
  locale             String    @default("es-CL") @db.VarChar(10)
  ogImageId          String?
  faviconId          String?
  cvAssetId          String?
  cvLabel            String    @default("Descargar CV") @db.VarChar(60)
  cvUpdatedAt        DateTime?
  themeColor         String    @default("#0B1220") @db.VarChar(7)
  accentCool         String    @default("#7FA8C9") @db.VarChar(7)
  accentWarm         String    @default("#E8E2D5") @db.VarChar(7)
  analyticsProvider  String?   @db.VarChar(40)
  analyticsId        String?   @db.VarChar(80)
  maintenanceMode    Boolean   @default(false)
  updatedAt          DateTime  @updatedAt
  updatedById        String?

  ogImage   MediaAsset? @relation("SettingsOgImage", fields: [ogImageId], references: [id], onDelete: SetNull)
  favicon   MediaAsset? @relation("SettingsFavicon", fields: [faviconId], references: [id], onDelete: SetNull)
  cvAsset   MediaAsset? @relation("SettingsCv", fields: [cvAssetId], references: [id], onDelete: SetNull)
  updatedBy AdminUser?  @relation("SettingsUpdatedBy", fields: [updatedById], references: [id], onDelete: SetNull)
  navLinks  NavLink[]
}

model NavLink {
  id            String  @id @default(cuid())
  settingsId    String
  label         String  @db.VarChar(40)
  href          String  @db.VarChar(200)
  order         Int     @default(0)
  isVisible     Boolean @default(true)
  opensInNewTab Boolean @default(false)

  settings SiteSettings @relation(fields: [settingsId], references: [id], onDelete: Cascade)

  @@index([settingsId, order])
}
```

---

## 5. Resumen de índices y consultas que los justifican

| Índice | Consulta que lo motiva |
|---|---|
| `Experience @@index([isPublished, order])` | Timeline público: `where isPublished orderBy order asc` |
| `Experience @@unique([company, role, startDate])` | Clave natural del `upsert` del seed; impide duplicados |
| `Project @@unique([slug])` | `/proyectos/[slug]` y `generateStaticParams` |
| `Project @@index([isPublished, order])` | Listado público de proyectos |
| `Project @@index([isFeatured, order])` | Bloque de destacados en la home |
| `Skill @@index([categoryId, order])` | Grilla de skills agrupada por categoría |
| `SkillCategory @@index([isPublished, order])` | Orden de categorías |
| `MediaAsset @@unique([provider, storageKey])` | Idempotencia de subidas y del seed |
| `MediaAsset @@index([createdAt])` | Gestor de medios ordenado por recientes |
| `*Tag @@index([tagId])` | Futuro filtrado por tecnología |
| `ContactMessage @@index([isRead, createdAt])` | Lista de mensajes no leídos |

**Sobre `@@unique` en campos `order`:** deliberadamente **no** se declara ninguno. Un índice único sobre
`order` obligaría a restricciones diferidas para poder reordenar, y Prisma no las expone con comodidad.
Con listas de menos de ~50 filas, el enfoque del §6 es más simple y más seguro.

---

## 6. Contrato de ordenamiento (§5: listas reordenables)

Aplica a `Experience`, `Project`, `SkillCategory`, `Skill`, `HeroCta`, `AboutHighlight`,
`EducationItem`, `ExperienceAchievement`, `ProjectImage`, `SocialLink`, `NavLink`.

1. **Campo:** `order Int @default(0)`. Ascendente: `order = 0` va primero.
2. **Alcance:** el orden es único **dentro del padre**. En `Experience` y `Project` el padre es la
   colección completa; en `Skill`, la categoría; en `ExperienceAchievement`, la experiencia.
3. **Desempate:** `orderBy: [{ order: 'asc' }, { createdAt: 'asc' }]`. Nunca se depende de un orden
   implícito de Postgres.
4. **Al crear:** `order = (max(order) del padre) + 1`, calculado dentro de la misma transacción.
5. **Al reordenar:** el panel envía **el array completo de IDs en el orden deseado**; la Server Action
   reescribe todas las filas afectadas a `0..n-1` **en una sola `prisma.$transaction`**. Es O(n) con
   n < 50: irrelevante en costo y elimina de raíz las colisiones y los huecos.
6. **Al borrar:** no se re-compacta. Los huecos son inofensivos porque solo importa el orden relativo.
7. **UI (§5 acepta *"drag & drop **o** control de orden"*):** v1 entrega **botones subir/bajar** más un
   campo numérico — accesible por teclado sin esfuerzo (§6 del brief) y trivial de testear en Playwright.
   El drag & drop con `dnd-kit` queda como mejora opcional sobre el mismo endpoint (deuda D-6 del ADR).
8. **Invalidación:** todo reordenamiento invalida el tag de su sección, igual que una edición
   (ADR §9.2).

---

## 7. Reglas de validación (Zod) con mensajes en español

Contrato: **un esquema por entidad en `src/lib/schemas/`, importado tanto por el formulario cliente
(React Hook Form + `zodResolver`) como por la Server Action.** Nunca se duplica una regla. Los mensajes
de abajo son los que verá el dueño en el panel, así que están redactados en español de Chile, sin
tecnicismos y diciendo qué hacer.

### Reglas transversales

| Regla | Implementación | Mensaje |
|---|---|---|
| Texto obligatorio | `.trim().min(1)` | `Este campo es obligatorio.` |
| Largo máximo | `.max(n)` | `Máximo {n} caracteres.` |
| Largo mínimo | `.min(n)` | `Debe tener al menos {n} caracteres.` |
| URL | `.url()` + protocolo `http`/`https` | `Ingresa una URL válida que comience con http:// o https://` |
| Email | `.email()` | `Ingresa un correo electrónico válido.` |
| Slug | `regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)` | `Usa solo minúsculas, números y guiones (ejemplo: mi-proyecto).` |
| Color hex | `regex(/^#[0-9A-Fa-f]{6}$/)` | `Usa un color en formato hexadecimal de 6 dígitos, como #0B1220.` |
| Entero en rango | `.int().min(a).max(b)` | `Debe ser un número entre {a} y {b}.` |
| Campo opcional vacío | `.optional().or(z.literal(""))` → `null` | — (un input vacío se guarda como `null`, jamás como `""`) |

### `HeroContent`

| Campo | Regla | Mensaje |
|---|---|---|
| `title` | 2–60 | `El título del hero debe tener entre 2 y 60 caracteres.` |
| `subtitle` | 2–120 | `El subtítulo debe tener entre 2 y 120 caracteres.` |
| `shortDescription` | 20–400 | `La descripción corta debe tener entre 20 y 400 caracteres.` |
| `location` | 2–80 | `Indica tu ubicación (entre 2 y 80 caracteres).` |
| `overlayOpacity` | 0–100 | `La opacidad debe ser un número entre 0 y 100.` |
| `backgroundImageId` | cuid opcional | `La imagen seleccionada ya no existe. Elige otra.` |
| `ctas` | array 0–3 | `Puedes tener como máximo 3 botones en el hero.` |

### `HeroCta`

| Campo | Regla | Mensaje |
|---|---|---|
| `label` | 2–40 | `El texto del botón debe tener entre 2 y 40 caracteres.` |
| `href` | ruta interna que parte con `/` **o** URL absoluta | `El enlace debe ser una ruta del sitio (por ejemplo /proyectos) o una URL completa.` |

### `AboutContent`

| Campo | Regla | Mensaje |
|---|---|---|
| `heading` | 3–120 | `El título debe tener entre 3 y 120 caracteres.` |
| `introMarkdown` | 50–8000 | `La introducción debe tener entre 50 y 8.000 caracteres.` |
| `valuePropMarkdown` | ≤ 4000 opcional | `Máximo 4.000 caracteres.` |
| `ctaLabel` + `ctaHref` | refinamiento: ambos o ninguno | `Si agregas un botón, completa el texto y el enlace.` |
| `photoId` | cuid opcional | `La foto seleccionada ya no existe. Elige otra.` |

### `EducationItem`

| Campo | Regla | Mensaje |
|---|---|---|
| `institution` | 2–120 | `Indica la institución (entre 2 y 120 caracteres).` |
| `program` | 2–160 | `Indica la carrera o programa (entre 2 y 160 caracteres).` |
| `startYear`/`endYear` | 1980–2100 | `Ingresa un año entre 1980 y 2100.` |
| refinamiento | `endYear >= startYear` | `El año de término no puede ser anterior al de inicio.` |

### `Experience`

| Campo | Regla | Mensaje |
|---|---|---|
| `company` | 2–120 | `El nombre de la empresa debe tener entre 2 y 120 caracteres.` |
| `role` | 2–160 | `El cargo debe tener entre 2 y 160 caracteres.` |
| `location` | 2–160 | `Indica la ubicación del cargo.` |
| `startDate` | fecha válida, no futura > 1 año | `Selecciona una fecha de inicio válida.` |
| `endDate` | opcional; `>= startDate` | `La fecha de término no puede ser anterior a la de inicio.` |
| refinamiento | `isCurrent === true` ⇒ `endDate === null` | `Si marcaste "trabajo actual", deja vacía la fecha de término.` |
| `periodLabel` | 2–80 | `El período mostrado debe tener entre 2 y 80 caracteres.` |
| `summary` | 20–1500 | `La descripción debe tener entre 20 y 1.500 caracteres.` |
| `companyUrl` | URL opcional | `Ingresa una URL válida que comience con http:// o https://` |
| `achievements` | array 0–15, cada texto 10–600 | `Puedes agregar hasta 15 logros.` / `Cada logro debe tener entre 10 y 600 caracteres.` |
| `tags` | array 0–20 | `Puedes agregar hasta 20 tecnologías.` |

### `Project`

| Campo | Regla | Mensaje |
|---|---|---|
| `title` | 3–140 | `El título debe tener entre 3 y 140 caracteres.` |
| `slug` | patrón slug, 3–140, **único** | `Usa solo minúsculas, números y guiones (ejemplo: mi-proyecto).` / `Ya existe un proyecto con esa URL. Elige otra.` |
| `category` | 2–80 | `Indica la categoría del proyecto.` |
| `role` | 2–140 | `Indica tu rol en el proyecto.` |
| `year` | 2000–2100 | `Ingresa un año entre 2000 y 2100.` |
| `summary` | 20–600 | `El resumen de la tarjeta debe tener entre 20 y 600 caracteres.` |
| `description` | 20–900 | `La descripción debe tener entre 20 y 900 caracteres.` |
| `contentMarkdown` | ≤ 20000 | `El contenido no puede superar los 20.000 caracteres.` |
| `demoUrl` / `repoUrl` | URL opcional | `Ingresa una URL válida que comience con http:// o https://` |
| `seoTitle` | ≤ 70 opcional | `El título SEO no debería superar los 70 caracteres para verse completo en Google.` |
| `seoDescription` | ≤ 160 opcional | `La descripción SEO no debería superar los 160 caracteres.` |
| `images` | ≤ 12 | `Puedes agregar hasta 12 imágenes por proyecto.` |
| refinamiento | `isPublished` ⇒ `coverImageId != null` | `Para publicar un proyecto necesitas una imagen de portada.` |

### `Skill` / `SkillCategory`

| Campo | Regla | Mensaje |
|---|---|---|
| `SkillCategory.name` | 2–120 | `El nombre de la categoría debe tener entre 2 y 120 caracteres.` |
| `SkillCategory.slug` | patrón slug, **único** | `Ya existe una categoría con esa URL. Elige otra.` |
| `Skill.name` | 1–80, único en la categoría | `Ya agregaste esa habilidad en esta categoría.` |
| `Skill.level` | 0–100 opcional | `El nivel debe ser un número entre 0 y 100, o puedes dejarlo vacío.` |
| refinamiento | no `iconKey` **y** `iconAssetId` a la vez | `Elige un ícono del set o sube uno propio, no ambos.` |

### `ContactInfo` / `SocialLink`

| Campo | Regla | Mensaje |
|---|---|---|
| `email` | email, ≤ 255 | `Ingresa un correo electrónico válido.` |
| `phone` | opcional, `^\+?[0-9 ()-]{8,20}$` | `Ingresa un teléfono válido (por ejemplo +56 9 1234 5678).` |
| refinamiento | `showPhone` ⇒ `phone != null` | `Para mostrar el teléfono primero debes ingresarlo.` |
| `availabilityMessage` | ≤ 400 opcional | `Máximo 400 caracteres.` |
| `formEnabled` + `formRecipientEmail` | si se define, email válido | `Ingresa un correo válido para recibir los mensajes.` |
| `SocialLink.url` | URL o `mailto:` | `Ingresa una URL válida que comience con http:// o https://` |
| `SocialLink.platform` | único por contacto | `Ya tienes un enlace para esa red social.` |

### `SiteSettings`

| Campo | Regla | Mensaje |
|---|---|---|
| `defaultTitle` | 3–70 | `El título debe tener entre 3 y 70 caracteres para verse completo en Google.` |
| `titleTemplate` | debe contener `%s` | `La plantilla debe incluir %s, que se reemplaza por el título de cada página.` |
| `defaultDescription` | 50–160 | `La descripción debe tener entre 50 y 160 caracteres.` |
| `keywords` | ≤ 20 ítems, ≤ 40 c/u | `Puedes agregar hasta 20 palabras clave.` |
| `canonicalUrl` | URL absoluta | `Ingresa la URL completa del sitio, por ejemplo https://ayrtoncatri.cl` |
| `themeColor` / `accentCool` / `accentWarm` | hex 6 | `Usa un color en formato hexadecimal de 6 dígitos, como #0B1220.` |
| `cvAssetId` | debe apuntar a `kind = DOCUMENT`, `application/pdf` | `El CV debe ser un archivo PDF.` |
| `ogImageId` | recomendado 1200×630 | `Para que se vea bien al compartir, usa una imagen de 1200×630 píxeles.` (advertencia, no bloquea) |

### `MediaAsset` (subida)

| Regla | Mensaje |
|---|---|
| Tipo permitido en imágenes: `image/jpeg`, `image/png`, `image/webp`, `image/avif`, `image/svg+xml` | `Formato no permitido. Usa JPG, PNG, WebP, AVIF o SVG.` |
| Tipo permitido en documentos: `application/pdf` | `Solo se permiten archivos PDF.` |
| Tamaño imagen ≤ 5 MB | `La imagen no puede superar los 5 MB.` |
| Tamaño documento ≤ 10 MB | `El archivo no puede superar los 10 MB.` |
| `alt` obligatorio si `kind = IMAGE` | `Escribe un texto alternativo: describe la imagen para quienes usan lector de pantalla.` |
| `alt` 3–160 | `El texto alternativo debe tener entre 3 y 160 caracteres.` |

### `AdminUser` (login y cambio de contraseña)

| Regla | Mensaje |
|---|---|
| Credenciales inválidas (**mensaje único** para email inexistente y clave errada — R-7 del ADR) | `Correo o contraseña incorrectos.` |
| Cuenta bloqueada | `Demasiados intentos fallidos. Intenta nuevamente en unos minutos.` |
| Cuenta inactiva | `Esta cuenta está desactivada.` |
| Contraseña nueva: ≥ 12, con mayúscula, minúscula y número | `La contraseña debe tener al menos 12 caracteres, con mayúsculas, minúsculas y números.` |
| Confirmación | `Las contraseñas no coinciden.` |

### `ContactMessage` (formulario público)

| Regla | Mensaje |
|---|---|
| `name` 2–120 | `Ingresa tu nombre.` |
| `email` | `Ingresa un correo electrónico válido para poder responderte.` |
| `message` 10–5000 | `El mensaje debe tener entre 10 y 5.000 caracteres.` |
| Honeypot no vacío | `No se pudo enviar el mensaje.` (respuesta genérica: nunca revelar la trampa antispam) |

---

## 8. Interfaz del adaptador de storage (§3 del brief)

Requisito cerrado: **filesystem local en desarrollo, Cloudinary o Vercel Blob en producción cambiando
solo variables de entorno.** Contrato en `src/lib/storage/`:

```ts
// src/lib/storage/types.ts

export type StorageProviderName = 'local' | 'vercel-blob' | 'cloudinary';

export interface PutObjectInput {
  /** Contenido del archivo. Buffer para evitar dependencias de stream entre drivers. */
  body: Buffer;
  /** Ruta lógica SIN slash inicial: "projects/beatbox-cover.webp". El driver antepone su prefijo. */
  key: string;
  contentType: string;
  /** Cache-Control sugerido. Los drivers que no lo soporten deben ignorarlo, no fallar. */
  cacheControl?: string;
  /** Metadatos opcionales. Cloudinary y Blob los mapean a sus propias etiquetas. */
  metadata?: Record<string, string>;
}

export interface StoredObject {
  /** Clave definitiva en el proveedor. Puede diferir de la pedida (dedupe, sufijos). */
  key: string;
  url: string;
  bytes: number;
  contentType: string;
  width?: number;
  height?: number;
  checksum?: string;
}

export interface StorageAdapter {
  readonly provider: StorageProviderName;
  put(input: PutObjectInput): Promise<StoredObject>;
  /** Idempotente: borrar algo inexistente NO lanza error. */
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  /** URL pública. `transform` es best-effort: los drivers que no la soporten devuelven la URL base. */
  getUrl(key: string, transform?: { width?: number; quality?: number }): string;
}

/** Única fábrica. Lee STORAGE_DRIVER. Falla al arrancar si falta una env del driver elegido. */
export function getStorageAdapter(): StorageAdapter;
```

**Reglas de implementación**

| Aspecto | Regla |
|---|---|
| Selección | `STORAGE_DRIVER = local \| vercel-blob \| cloudinary`. Ningún otro archivo lee esa variable: solo la fábrica. |
| Validación temprana | Si falta una env del driver elegido, se falla **al iniciar** con un mensaje claro, nunca en medio de una subida (§6: sin fallos silenciosos). |
| Persistencia | `MediaAsset.provider` guarda con qué driver se subió cada archivo. Cambiar de driver **no invalida lo ya subido**: `url` sigue siendo la buena y las lecturas siguen funcionando. |
| Migración entre proveedores | Fuera de alcance de v1. Se documenta como script `pnpm media:migrate` (deuda D-4 del ADR). |
| Driver `local` | Escribe en `STORAGE_LOCAL_DIR` (por defecto `./public/uploads`, ignorado por git) y devuelve `${STORAGE_PUBLIC_BASE_URL}/${key}`. `next.config.ts` debe declarar `images.localPatterns` para `/uploads/**` (riesgo R-5 del ADR). **No sirve en Vercel: el filesystem es efímero.** La fábrica lo rechaza si `NODE_ENV === 'production'`. |
| Driver `vercel-blob` | `@vercel/blob` con `BLOB_READ_WRITE_TOKEN`. `remotePatterns` para `*.public.blob.vercel-storage.com`. |
| Driver `cloudinary` | SDK oficial `cloudinary`. `getUrl` puede aprovechar transformaciones `f_auto,q_auto`. `remotePatterns` para `res.cloudinary.com` (ya presente en el `next.config.ts` del sitio actual). |
| Consumo | El código de negocio **nunca** importa un driver concreto ni construye URLs a mano: siempre `getStorageAdapter()` y `MediaAsset.url`. |

---

## 9. Forma del seed inicial

### 9.1 Principios

1. **Fuente única:** `prisma/seed.ts` lee **solo** de `content-source/` y de `docs/cv-ayrton-catri.pdf`.
   Ningún texto se transcribe a mano dentro del código (riesgo R-9 del ADR).
2. **Idempotente:** todo es `upsert` por clave natural. Correrlo dos veces deja la base idéntica.
3. **Transaccional por sección:** si falla una sección, no queda a medias.
4. **Los medios primero:** se suben por el adaptador de storage vigente y se crean los `MediaAsset`
   antes que cualquier entidad que los referencie.
5. **Verificable:** al terminar imprime un conteo por entidad, que es lo que `qa-tester` contrasta
   contra `content-source/` (DoD §7).

### 9.2 Contrato de archivos esperados en `content-source/`

> **Estado al 2026-08-20: `content-source/` está vacío.** Es el entregable paralelo de
> `content-researcher` (Fase 1). Esta tabla es el **contrato de nombres y formas** que el seed espera.
> Si `content-researcher` entrega otros nombres, se ajusta el mapeo del seed —**no el modelo de datos**
> (incertidumbre I-4 del ADR).

| Archivo esperado | Entidades que alimenta | Clave natural del `upsert` |
|---|---|---|
| `content-source/hero.json` | `HeroContent` + `HeroCta[]` | `id = "singleton"` |
| `content-source/about.json` | `AboutContent` + `AboutHighlight[]` + `EducationItem[]` | `id = "singleton"` |
| `content-source/experience.json` | `Experience` + `ExperienceAchievement[]` + tags | `(company, role, startDate)` |
| `content-source/projects.json` | `Project` + `ProjectImage[]` + tags | `slug` |
| `content-source/skills.json` | `SkillCategory` + `Skill` | `SkillCategory.slug`, `(categoryId, name)` |
| `content-source/contact.json` | `ContactInfo` + `SocialLink[]` | `id = "singleton"`, `(contactId, platform)` |
| `content-source/site-settings.json` | `SiteSettings` | `id = "singleton"` |
| `content-source/media/` + `media/manifest.json` | `MediaAsset` | `(provider, storageKey)` |
| `docs/cv-ayrton-catri.pdf` | `MediaAsset(kind=DOCUMENT)` → `SiteSettings.cvAssetId` | `(provider, "documents/cv-ayrton-catri.pdf")` |
| *(derivado, sin archivo)* | `Tag` | `slug`, vía `connectOrCreate` desde experiencias y proyectos |
| *(desde env)* | `AdminUser` | `SEED_ADMIN_EMAIL`; contraseña con hash desde `SEED_ADMIN_PASSWORD` |

### 9.3 Mapeo campo a campo desde el contenido real de hoy

Origen verificado leyendo `E:/portfolio-ayrton-catri` (solo lectura). Sirve como referencia de forma
para `content-researcher` y como red de seguridad si algún archivo de `content-source/` faltara.

**Hero** ← `components/sections/Hero.tsx` (hoy son constantes en el componente)

| Destino | Origen |
|---|---|
| `title` | `nameFirst + " " + nameLast` → `AYRTON CATRI` |
| `subtitle` | `role` |
| `shortDescription` | `summary` |
| `location` | `location`, **quitando las runas decorativas `ᛟ`** (son diseño, no contenido) |
| `eyebrow` | `ᚨᚱᛏᛟᚾ · ᚲᚨᛏᚱᛁ` (bloque decorativo del desktop) |
| `ctas[0]` | `{ label: "Ver Proyectos", href: "/proyectos", variant: PRIMARY, order: 0 }` |
| `ctas[1]` | `{ label: "Descargar CV", href: "/api/cv", variant: SECONDARY, isDownload: true, order: 1 }` — **`href` apunta a la ruta, no al PDF**, para que reemplazar el CV no obligue a editar el botón |
| `backgroundImageId` | Sin equivalente: hoy el fondo es CSS. `content-researcher` debe proveerlo o queda `null` |

**Sobre Mí** ← `components/sections/AboutContent.tsx`

| Destino | Origen |
|---|---|
| `heading` | `Sobre Mí: La Arquitectura Detrás del Código` |
| `subheading` | `Ayrton Catri \| Analista Programador & Ingeniero en Informática (Último Año)` |
| `introMarkdown` | Párrafo de introducción, convertido a Markdown |
| `valuePropTitle` / `valuePropMarkdown` | Bloque *"Foco y Propuesta de Valor"*, **sin los íconos JSX** |
| `highlights[]` | Los 4 ítems de *"Soft Skills Clave"*. `title` = lo que va antes de los dos puntos; `description` = el resto |
| `education[]` | Los 4 ítems de *"Formación y Logros"*: Ingeniería en Informática (Duoc UC, 2022–2025, *Último Año*), Analista Programador (Duoc UC, 2022–2024, *Titulado con Distinción*), certificaciones y experiencia con datos |
| `ctaLabel` / `ctaHref` | `Ver Timeline de Experiencia Completa` → `/experiencia` |

**Experiencia** ← `data/experience.json` (2 registros)

| Destino | Origen | Transformación |
|---|---|---|
| `company`, `location` | `company`, `location` | directo |
| `role` | `title` | **renombrado de campo** |
| `periodLabel` | `period` | directo (`"Agosto 2024 – Julio 2025"`) |
| `startDate` / `endDate` | `period` | **parseado** a fechas ISO: `2024-08-01` / `2025-07-31`. Mes en español → número. Si no se puede parsear con confianza, `content-researcher` provee las fechas explícitas |
| `summary` | `description` | directo |
| `achievements[]` | `achievements[]` | orden = índice del array |
| tags | `tags[]` | `connectOrCreate` de `Tag` por slug |
| `order` | posición en el array | 0 = Evoluciona SPA, 1 = Intellicore |
| `isCurrent` | — | `false` en ambos (el más reciente termina en julio 2025) |

**Proyectos** ← `data/projects.ts` (4 registros; el #4 es plantilla)

| Destino | Origen | Transformación |
|---|---|---|
| `title`, `category`, `role`, `client` | idénticos | directo |
| `slug` | `slug` | ya viene generado por `slugify()`; se valida contra el patrón |
| `year` | `date` | `"2024"` (string) → `2024` (int) |
| `summary` | `description_short` | directo |
| `description` | `description` | directo |
| `contentMarkdown` | `content` | quitar la indentación del template literal |
| `demoUrl` / `repoUrl` | `link_demo` / `link_repo` | `null` se mantiene `null` |
| `isFeatured` | `isFeatured` | directo |
| `isPublished` | — | `true`, salvo el #4 *"[Plantilla] Proyecto de Automatización con Python"* → **`false`** |
| `order` | posición en el array | 0..3 |
| tags | `technologies[]` | `connectOrCreate` de `Tag` por slug |
| `coverImageId` | — | Desde `media/manifest.json`. Sin imagen ⇒ `null` **⇒ no se puede publicar** (ver refinamiento de `Project` en §7) |

**Skills** ← `data/skills.json` (4 categorías, 21 skills)

| Destino | Origen |
|---|---|
| `SkillCategory.name` | `categories[].name` |
| `SkillCategory.slug` | slug del nombre (`desarrollo-web-frontend-fullstack`) |
| `SkillCategory.order` | índice de la categoría |
| `Skill.name` / `Skill.level` / `Skill.iconKey` | `skills[].name` / `.level` / `.icon` |
| `Skill.order` | índice dentro de la categoría |

**Contacto** ← `app/contacto/page.tsx` + `components/layout/Footer.tsx`

| Destino | Origen | Nota |
|---|---|---|
| `heading` | `Conversemos.` | |
| `intro` | Párrafo de cabecera | quitar los `**` del texto plano |
| `email` | `catriayrton@gmail.com` | ⚠️ El código lo marca con `// REEMPLAZAR con tu email real`. **`content-researcher` debe confirmarlo contra el CV** |
| `phone` | `+56 9 XXXX XXXX` | ⚠️ Marcador de posición. Si no hay número real: `null` y `showPhone = false` |
| `socialLinks[0]` | LinkedIn `https://www.linkedin.com/in/ayrtoncatri/` | `order 0` |
| `socialLinks[1]` | GitHub `https://github.com/ayrtoncatri` | `order 1` |
| `footerNote` | Nota en cursiva del final | |

**Configuración del sitio** ← `app/layout.tsx`

| Destino | Origen | Nota |
|---|---|---|
| `defaultTitle` | `Ayrton Catri \| Ing. Informática FullStack & Automatización TI` | **83 caracteres: excede el máximo de 70.** Debe acortarse en la migración |
| `defaultDescription` | `metadata.description` | Hoy termina en `...`: hay que redactarla completa, 50–160 |
| `keywords` | `["Ayrton Catri", "Ingeniero Informática Chile", "FullStack Developer"]` | |
| `canonicalUrl` | `https://[tudominio].cl` | ⚠️ **Marcador de posición en el código.** Requiere el dominio real (o la URL de Vercel) |
| `ogImageId` | `/og-image-gow.jpg` | ⚠️ Referencia a God of War: §1 pide alejarse del tono gamer. **Debería reemplazarse** con la identidad "nórdico serio" |
| `themeColor` | `#02040a` | Se **actualiza** a `#0B1220` (paleta nueva de §1) |
| `accentCool` / `accentWarm` | `#7FA8C9` / `#E8E2D5` | Valores nuevos de §1, no del sitio actual |
| `cvAssetId` | `docs/cv-ayrton-catri.pdf` | Se sube por el adaptador a `documents/cv-ayrton-catri.pdf` |

### 9.4 Orden de ejecución del seed

```
1. AdminUser            (desde env; sin él no hay panel)
2. MediaAsset           (subir por el adaptador → crear filas)
3. SiteSettings         (necesita ogImage, favicon, cvAsset)
4. HeroContent → HeroCta
5. AboutContent → AboutHighlight, EducationItem
6. Tag                  (derivados de experiencias y proyectos)
7. Experience → ExperienceAchievement, ExperienceTag
8. Project → ProjectImage, ProjectTag
9. SkillCategory → Skill
10. ContactInfo → SocialLink
11. Reporte de conteos por entidad
```

---

## 10. Puntos de atención para `backend-engineer`

1. **Auth.js con provider Credentials obliga a sesión JWT**: no se crean las tablas `Account`,
   `Session` ni `VerificationToken`. `AdminUser` es la única tabla de auth (§3.1, R-2 del ADR).
2. **Ninguna consulta debe seleccionar `passwordHash`.** Usar `select` explícito en todas las lecturas
   de `AdminUser`, jamás `findMany()` a secas.
3. **El sitio público filtra siempre** por `isPublished` / `isVisible`; el panel nunca.
4. **Toda escritura pasa por su esquema Zod** (§7) tanto en el cliente como en la Server Action. Un
   único esquema, dos consumidores.
5. **Toda escritura termina invalidando su tag** (ADR §9.2). Un guardado que no invalida es un bug.
6. **El markdown se sanitiza al renderizar**, aunque venga de un administrador autenticado.
7. **`prisma/seed.ts` no contiene contenido literal**: solo lee `content-source/`.
8. **`MediaAsset` se borra solo de forma explícita**, mostrando antes cuántas entidades lo referencian.
9. **Confirmar el bloque `generator` de Prisma 7** contra la documentación vigente antes de la primera
   migración (§4).
10. **Validar `pnpm build` con Turbopack como primera tarea de la Fase 2** (ADR, R-3), antes de escribir
    el panel: si hay fricción con Prisma 7, la salida oficial es `next build --webpack`.
