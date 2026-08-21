---
seccion: sobre-mi
titulo_seccion: Sobre Mí
ruta_actual: "/sobre-mi"
campos:
  titulo: "Sobre Mí: La Arquitectura Detrás del Código"
  subtitulo: "Ayrton Catri | Analista Programador & Ingeniero en Informática (Último Año)"
  # Cuerpo largo en Markdown más abajo
  cta_final_etiqueta: "Ver Timeline de Experiencia Completa"
  cta_final_href: "/experiencia"
fuente: [código/components/sections/AboutContent.tsx, sitio/sobre-mi]

foto_perfil:
  # §5 del brief exige foto en Sobre Mí. HOY NO EXISTE NINGUNA.
  existe: false
  url: null
  alt_propuesto: "Retrato de Ayrton Catri, ingeniero en informática"
  alt_es_propuesta: true
  estado: "HUECO — el sitio actual no publica ninguna foto de perfil. Ver `_inventario.md`."

bloque_destacado:
  titulo: "Foco y Propuesta de Valor"
  icono_actual: "lucide:Zap"
  texto: >-
    Mi principal fortaleza reside en mi versatilidad. Tengo una fuerte orientación al Desarrollo
    Web FullStack (Angular, Node.js, Next.js) y al mismo tiempo, soy especialista en Gestión TI y
    Automatización de Procesos (Power Platform, SQL). Busco construir sistemas escalables que
    optimicen la operación y mejoren la experiencia del usuario.
  fuente: [código/components/sections/AboutContent.tsx, sitio/sobre-mi]

soft_skills:
  titulo_bloque: "Soft Skills Clave"
  icono_actual: "lucide:CheckCircle"
  items:
    - orden: 1
      texto: >-
        Adaptabilidad y Aprendizaje Rápido: Capacidad demostrada para integrar nuevas tecnologías y
        lógicas de negocio complejas (ej. integración SOAP con ERP).
      fuente: [código/components/sections/AboutContent.tsx, sitio/sobre-mi]
    - orden: 2
      texto: >-
        Resolución de Problemas: Enfoque proactivo para identificar cuellos de botella y diseñar
        soluciones efectivas, tanto en código como en infraestructura.
      fuente: [código/components/sections/AboutContent.tsx, sitio/sobre-mi]
    - orden: 3
      texto: >-
        Comunicación: Habilidad para gestionar requerimientos de usuarios no técnicos y traducirlos
        en soluciones de ingeniería.
      fuente: [código/components/sections/AboutContent.tsx, sitio/sobre-mi]
    - orden: 4
      texto: >-
        Enfoque en la Calidad: Experiencia en análisis de requerimientos, modelado de datos y
        calidad de software.
      fuente: [código/components/sections/AboutContent.tsx, sitio/sobre-mi]

formacion_y_logros_publicado:
  # Lista tal cual la publica hoy el sitio. NO coincide del todo con el CV: ver discrepancias.
  titulo_bloque: "Formación y Logros"
  icono_actual: "lucide:GraduationCap"
  items:
    - orden: 1
      texto: "Ingeniería en Informática (Último Año) - Duoc UC (2022–2025)"
      fuente: [código/components/sections/AboutContent.tsx, sitio/sobre-mi]
    - orden: 2
      texto: "Analista Programador Computacional (Titulado con Distinción) - Duoc UC (2022–2024)"
      fuente: [código/components/sections/AboutContent.tsx, sitio/sobre-mi]
    - orden: 3
      texto: "Certificados en: Arquitectura de Software, Análisis de Requerimientos, Calidad de Software, Programación con IA."
      fuente: [código/components/sections/AboutContent.tsx, sitio/sobre-mi]
    - orden: 4
      texto: "Experiencia con Data: SQL, PL/SQL, Looker Studio, Google Colab."
      fuente: [código/components/sections/AboutContent.tsx, sitio/sobre-mi]

# ---------------------------------------------------------------------------
# Datos estructurados del CV. El sitio actual NO los publica en este formato,
# pero §5 pide poder editarlos, y el CV es fuente primaria para formación.
# ---------------------------------------------------------------------------
formacion_cv:
  - orden: 1
    nivel: superior
    institucion: "Duoc UC"
    titulo: "Cursando último año Ingeniería en Informática"
    ubicacion: "Maipú, Región Metropolitana, Chile"
    fecha_inicio: 2022-01
    fecha_fin: 2025-12
    en_curso: true
    distincion: null
    publicado_en_sitio: true
    fuente: [cv]
  - orden: 2
    nivel: superior
    institucion: "Duoc UC"
    titulo: "Analista Programador Computacional"
    ubicacion: "Maipú, Región Metropolitana, Chile"
    fecha_inicio: 2022-01
    fecha_fin: 2024-12
    en_curso: false
    distincion: "Dos votos de distinción"
    publicado_en_sitio: true
    fuente: [cv]
  - orden: 3
    nivel: secundario
    institucion: "Liceo Comercial Molina Lavin"
    titulo: "Técnico Nivel Medio Administración de empresas"
    ubicacion: "Quinta Normal, Región Metropolitana, Chile"
    fecha_inicio: 2012-01
    fecha_fin: 2016-12
    en_curso: false
    distincion: null
    publicado_en_sitio: false
    fuente: [cv]

certificados_cv:
  # El CV los lista en MAYÚSCULAS. Se conserva el texto original y se añade una forma
  # en capitalización normal claramente marcada como propuesta editorial.
  - orden: 1
    nombre_original: "ARQUITECTURA DE SOFTWARE."
    nombre_propuesto: "Arquitectura de Software"
    nombre_es_propuesta: true
    publicado_en_sitio: true
    fuente: [cv]
  - orden: 2
    nombre_original: "PROGRAMACIÓN DE SOFTWARE."
    nombre_propuesto: "Programación de Software"
    nombre_es_propuesta: true
    publicado_en_sitio: false
    fuente: [cv]
  - orden: 3
    nombre_original: "ANÁLISIS Y DESARROLLO DE MODELOS DE DATOS."
    nombre_propuesto: "Análisis y Desarrollo de Modelos de Datos"
    nombre_es_propuesta: true
    publicado_en_sitio: false
    fuente: [cv]
  - orden: 4
    nombre_original: "CALIDAD DE SOFTWARE."
    nombre_propuesto: "Calidad de Software"
    nombre_es_propuesta: true
    publicado_en_sitio: true
    fuente: [cv]
  - orden: 5
    nombre_original: "ANÁLISIS Y PLANIFICACIÓN DE REQUERIMIENTOS INFORMÁTICOS."
    nombre_propuesto: "Análisis y Planificación de Requerimientos Informáticos"
    nombre_es_propuesta: true
    publicado_en_sitio: true
    fuente: [cv]
  - orden: 6
    nombre_original: "INTERNACIONAL EN INGLÉS INTERMEDIO."
    nombre_propuesto: "Certificación Internacional en Inglés Intermedio"
    nombre_es_propuesta: true
    publicado_en_sitio: false
    fuente: [cv]

resumen_profesional_cv:
  publicado_en_sitio: false
  texto: >-
    Analista Programador Computacional y estudiante de Ingeniería Informática con experiencia en
    desarrollo FullStack y gestión de TI. Destaco por mi capacidad de aprendizaje, adaptabilidad y
    enfoque en la resolución de problemas. He trabajado en administración de licencias de software,
    auditoría de usuarios, generación de reportes financieros y desarrollo web con tecnologías
    modernas. Busco oportunidades donde pueda aportar mis conocimientos en TI como también en
    Desarrollo web y seguir creciendo profesionalmente
  fuente: [cv]
---

# Sobre Mí

Texto largo tal cual está publicado hoy en `/sobre-mi`. **No se ha reescrito nada.**

## Encabezado

> # Sobre Mí: La Arquitectura Detrás del Código
>
> Ayrton Catri | Analista Programador & Ingeniero en Informática (Último Año)

## Introducción

Hola, soy Ayrton Catri. Mi trayectoria profesional es el resultado de la fusión entre el análisis riguroso y la ejecución técnica de soluciones. Titulado como Analista Programador y cursando el último año de Ingeniería en Informática, he cultivado un perfil único que va más allá del desarrollo tradicional.

## Foco y Propuesta de Valor

Mi principal fortaleza reside en mi versatilidad. Tengo una fuerte orientación al Desarrollo Web FullStack (Angular, Node.js, Next.js) y al mismo tiempo, soy especialista en Gestión TI y Automatización de Procesos (Power Platform, SQL). Busco construir sistemas escalables que optimicen la operación y mejoren la experiencia del usuario.

> Nota de fidelidad: en el sitio real, `Angular, Node.js, Next.js` va precedido de un ícono
> `<Code />` y `Power Platform, SQL` de un ícono `<Terminal />`, ambos dentro del paréntesis.
> El texto no cambia; solo desaparece el ícono al pasar a Markdown.

## Soft Skills Clave

- Adaptabilidad y Aprendizaje Rápido: Capacidad demostrada para integrar nuevas tecnologías y lógicas de negocio complejas (ej. integración SOAP con ERP).
- Resolución de Problemas: Enfoque proactivo para identificar cuellos de botella y diseñar soluciones efectivas, tanto en código como en infraestructura.
- Comunicación: Habilidad para gestionar requerimientos de usuarios no técnicos y traducirlos en soluciones de ingeniería.
- Enfoque en la Calidad: Experiencia en análisis de requerimientos, modelado de datos y calidad de software.

## Formación y Logros (como está publicado)

- Ingeniería en Informática (Último Año) - Duoc UC (2022–2025)
- Analista Programador Computacional (Titulado con Distinción) - Duoc UC (2022–2024)
- Certificados en: Arquitectura de Software, Análisis de Requerimientos, Calidad de Software, Programación con IA.
- Experiencia con Data: SQL, PL/SQL, Looker Studio, Google Colab.

## Resumen profesional del CV (hoy NO publicado)

> Analista Programador Computacional y estudiante de Ingeniería Informática con experiencia en desarrollo FullStack y gestión de TI. Destaco por mi capacidad de aprendizaje, adaptabilidad y enfoque en la resolución de problemas. He trabajado en administración de licencias de software, auditoría de usuarios, generación de reportes financieros y desarrollo web con tecnologías modernas. Busco oportunidades donde pueda aportar mis conocimientos en TI como también en Desarrollo web y seguir creciendo profesionalmente

Es el mejor candidato a "descripción corta" o "bio" si el rediseño necesita un párrafo de bio
distinto al de la página. **No decidido**: requiere visto bueno del dueño.

## Discrepancias detectadas en esta sección

Se documentan en detalle en `_inventario.md`. Resumen:

1. El sitio dice **"Titulado con Distinción"**; el CV dice **"(Dos votos de distinción)"**.
2. El sitio lista un certificado en **"Programación con IA"** que **no aparece en el CV**, y omite
   tres que sí están en el CV (Programación de Software; Análisis y Desarrollo de Modelos de Datos;
   Internacional en Inglés Intermedio).
3. El sitio no publica la **formación secundaria** (Liceo Comercial Molina Lavin, 2012–2016).
4. **No hay foto de perfil** en ninguna parte del sitio, y §5 la exige.
