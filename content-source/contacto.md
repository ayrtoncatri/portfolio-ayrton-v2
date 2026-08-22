---
seccion: contacto
titulo_seccion: Contacto
ruta_actual: "/contacto"
encabezado:
  titulo: "Conversemos."
  bajada_literal: >-
    Estoy disponible para nuevas oportunidades que me permitan aplicar mi enfoque híbrido en
    **desarrollo FullStack, automatización y gestión TI**.
  bajada_nota: "Los `**` se renderizan como asteriscos literales en producción: es una errata, no negrita. Se migra el original."
  fuente: [código/app/contacto/page.tsx, sitio/contacto]

datos_contacto:
  email:
    valor: "catriayrton@gmail.com"
    etiqueta_ui: "Email"
    href: "mailto:catriayrton@gmail.com"
    confirmado_en: [código/app/contacto/page.tsx, sitio/contacto, cv]
    nota_codigo: "El código lleva el comentario `// 💡 REEMPLAZAR con tu email real` aunque el valor SÍ coincide con el del CV."
  telefono:
    valor_publicado: "+56 9 XXXX XXXX"
    valor_cv: "+56 9 50539836"
    etiqueta_ui: "Teléfono (Opcional)"
    es_placeholder_en_sitio: true
    publicar: null
    nota: "DECISIÓN PENDIENTE: el sitio publica un placeholder. Hay que decidir si el teléfono real del CV se publica o no."
    fuente: [código/app/contacto/page.tsx, sitio/contacto, cv]
  ubicacion:
    valor_cv: "Lo prado, Región Metropolitana, Chile"
    valor_hero: "Lo Prado, Chile"
    fuente: [cv, código/components/sections/Hero.tsx]

redes:
  - orden: 1
    nombre: "LinkedIn"
    url: "https://www.linkedin.com/in/ayrtoncatri/"
    etiqueta_visible: "Ayrton Catri"
    aparece_en: ["/contacto", "footer global"]
    confirmado_en: [código/app/contacto/page.tsx, código/components/layout/Footer.tsx, sitio/contacto, cv]
  - orden: 2
    nombre: "GitHub"
    url: "https://github.com/ayrtoncatri"
    etiqueta_visible: null
    aria_label: "GitHub"
    aparece_en: ["footer global"]
    confirmado_en: [código/components/layout/Footer.tsx, sitio/todas]
    nota: "No figura en el CV ni en la página /contacto: sólo en el footer, como ícono."

mensaje_disponibilidad:
  # §5 pide un "mensaje de disponibilidad" editable. Hoy está repartido en 3 textos distintos.
  existe_como_campo_unico: false
  fragmentos_actuales:
    - ubicacion_en_sitio: "/contacto — bajada del encabezado"
      texto: >-
        Estoy disponible para nuevas oportunidades que me permitan aplicar mi enfoque híbrido en
        **desarrollo FullStack, automatización y gestión TI**.
    - ubicacion_en_sitio: "/contacto — subtítulo del formulario"
      texto: "Estoy disponible para posiciones FullStack, de automatización TI o data."
    - ubicacion_en_sitio: "/contacto — nota al pie del bloque de datos directos"
      texto: >-
        Por favor, contáctame a través de LinkedIn para propuestas formales o por correo para
        consultas directas.
    - ubicacion_en_sitio: "home — sólo móvil, bajo el CTA de contacto"
      texto: "Respuesta rápida garantizada en menos de 24 horas"
  propuesta_campo_unico: >-
    PROPUESTA (redactada por el investigador, NO es texto existente): "Disponible para nuevas
    oportunidades en desarrollo FullStack, automatización y gestión TI. Respondo por correo o
    LinkedIn."
  propuesta_es_borrador: true
  fuente: [código/app/contacto/page.tsx, código/components/sections/ContactForm.tsx, código/app/(main)/page.tsx]

formulario:
  estado: "MOCK — no envía nada. `sendEmail` hace un setTimeout de 1500 ms y devuelve éxito siempre."
  titulo: "Envíame un Mensaje"
  bajada: "Estoy disponible para posiciones FullStack, de automatización TI o data."
  campos:
    - { orden: 1, name: "name",    label: "Nombre Completo",     tipo: text,     requerido: true, placeholder: "Tu nombre" }
    - { orden: 2, name: "email",   label: "Correo Electrónico",  tipo: email,    requerido: true, placeholder: "ejemplo@empresa.com" }
    - { orden: 3, name: "message", label: "Mensaje",             tipo: textarea, requerido: true, placeholder: "Hola Ayrton, estoy interesado en tu perfil...", filas: 4 }
  boton_enviar: "Enviar Mensaje"
  boton_enviando: "Enviando..."
  mensaje_exito: "¡Gracias por tu mensaje! Te responderé pronto."
  mensaje_error_generico: "Ocurrió un error al enviar el mensaje."
  mensaje_error_conexion: "Error de conexión o servidor. Por favor, intenta más tarde."
  fuente: [código/components/sections/ContactForm.tsx, sitio/contacto]

cta_contacto_home:
  titulo: "¿Listo para Optimizar o Construir?"
  bajada: "Mi perfil combina la Ingeniería de Software con la Eficiencia Operacional."
  boton: "Contactar Ahora"
  boton_href: "/contacto"
  nota_movil: "Respuesta rápida garantizada en menos de 24 horas"
  fuente: [código/app/(main)/page.tsx, sitio/home]

cta_navbar:
  etiqueta: "Hablemos"
  href: "/contacto"
  fuente: [código/components/layout/Navbar.tsx, sitio/todas]

bloque_datos_directos:
  titulo: "Información de Contacto Directo"
  nota_pie: >-
    Por favor, contáctame a través de LinkedIn para propuestas formales o por correo para consultas
    directas.
  fuente: [código/app/contacto/page.tsx, sitio/contacto]

emails_en_conflicto:
  # Tres direcciones distintas conviviendo en el mismo sitio. Ver `_inventario.md`.
  - valor: "catriayrton@gmail.com"
    donde: "/contacto (bloque de datos directos)"
    es_real: true
    fuente: [código, sitio, cv]
  - valor: "contacto@ayrton.dev"
    donde: "footer global (texto visible del botón de email)"
    es_real: false
    fuente: [código/components/layout/Footer.tsx, sitio/todas]
  - valor: "tuemail@dominio.com"
    donde: "footer global (destino real del `mailto:`)"
    es_real: false
    fuente: [código/components/layout/Footer.tsx, sitio/todas]
---

# Contacto

## Página `/contacto`

**Encabezado**

> # Conversemos.
>
> Estoy disponible para nuevas oportunidades que me permitan aplicar mi enfoque híbrido en \*\*desarrollo FullStack, automatización y gestión TI\*\*.

Los asteriscos salen literales en pantalla. Se migra el original; corregirlo es decisión editorial,
no de migración.

**Formulario**

Título `Envíame un Mensaje`, bajada `Estoy disponible para posiciones FullStack, de automatización
TI o data.`, tres campos obligatorios y el botón `Enviar Mensaje`.

El formulario **no funciona**: `ContactForm.tsx` define una función `sendEmail` marcada como
`MOCK para demostración` que espera 1500 ms y siempre responde éxito con
`¡Gracias por tu mensaje! Te responderé pronto.`. Nada se envía a ninguna parte. Cualquier mensaje
que un reclutador haya escrito ahí se perdió.

**Bloque de datos directos**

| Etiqueta | Valor publicado |
|---|---|
| Email | catriayrton@gmail.com |
| LinkedIn | Ayrton Catri → <https://www.linkedin.com/in/ayrtoncatri/> |
| Teléfono (Opcional) | `+56 9 XXXX XXXX` (placeholder) |

Y al pie: *Por favor, contáctame a través de LinkedIn para propuestas formales o por correo para
consultas directas.*

## Footer global (todas las páginas)

Íconos de LinkedIn y GitHub, más una placa de email que **muestra `contacto@ayrton.dev` pero enlaza
a `mailto:tuemail@dominio.com`**. Ninguna de las dos direcciones existe. Es el error más visible de
la sección: aparece en las seis páginas del sitio.

## Huecos

1. **Teléfono real sin publicar.** El CV trae `+56 9 50539836`; el sitio muestra `+56 9 XXXX XXXX`.
   Decisión del dueño: publicarlo, ocultar el campo, o dejar el placeholder.
2. **No hay un campo único de "mensaje de disponibilidad"** como pide §5: hay cuatro textos sueltos
   que dicen cosas parecidas en cuatro lugares distintos. Arriba queda una propuesta de texto único,
   claramente marcada como borrador.
3. **Backend de contacto inexistente.** Migrar el formulario implica decidir el servicio de envío
   (Resend, SMTP, etc.); eso le toca al arquitecto, pero el contenido de los mensajes de éxito y
   error ya está migrado arriba.
