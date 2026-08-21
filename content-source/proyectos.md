---
seccion: proyectos
titulo_seccion: Proyectos
ruta_actual: "/proyectos"
ruta_detalle: "/proyectos/[slug]"
encabezado_home:
  titulo: "PROYECTOS"
  bajada: "Artefactos forjados con código y estrategia."
  cta_etiqueta: "Explorar Archivos"
  cta_href: "/proyectos"
  destacados_mostrados: 3
  fuente: [código/components/sections/ProjectList.tsx, sitio/home]
encabezado_pagina:
  titulo: "Todos los Proyectos"
  eyebrow: "ᛟ ARCHIVO DE SABER ᛟ"
  bajada: "Una muestra de mi capacidad FullStack, experiencia en sistemas y lógica de negocio."
  volver_etiqueta: "Volver a la Home"
  volver_href: "/#proyectos"
  fuente: [código/app/proyectos/page.tsx, sitio/proyectos]
encabezado_detalle:
  volver_etiqueta: "Volver al Archivo Rúnico"
  volver_href: "/proyectos"
  etiquetas_fichas: ["Mi Rol", "Cliente/Contexto", "Finalización", "Tecnologías"]
  titulo_contenido: "Análisis Profundo (Lore)"
  titulo_tecnologias: "Runas de Tecnología"
  cta_demo: "Ver Demo"
  cta_repo: "Ver Código"
  fuente: ["código/app/proyectos/[slug]/page.tsx"]
etiquetas_tarjeta:
  cta_detalle: "Ver Saber"
  cta_demo: "Demo"
  cta_repo: "Code"
  tecnologias_visibles_max: 4
  fuente: [código/components/sections/ProjectCard.tsx]

entradas:
  - id: 1
    orden: 1
    titulo: "Beatbox Chile – Plataforma Web"
    slug: "beatbox-chile-plataforma-web"
    categoria: "FullStack / High-Level Logic"
    rol: "FullStack Developer, Arquitectura y Proyecto de Título"
    cliente: "Comunidad Beatbox Chile"
    anio: "2024"
    fecha: 2024-01-01
    destacado: true
    descripcion: >-
      Plataforma centralizada para la comunidad de Beatbox en Chile, diseñada para gestionar
      competencias, rankings y evaluaciones de batallas mediante un sistema de jueces especializado.
    descripcion_corta: >-
      Plataforma web que centraliza la administración interna de eventos y competidores, con foco en
      el desarrollo de una lógica de negocio compleja para el sistema de jueces y puntuaciones.
    tecnologias: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL", "API REST"]
    link_demo: "https://www.beatboxchile.cl/"
    link_repo: "https://github.com/ayrtoncatri/beatbox-chile"
    link_repo_verificado: false
    contenido_detalle_ref: "#beatbox-chile--plataforma-web"
    imagenes: []
    fuente: [código/data/projects.ts, sitio/home, sitio/proyectos]
    notas:
      - "El código lleva el comentario `// Usar tu repo real` junto a `link_repo`: la URL del repositorio NO está verificada."
      - "La página de detalle devuelve 404 en producción."

  - id: 2
    orden: 2
    titulo: "Tensalud Web"
    slug: "tensalud-web"
    categoria: "Frontend / Rubro Salud"
    rol: "Frontend Developer & Optimización UX/UI"
    cliente: "Rubro Salud (Demo/Prueba)"
    anio: "2023"
    fecha: 2023-01-01
    destacado: true
    descripcion: >-
      Plataforma web enfocada en mejorar la experiencia del usuario en el agendamiento y gestión de
      horas médicas.
    descripcion_corta: >-
      Desarrollo y optimización de componentes frontend para el flujo de reservas y gestión de
      información de pacientes, priorizando la usabilidad y accesibilidad.
    tecnologias: ["Next.js", "Tailwind CSS", "TypeScript", "CSS"]
    tecnologias_verificadas: false
    link_demo: "https://tensalud-web.vercel.app/"
    link_repo: null
    contenido_detalle_ref: "#tensalud-web"
    imagenes: []
    fuente: [código/data/projects.ts, sitio/home, sitio/proyectos]
    notas:
      - "El código lleva el comentario `// Basado en stack común de salud` junto a `technologies`: el stack está SUPUESTO, no verificado."
      - "Contradicción interna del propio sitio: `technologies` dice Next.js/TypeScript, pero el texto de detalle dice `demostrando manejo de frameworks potentes como Angular`."
      - "La página de detalle devuelve 404 en producción."

  - id: 3
    orden: 3
    titulo: "Ferretería Elemento – E-commerce"
    slug: "ferreteria-elemento-web"
    categoria: "E-commerce / Integración Empresarial"
    rol: "FullStack Developer & Especialista en Integración"
    cliente: "Ferretería Elemento"
    anio: "2024"
    fecha: 2024-01-01
    destacado: true
    descripcion: >-
      Implementación y desarrollo de una tienda en línea con un extenso catálogo de productos, con
      enfoque en la experiencia de compra y la integración de inventario.
    descripcion_corta: >-
      E-commerce implementado en WordPress/WooCommerce, destacando la organización eficiente del
      catálogo y la integración vital del inventario con sistemas ERP vía protocolo SOAP.
    tecnologias: ["WordPress", "WooCommerce", "PHP", "JavaScript", "SOAP"]
    link_demo: "https://ferreteriaelemento.cl/"
    link_repo: null
    contenido_detalle_ref: "#ferretería-elemento--e-commerce"
    imagenes: []
    fuente: [código/data/projects.ts, sitio/home, sitio/proyectos]
    notas:
      - "El CV encuadra este trabajo DENTRO del cargo en Evoluciona SPA (`Implementé nuevas funcionalidades de e-commerce para la empresa ELEMENTO`), no como proyecto de cliente independiente. Decidir cómo presentarlo."
      - "El slug (`ferreteria-elemento-web`) no coincide con el título (`Ferretería Elemento – E-commerce`) porque se generó desde el string `Ferreteria Elemento Web`."
      - "La página de detalle devuelve 404 en producción."

  - id: 4
    orden: 4
    titulo: "[Plantilla] Proyecto de Automatización con Python"
    slug: "plantilla-automatizacion-python"
    categoria: "Automatización / Data"
    rol: "Ingeniero de Automatización"
    cliente: "Proyecto Personal"
    anio: "2025"
    fecha: 2025-01-01
    destacado: false
    es_placeholder: true
    descripcion: >-
      Modelo para mostrar un futuro proyecto personal de scripts de automatización o análisis de
      datos.
    descripcion_corta: >-
      Próxima adición: Script de Python para automatizar la extracción y análisis de datos de
      auditoría, generando reportes directos en Looker Studio.
    tecnologias: ["Python", "Google Colab", "SQL", "Pandas"]
    link_demo: null
    link_repo: null
    contenido_detalle_ref: "#plantilla-proyecto-de-automatización-con-python"
    imagenes: []
    fuente: [código/data/projects.ts, sitio/proyectos]
    notas:
      - "ES UNA PLANTILLA VACÍA, no un proyecto real, y está PUBLICADA en /proyectos hoy."
      - "No aparece en la home porque `ProjectList` corta en los 3 primeros."
      - "Decisión pendiente del dueño: migrarla, reemplazarla por un proyecto real o eliminarla."

imagenes:
  # §5 exige imágenes por proyecto. HOY NO EXISTE NINGUNA.
  estado: "HUECO TOTAL — ningún proyecto tiene imagen. Las tarjetas son sólo texto sobre cristal."
  cantidad_actual: 0
  cantidad_necesaria_minima: 4
---

# Proyectos

Cuatro entradas en `data/projects.ts`, las cuatro publicadas en `/proyectos`. Las tres primeras
aparecen además como destacadas en la home.

> **Aviso importante sobre el detalle**: las cuatro rutas `/proyectos/<slug>` devuelven **404 en
> producción** (verificado con `curl`, incluso con user-agent de navegador). El componente de detalle
> existe en el código y los enlaces "Ver Saber" apuntan correctamente, pero la página no resuelve.
> El contenido de detalle que sigue se migró **desde el código fuente**, no desde el sitio vivo.

> **Aviso sobre el formato del detalle**: el componente hace
> `project.content.replace(/\n/g, '<br/>')` y lo inyecta con `dangerouslySetInnerHTML`. Es decir,
> **el Markdown nunca se parsea**: si la página funcionara, mostraría `##` y `*` como texto literal.
> Se conserva el Markdown original tal cual; el rediseño debería renderizarlo de verdad.

---

## Beatbox Chile – Plataforma Web

**Categoría:** FullStack / High-Level Logic · **Rol:** FullStack Developer, Arquitectura y Proyecto de Título · **Cliente:** Comunidad Beatbox Chile · **Finalización:** 2024

**Descripción (cabecera de detalle)**

Plataforma centralizada para la comunidad de Beatbox en Chile, diseñada para gestionar competencias, rankings y evaluaciones de batallas mediante un sistema de jueces especializado.

**Contenido de la página de detalle (literal, campo `content`)**

## Aporte como Proyecto de Alto Nivel Técnico
Este proyecto destaca por ser una solución integral que soporta la complejidad de un nicho específico. El desafío técnico principal fue la **modelación de la lógica de negocio del Beatbox** (sistemas de rounds, criterios de evaluación y ponderaciones).

### Funcionalidades Clave
* **Sistema de Jueces:** Herramienta especializada para la evaluación de *showcases* y batallas en tiempo real.
* **Gestión de Rankings:** Algoritmos para el cálculo dinámico y la gestión de rankings de competidores.
* **Administración Centralizada:** Módulo de control para la creación, programación y seguimiento de eventos y competidores.

Demuestra mi habilidad para aplicar **tecnologías modernas (Next.js/PostgreSQL)** a problemas complejos de modelado de datos y lógica de negocio.

---

## Tensalud Web

**Categoría:** Frontend / Rubro Salud · **Rol:** Frontend Developer & Optimización UX/UI · **Cliente:** Rubro Salud (Demo/Prueba) · **Finalización:** 2023

**Descripción (cabecera de detalle)**

Plataforma web enfocada en mejorar la experiencia del usuario en el agendamiento y gestión de horas médicas.

**Contenido de la página de detalle (literal, campo `content`)**

## Problema Resuelto
El sector salud a menudo presenta flujos de usuario complejos para el agendamiento. Este proyecto se enfocó en crear una interfaz limpia e intuitiva, reduciendo la fricción del usuario en el proceso de reserva.

### Funcionalidades Clave
* **Flujo de Agendamiento:** Interfaz simplificada para la selección de especialistas y horarios.
* **Visualización de Historial:** Dashboards interactivos para la visualización de citas pasadas y futuras.
* **Diseño Responsive:** Adaptación total a dispositivos móviles para garantizar la accesibilidad de los pacientes.

Mi rol se centró en garantizar que la interfaz fuera **robusta y amigable**, demostrando manejo de frameworks potentes como Angular en entornos de alta sensibilidad (salud).

> ⚠️ Contradicción del propio sitio: el listado de tecnologías dice `Next.js, Tailwind CSS,
> TypeScript, CSS` pero este párrafo habla de **Angular**. Requiere decisión del dueño.

---

## Ferretería Elemento – E-commerce

**Categoría:** E-commerce / Integración Empresarial · **Rol:** FullStack Developer & Especialista en Integración · **Cliente:** Ferretería Elemento · **Finalización:** 2024

**Descripción (cabecera de detalle)**

Implementación y desarrollo de una tienda en línea con un extenso catálogo de productos, con enfoque en la experiencia de compra y la integración de inventario.

**Contenido de la página de detalle (literal, campo `content`)**

## Desafío: Integración Crítica de Inventario
La tarea principal fue asegurar la **sincronización precisa de stock y precios** entre el e-commerce y el sistema de gestión interno (ERP), lo cual se logró mediante el desarrollo de conectores basados en protocolo **SOAP**.

### Puntos Clave
* **Organización de Productos:** Diseño de taxonomía y filtros para un extenso catálogo de ferretería, mejorando la búsqueda para el cliente final.
* **Experiencia de Usuario (UX):** Optimización del *checkout flow* y las páginas de producto para impulsar la conversión.
* **Conocimiento de Protocolos:** Demostración de experiencia en la integración de sistemas a nivel empresarial (SOAP), crucial para el sector TI/e-commerce.

---

## [Plantilla] Proyecto de Automatización con Python

**Categoría:** Automatización / Data · **Rol:** Ingeniero de Automatización · **Cliente:** Proyecto Personal · **Finalización:** 2025

**Descripción (cabecera de detalle)**

Modelo para mostrar un futuro proyecto personal de scripts de automatización o análisis de datos.

**Contenido de la página de detalle (literal, campo `content`)**

## Retos Técnicos y Aprendizajes
(Espacio para detallar la lógica y el impacto de tu próximo Side Project)

> ⚠️ Entrada de relleno publicada en producción. No es un proyecto real. Decisión del dueño.

---

## Huecos de esta sección

- **Imágenes: cero.** §5 pide "imágenes" por proyecto y §6 exige `alt` en todas. Hoy no hay ni una
  sola imagen de proyecto en el sitio; las tarjetas son texto sobre cristal traslúcido.
- **Detalle inaccesible**: cuatro páginas de detalle escritas y ninguna alcanzable.
- **Contenido de detalle del proyecto 4**: literalmente un paréntesis con instrucciones para el
  propio dueño.
- **`link_repo` sólo en 1 de 4** proyectos, y esa única URL viene marcada como no verificada en el
  propio código.
