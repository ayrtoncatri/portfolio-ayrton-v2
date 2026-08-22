---
seccion: skills
titulo_seccion: Skills
ruta_actual: "/skills"
encabezado:
  titulo: "Mi Stack Tecnológico"
  bajada: "Dominio de frameworks modernos, gestión de datos y herramientas de automatización."
  fuente: [código/components/sections/SkillsGrid.tsx, sitio/skills]

# Escala del sitio actual: `level` numérico 0–100. Hoy NO se renderiza en pantalla
# (no hay barra de progreso); es un dato guardado sin uso visual.
escala_nivel:
  tipo: numerico
  minimo: 0
  maximo: 100
  se_muestra_hoy: false
  nota: "El componente SkillBadge sólo pinta el nombre y un emoji 🛠️ fijo. `level` e `icon` se ignoran."

categorias:
  - orden: 1
    nombre: "Desarrollo Web (Frontend/FullStack)"
    icono_actual: "lucide:Layers"
    fuente: [código/data/skills.json, sitio/skills]
    skills:
      - { orden: 1, nombre: "Angular",              nivel: 90, icono: "angular",      nivel_cv: "Avanzado (Angular 19)", fuente: [código/data/skills.json, cv] }
      - { orden: 2, nombre: "Node.js (Backend)",    nivel: 85, icono: "nodejs",       nivel_cv: "Avanzado",              fuente: [código/data/skills.json, cv] }
      - { orden: 3, nombre: "TypeScript",           nivel: 90, icono: "typescript",   nivel_cv: "Intermedio",            fuente: [código/data/skills.json, cv], conflicto_con_cv: true }
      - { orden: 4, nombre: "React / Next.js",      nivel: 75, icono: "react",        nivel_cv: "Básico",                fuente: [código/data/skills.json, cv], conflicto_con_cv: true }
      - { orden: 5, nombre: "JavaScript (ES6+)",    nivel: 95, icono: "javascript",   nivel_cv: "Avanzado",              fuente: [código/data/skills.json, cv] }
      - { orden: 6, nombre: "Tailwind CSS / CSS",   nivel: 85, icono: "tailwindcss",  nivel_cv: "CSS Flexbox y CSS Grid (sin nivel declarado)", fuente: [código/data/skills.json, cv] }

  - orden: 2
    nombre: "Bases de Datos y Data"
    icono_actual: "lucide:Database"
    fuente: [código/data/skills.json, sitio/skills]
    skills:
      - { orden: 1, nombre: "SQL (Consultas y PL/SQL)", nivel: 90, icono: "database",   nivel_cv: "Intermedio",  fuente: [código/data/skills.json, cv], conflicto_con_cv: true }
      - { orden: 2, nombre: "SQL Server",                nivel: 80, icono: "sqlserver",  nivel_cv: null,          fuente: [código/data/skills.json] }
      - { orden: 3, nombre: "PostgreSQL",                nivel: 75, icono: "postgresql", nivel_cv: null,          fuente: [código/data/skills.json] }
      - { orden: 4, nombre: "Modelado de Datos",         nivel: 85, icono: "modelling",  nivel_cv: "Modelamiento de bases de datos (sin nivel declarado)", fuente: [código/data/skills.json, cv] }
      - { orden: 5, nombre: "MongoDB Atlas",             nivel: 60, icono: "mongodb",    nivel_cv: null,          fuente: [código/data/skills.json] }

  - orden: 3
    nombre: "Programación y Backend"
    icono_actual: "lucide:Code"
    fuente: [código/data/skills.json, sitio/skills]
    skills:
      - { orden: 1, nombre: "Python",                          nivel: 80, icono: "python",       nivel_cv: "Intermedio", fuente: [código/data/skills.json, cv] }
      - { orden: 2, nombre: "Java (Básico/Intermedio)",         nivel: 65, icono: "java",         nivel_cv: "Intermedio", fuente: [código/data/skills.json, cv] }
      - { orden: 3, nombre: "APIs REST (Creación y Consumo)",   nivel: 90, icono: "api",          nivel_cv: "Intermedio", fuente: [código/data/skills.json, cv], conflicto_con_cv: true }
      - { orden: 4, nombre: "Arquitectura de Software",         nivel: 80, icono: "architecture", nivel_cv: "Certificado (sin nivel declarado)", fuente: [código/data/skills.json, cv] }

  - orden: 4
    nombre: "Herramientas, Data y Gestión TI"
    icono_actual: "lucide:Wrench"
    fuente: [código/data/skills.json, sitio/skills]
    skills:
      - { orden: 1, nombre: "Power Platform (Automatización)", nivel: 85, icono: "powerplatform", nivel_cv: "Intermedio", fuente: [código/data/skills.json, cv], conflicto_con_cv: true }
      - { orden: 2, nombre: "Git / GitHub",                    nivel: 95, icono: "git",           nivel_cv: "Intermedio", fuente: [código/data/skills.json, cv], conflicto_con_cv: true }
      - { orden: 3, nombre: "Looker Studio / Google Colab",    nivel: 70, icono: "data-analysis", nivel_cv: "Intermedio", fuente: [código/data/skills.json, cv] }
      - { orden: 4, nombre: "Windows / Soporte TI",            nivel: 80, icono: "windows",       nivel_cv: "Windows (sin nivel declarado)", fuente: [código/data/skills.json, cv] }
      - { orden: 5, nombre: "Análisis de Requerimientos",      nivel: 85, icono: "analysis",      nivel_cv: "Certificado (sin nivel declarado)", fuente: [código/data/skills.json, cv] }
      - { orden: 6, nombre: "Inglés (Intermedio)",             nivel: 70, icono: "language",      nivel_cv: "Certificación internacional, nivel intermedio", fuente: [código/data/skills.json, cv] }

# Habilidades que el CV declara y el sitio NO publica.
skills_solo_en_cv:
  - categoria_cv: "Herramientas de Ofimática"
    items: ["Word", "Excel", "PowerPoint", "SharePoint", "OneDrive", "Teams"]
    nivel_cv: "Intermedio"
    fuente: [cv]
  - categoria_cv: "Otras Herramientas"
    items: ["Google Sheets"]
    nivel_cv: "Intermedio"
    fuente: [cv]
  - categoria_cv: "Bases de Datos"
    items: ["Consultas y subconsultas", "PL/SQL"]
    nivel_cv: "Intermedio"
    fuente: [cv]

iconos:
  estado: "HUECO — los 21 `icon` de skills.json (`angular`, `nodejs`, …) no están conectados a nada."
  render_actual: "Emoji 🛠️ idéntico para todas las skills, con aria-hidden=\"true\"."
  fuente: [código/components/ui/SkillBadge.tsx, sitio/skills]
---

# Skills

4 categorías, 21 habilidades. `data/skills.json` coincide exactamente con lo publicado en `/skills`.

## Lo que el dato dice y la pantalla no muestra

`skills.json` guarda por cada skill un `name`, un `level` numérico (0–100) y un `icon` (string tipo
`"angular"`, `"nodejs"`, `"postgresql"`). **Ninguno de los dos últimos llega a pantalla**:
`SkillBadge` pinta el nombre y un emoji 🛠️ fijo para todas.

Consecuencia para el rediseño: los niveles y los íconos son datos *inéditos*. Si el panel los va a
exponer (§5 dice "nivel o ícono opcional"), hay que decidir antes si los números son correctos,
porque hoy nadie los ha visto publicados y **varios contradicen el CV**.

## Conflictos de nivel CV ↔ sitio

| Skill | Sitio (`level`) | CV | Comentario |
|---|---|---|---|
| TypeScript | 90 | Intermedio | El sitio lo pone al nivel de Angular; el CV lo baja un escalón |
| React / Next.js | 75 | Básico | Diferencia grande, y el portfolio mismo está hecho en Next.js |
| SQL (Consultas y PL/SQL) | 90 | Intermedio | |
| APIs REST | 90 | Intermedio | |
| Power Platform | 85 | Intermedio | |
| Git / GitHub | 95 | Intermedio | Es el valor más alto de todo el set |

Estos seis quedan **sin resolver** a propósito. La escala del sitio (numérica, sin leyenda) y la del
CV (Básico / Intermedio / Avanzado) ni siquiera son la misma escala, así que la equivalencia también
es una decisión del dueño: hay que fijar primero qué significa un 90.

## Skills del sitio sin respaldo en el CV

`SQL Server`, `PostgreSQL` y `MongoDB Atlas` aparecen en el sitio con nivel asignado pero **no
figuran en el CV**. (SQL Server sí aparece en el CV, pero dentro de la experiencia en Evoluciona SPA
como herramienta usada — SSMS sobre la base de Softland — no en la sección de habilidades.)

## Skills del CV que el sitio no publica

Toda la fila de ofimática (Word, Excel, PowerPoint, SharePoint, OneDrive, Teams) y Google Sheets.
Puede ser una omisión deliberada por tono; se registra para que la decisión sea explícita.
