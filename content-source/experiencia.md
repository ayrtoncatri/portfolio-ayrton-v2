---
seccion: experiencia
titulo_seccion: Experiencia
ruta_actual: "/experiencia"
# Textos de encabezado que hoy sólo aparecen en el bloque de experiencia de la home
encabezado_home:
  titulo: "Trayectoria"
  eyebrow: "Crónicas de Ascensión"
  bajada: >-
    El camino del desarrollo no es una línea recta, sino una forja constante de habilidades y
    soluciones.
  cta_etiqueta: "Explorar Historial Completo"
  cta_href: "/experiencia"
  fuente: [código/app/(main)/page.tsx, sitio/home]
# La página /experiencia NO tiene encabezado propio: entra directo al timeline.
encabezado_pagina:
  existe: false
  estado: "HUECO — /experiencia arranca sin título ni bajada. Ver `_inventario.md`."
etiquetas_ui:
  resumen_rol: "Resumen del Rol"
  logros_movil: "Impacto Crítico"
  logros_desktop: "Impacto Crítico & Hitos"
  fuente: [código/components/sections/Timeline.tsx]

entradas:
  - id: 1
    orden: 1
    empresa: "Evoluciona SPA"
    cargo: "Encargado del Área TI y FullStack Developer"
    periodo_texto_publicado: "Agosto 2024 – Julio 2025"
    fecha_inicio: 2024-08
    fecha_fin: 2025-07
    ubicacion: "Santiago Centro, Región Metropolitana, Chile"
    descripcion: >-
      Rol híbrido enfocado en la gestión de infraestructura de software y desarrollo de soluciones
      FullStack para optimizar procesos internos y de negocio.
    tecnologias: ["Gestión TI", "SQL Server", "Power Platform", "E-commerce", "SOAP", "FullStack"]
    bullets:
      - >-
        Automatización de Auditorías: Implementé flujos en Power Platform para automatizar la
        auditoría de usuarios de Microsoft 365, reduciendo el tiempo de revisión manual en un 60%.
      - >-
        Integración E-commerce: Desarrollé y mantuve un e-commerce utilizando WordPress/WooCommerce,
        integrando la gestión de stock y precios con SQL Server (Softland) mediante protocolo SOAP,
        garantizando la sincronización en tiempo real.
      - >-
        Inteligencia de Negocio (BI): Generación de reportes financieros y operativos complejos
        directamente sobre SQL Server (Softland), facilitando la toma de decisiones gerenciales.
      - >-
        Gestión de Licencias: Administración centralizada de licencias de software (Microsoft 365,
        AutoCAD) para más de 20 usuarios, asegurando la conformidad y optimización de costos.
      - >-
        Soporte TI: Proporcioné soporte técnico de primer nivel y mantención preventiva de
        infraestructura básica.
    fuente: [código/data/experience.json, sitio/experiencia, sitio/home]
    conflicto_con_cv: true
    version_cv:
      cargo: "Encargado del Área TI"
      periodo_texto: "Agosto 2024–Marzo 2025"
      fecha_inicio: 2024-08
      fecha_fin: 2025-03
      ubicacion: "Santiago, Chile"
      bullets:
        - >-
          Optimicé la gestión de licencias de software reduciendo en un 20% los costos operacionales
          mediante un mejor control de licencias de Microsoft Office 365 y AutoCAD.
        - >-
          Automaticé la auditoría de usuarios en el panel de administración de Microsoft 365,
          reduciendo el tiempo de supervisión en un 30%.
        - >-
          Desarrollé reportes para los equipos de Contabilidad y Finanzas, extrayendo datos desde la
          base de datos de Softland con SQL Server Management Studio (SSMS), lo que mejoró la
          precisión en la toma de decisiones financieras.
        - >-
          Implementé nuevas funcionalidades de e-commerce para la empresa ELEMENTO, integrando
          pasarelas de pago y optimizando la tienda en línea ferreteriaelemento.cl mediante
          WordPress, WooCommerce, PHP, JavaScript y enlaces SOAP con Softland. Esta implementación
          aumentó la tasa de conversión en un 15%.
        - >-
          Facilité el soporte técnico a más de 20 trabajadores, mejorando la disponibilidad y
          rendimiento de los equipos de trabajo (notebooks, torres y All-In-One).
        - >-
          Diseñé procesos de mantenimiento preventivo para equipos informáticos, reduciendo los
          tiempos de inactividad en un 40%.
        - >-
          Integré herramientas de seguridad informática básicas con Sophos, asegurando el
          cumplimiento de estándares internos de protección de datos.
      fuente: [cv]

  - id: 2
    orden: 2
    empresa: "Intellicore"
    cargo: "Desarrollador FrontEnd"
    periodo_texto_publicado: "Noviembre 2023 – Abril 2024"
    fecha_inicio: 2023-11
    fecha_fin: 2024-04
    ubicacion: "Remoto, Chile"
    descripcion: >-
      Enfocado en la optimización de la interfaz de usuario y desarrollo de componentes reutilizables
      y responsive para una plataforma de donaciones internacional.
    tecnologias: ["Frontend", "Angular", "UX/UI", "Responsive Design", "Dashboards", "APIs"]
    bullets:
      - >-
        Optimización UX/UI: Refactorización de componentes críticos y desarrollo responsive para
        múltiples países, mejorando la usabilidad y consistencia visual.
      - >-
        Dashboards Interactivos: Construcción de dashboards interactivos para la visualización de
        métricas de donaciones y gestión territorial, utilizando Angular.
      - >-
        Desarrollo de Plataformas: Colaboración en el desarrollo de servicios backend y frontend
        para la plataforma de gestión de donantes y campañas.
      - >-
        Calidad de Código: Adherencia a estándares de calidad y revisión de código (Code Review)
        para garantizar la escalabilidad de la base de código.
    fuente: [código/data/experience.json, sitio/experiencia, sitio/home]
    conflicto_con_cv: true
    version_cv:
      cargo: "Desarrollador FrontEnd"
      periodo_texto: "Noviem 2023–Marzo 2024"
      fecha_inicio: 2023-11
      fecha_fin: 2024-03
      ubicacion: "Santiago, Chile"
      bullets:
        - >-
          Optimicé la experiencia del usuario en múltiples secciones del sitio, lo que resultó en un
          aumento del 15% en la tasa de interacción.
        - >-
          Corregí errores y realicé mejoras en las páginas de cada país, asegurando una interfaz
          uniforme y adaptada a diferentes audiencias.
        - >-
          Implementé un servicio de gestión de información para el footer del sitio, mejorando la
          organización del contenido y reduciendo el tiempo de actualización en un 30%.
        - >-
          Diseñé y desarrollé páginas completamente responsive, incluyendo las secciones de "About"
          y "Help", optimizando su accesibilidad en dispositivos móviles y aumentando el tiempo de
          permanencia en un 20%.
        - >-
          Creé e integré secciones específicas personalizadas para cada país, asegurando que el
          contenido y la estructura cumplieran con los requisitos regionales.
        - >-
          Construí y mejoré páginas de campañas, lo que permitió una mayor conversión de usuarios y
          un incremento del 10% en la captación de donantes.
        - >-
          Desarrollé dashboards para territorio, división y donantes, proporcionando visualizaciones
          interactivas de datos clave para la toma de decisiones estratégicas.
        - >-
          Colaboré en la creación de la lista de donantes y en la página de perfil del donante,
          mejorando la transparencia y fidelización con los contribuyentes.
        - >-
          Implementé servicios de backend para gestionar información específica del formulario de
          contacto, reduciendo errores en la recepción de solicitudes en un 25%.
        - >-
          Contribuí al desarrollo del frontend de la plataforma de donaciones, asegurando una
          interfaz fluida y accesible para los usuarios, lo que ayudó a mejorar el proceso de
          donación en línea.
      fuente: [cv]

imagenes:
  - id: fondo_experiencia_desktop
    uso: "Fondo específico de la ruta /experiencia en escritorio (clase .gow-exp-midgard)"
    url: "https://res.cloudinary.com/dfd1byvwn/image/upload/v1764076962/banner-experiencia-laboral_yu1sei.png"
    alt_actual: null
    alt_propuesto: "Banner nórdico oscuro usado como fondo de la sección Experiencia"
    alt_es_propuesta: true
    peso_bytes: 3696561
    fuente: [código/app/globals.css, código/components/layout/MainLayoutWrapper.tsx]
---

# Experiencia

Dos entradas, ambas publicadas y verificadas en producción. El texto de `data/experience.json`
coincide **carácter por carácter** con lo que renderiza `/experiencia` y el bloque de la home.

## Estructura del dato actual

`data/experience.json` usa los campos: `id`, `title` (= cargo), `company`, `period` (string libre),
`location`, `description`, `achievements[]` (= bullets), `tags[]` (= tecnologías).

El campo `period` es **texto libre en español**, no una fecha. Para el nuevo modelo se propone
partirlo en `fecha_inicio` / `fecha_fin` (ISO, `null` = actualidad) y dejar que el frontend formatee.
Ambas fechas ya están normalizadas arriba.

Ninguna de las dos experiencias está en curso: las dos tienen `fecha_fin` real, así que **hoy no hay
ningún caso de `fecha_fin: null`** en los datos.

## Conflictos abiertos CV ↔ sitio

Los tres son de decisión del dueño y están tabulados en `_inventario.md`:

1. **Evoluciona SPA — fecha de término**: sitio `Julio 2025` vs CV `Marzo 2025`.
2. **Evoluciona SPA — cargo**: sitio `Encargado del Área TI y FullStack Developer` vs CV
   `Encargado del Área TI`.
3. **Intellicore — fecha de término y ubicación**: sitio `Abril 2024` / `Remoto, Chile` vs CV
   `Marzo 2024` / `Santiago, Chile`.

Además, las **métricas no coinciden**: el sitio afirma un 60% de reducción en la auditoría de
usuarios donde el CV afirma 30%, y el sitio omite las cifras de 20% (costos de licencias), 15%
(conversión e-commerce) y 40% (tiempos de inactividad) que sí trae el CV.

## Contenido del CV que el sitio no publica

El CV trae 7 bullets para Evoluciona SPA y 10 para Intellicore. El sitio publica 5 y 4
respectivamente, redactados de forma distinta (agrupados por tema, con prefijo en negrita implícita
tipo `Automatización de Auditorías:`). No es una traducción ni un recorte mecánico: son **dos
redacciones diferentes del mismo trabajo**. Ambas quedan registradas arriba sin tocar.

Trabajo del CV que hoy no aparece en ninguna versión del sitio:

- Reportes con SSMS sobre la base de Softland para Contabilidad y Finanzas.
- Integración de pasarelas de pago en ferreteriaelemento.cl.
- Seguridad informática con Sophos.
- Mantenimiento preventivo de equipos (notebooks, torres, All-In-One).
- Servicios backend del formulario de contacto (Intellicore).
- Secciones "About" y "Help", páginas de campañas y lista/perfil de donante (Intellicore).
