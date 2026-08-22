---
seccion: site-settings
titulo_seccion: Configuración del sitio
url_produccion: "https://portfolio-ayrton-seven.vercel.app/"
idioma: "es"
locale: "es_CL"

seo_global:
  title: "Ayrton Catri | Ing. Informática FullStack & Automatización TI"
  description: "Portfolio de Ayrton Catri. Ingeniero en Informática especializado en desarrollo FullStack..."
  description_truncada: true
  description_nota: "El texto termina literalmente en `...`. Está a medio escribir en el código y así se publica."
  keywords: ["Ayrton Catri", "Ingeniero Informática Chile", "FullStack Developer"]
  authors: ["Ayrton Catri"]
  fuente: [código/app/layout.tsx, sitio/todas]

open_graph:
  title: "Ayrton Catri | FullStack Developer & Automatización"
  description: "Ingeniero en Informática con enfoque en soluciones robustas."
  site_name: "Ayrton Catri Portfolio"
  url: "https://[tudominio].cl"
  url_es_placeholder: true
  type: "website"
  locale: "es_CL"
  image:
    url_relativa: "/og-image-gow.jpg"
    url_absoluta_publicada: "https://portfolio-ayrton-seven.vercel.app/og-image-gow.jpg"
    width: 1200
    height: 630
    alt: "Ayrton Catri Portfolio"
    estado: "ROTO — devuelve 404 en producción y el archivo no existe en public/"
  fuente: [código/app/layout.tsx, sitio/todas]

favicon:
  ruta: "/favicon.ico"
  origen_repo: "app/favicon.ico"
  tipo: "image/x-icon"
  sizes: "256x256"
  peso_bytes: 27368
  estado: "OK — responde 200 en producción"
  fuente: [código/app/favicon.ico, sitio/todas]

cv_descargable:
  ruta_referenciada: "/Ayrton_Catri_CV.pdf"
  donde_se_enlaza: ["hero móvil", "hero escritorio"]
  estado: "ROTO — devuelve 404 en producción y el archivo no existe en public/"
  archivo_disponible_localmente: "E:/portfolio-ayrton-new/docs/cv-ayrton-catri.pdf"
  peso_bytes: 277240
  fuente: [código/components/sections/Hero.tsx, verificación HTTP]

tema:
  color_fondo_base: "#02040a"
  theme_color_navegador: "#02040a"
  paleta_actual:
    boreal: "#02040a"
    boreal_light: "#0a0e1a"
    rune: "#6da3c5"
    rune_dark: "#3b6e8a"
    ice: "#a3cedd"
    stone: "#94a3b8"
    accent_blue: "#6da3c5"
    accent_light: "#9ac0d1"
    hueso_pergamino: "#E0D8C8"
  viewport:
    width: "device-width"
    initial_scale: 1
    maximum_scale: 1
    user_scalable: false
    nota_a11y: "`maximumScale: 1` + `userScalable: false` bloquean el zoom. Rompe WCAG 1.4.4 y §6 exige accesibilidad mínima."
  fuente: [código/app/layout.tsx, código/app/globals.css]

tipografias_actuales:
  titulares_display:
    nombre: "Norse / Norsebold"
    origen: "local, public/fonts/Norse.otf y Norsebold.otf"
    variable_css: "--font-norse"
  titulos_secundarios:
    nombre: "Cormorant Garamond"
    origen: "next/font/google"
    pesos: ["400", "700"]
    variable_css: "--font-title"
  cuerpo:
    nombre: "Inter"
    origen: "next/font/google"
    variable_css: "--font-body"
  nota: "El brief §1 pide reemplazar la display nórdica por una serif editorial. Se registra sólo como estado actual."
  fuente: [código/app/layout.tsx]

navegacion:
  - { orden: 1, etiqueta: "Sobre Mí",   href: "/sobre-mi" }
  - { orden: 2, etiqueta: "Experiencia", href: "/experiencia" }
  - { orden: 3, etiqueta: "Proyectos",  href: "/proyectos" }
  - { orden: 4, etiqueta: "Skills",     href: "/skills" }
  - { orden: 5, etiqueta: "Contacto",   href: "/contacto" }
navegacion_extras:
  cta: { etiqueta: "Hablemos", href: "/contacto" }
  subtitulo_movil_por_item: "/ Navegar"
  logo_texto_principal: "AYRTON CATRI"
  logo_texto_secundario: "FULLSTACK DEV"
  fuente: [código/components/layout/Navbar.tsx, sitio/todas]

footer:
  copyright_formato: "© {año} AYRTON CATRI"
  anio: "dinámico (new Date().getFullYear())"
  credito: "Forjado en Next.js"
  email_visible: "contacto@ayrton.dev"
  email_href: "mailto:tuemail@dominio.com"
  email_estado: "ROTO — ambas direcciones son ficticias y no coinciden entre sí"
  redes: ["LinkedIn", "GitHub"]
  fuente: [código/components/layout/Footer.tsx, sitio/todas]

metadatos_por_pagina:
  - ruta: "/"
    title: "Ayrton Catri | Ing. Informática FullStack & Automatización TI"
    description: "Portfolio de Ayrton Catri. Ingeniero en Informática especializado en desarrollo FullStack..."
    propia: false
    nota: "Hereda del layout raíz."
  - ruta: "/sobre-mi"
    title: "Sobre Mí | Ayrton Catri - Perfil Híbrido FullStack y TI"
    description: "Conoce el perfil profesional de Ayrton Catri: Analista Programador e Ingeniero en Informática especializado en desarrollo web FullStack moderno, automatización y gestión TI."
    propia: true
  - ruta: "/experiencia"
    title: "Experiencia | Ayrton Catri - Ingeniería Informática"
    description: "Detalle de la experiencia laboral de Ayrton Catri en gestión TI, automatización (Power Platform) y desarrollo Frontend/FullStack (Intellicore, Evoluciona SPA)."
    propia: true
  - ruta: "/proyectos"
    title: "Ayrton Catri | Ing. Informática FullStack & Automatización TI"
    description: "Portfolio de Ayrton Catri. Ingeniero en Informática especializado en desarrollo FullStack..."
    propia: false
    nota: "HUECO — /proyectos NO define metadata propia y cae al title genérico del layout."
  - ruta: "/proyectos/[slug]"
    title_patron: "{título del proyecto} | Detalle de Proyecto"
    description_patron: "{descripción del proyecto}"
    keywords_patron: "[...tecnologías, 'Proyecto', 'FullStack', 'Ayrton Catri', título]"
    propia: true
    nota: "No verificable en producción: las rutas de detalle devuelven 404."
  - ruta: "/skills"
    title: "Skills y Tecnologías | Ayrton Catri"
    description: "Dominio técnico de Ayrton Catri: Angular, Next.js, Node.js, Python, SQL, Power Platform y arquitectura de software."
    propia: true
  - ruta: "/contacto"
    title: "Contacto | Ayrton Catri"
    description: "Formulario de contacto y datos de contacto directo de Ayrton Catri para propuestas de desarrollo FullStack, automatización TI e ingeniería en informática."
    propia: true
fuente_metadatos_por_pagina: [código/app/**/page.tsx, verificación HTML en producción]

ausentes:
  - "robots.txt"
  - "sitemap.xml"
  - "manifest.json / PWA"
  - "twitter:card y demás metadatos de Twitter/X"
  - "canonical"
  - "metadataBase (por eso og:image resuelve contra el dominio de Vercel)"
  - "JSON-LD / datos estructurados Person"
---

# Configuración del sitio

Todo lo de esta ficha sale de `app/layout.tsx`, `app/globals.css`, los `export const metadata` de
cada página, y se verificó leyendo el HTML servido en producción.

## Lo que está roto hoy

Tres recursos referenciados no existen. Verificado con petición HTTP directa:

| Recurso | Referenciado en | Respuesta |
|---|---|---|
| `/Ayrton_Catri_CV.pdf` | botón "Descargar CV" del hero | **404** |
| `/og-image-gow.jpg` | `og:image` de las 6 páginas | **404** |
| `mailto:tuemail@dominio.com` | botón de email del footer | dirección ficticia |

El CV descargable es un requisito explícito de §5 ("CV descargable reemplazable") y hoy **el botón
principal del hero no descarga nada**. El PDF sí existe en este repo, en
`E:/portfolio-ayrton-new/docs/cv-ayrton-catri.pdf` (277 KB), listo para servirse.

La `og:image` rota significa que cualquier link compartido del portfolio en LinkedIn o WhatsApp sale
sin previsualización. Hay que producir una nueva imagen 1200×630 acorde a la dirección "nórdico
serio" de §1 (la referencia actual era God of War).

## Lo que está a medio escribir

- `description` global: **termina en `...`**. Se publica truncada tal cual.
- `og:url`: el valor literal es `https://[tudominio].cl`, con corchetes incluidos.
- `/proyectos` no define `metadata`, así que hereda el título de la home. Es la única página con
  contenido propio que no tiene título propio.

## Accesibilidad (§6)

`viewport` fija `maximumScale: 1` y `userScalable: false`. Eso **impide hacer zoom en móvil** y es
un fallo directo de WCAG 1.4.4. Se registra aquí porque es configuración del sitio, no diseño.

## Fuentes actuales

`Norse`/`Norsebold` (local, `.otf`) para display, `Cormorant Garamond` para títulos secundarios,
`Inter` para cuerpo. La dirección de §1 pide cambiar la display nórdica por una serif editorial; se
deja constancia de lo que hay para que la migración sea consciente y no accidental.
