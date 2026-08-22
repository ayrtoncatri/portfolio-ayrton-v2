---
seccion: hero
titulo_seccion: Hero
ruta_actual: "/"
campos:
  # El sitio actual parte el nombre en dos <span> dentro del mismo <h1>
  titulo: "AYRTON CATRI"
  titulo_linea_1: "AYRTON"
  titulo_linea_2: "CATRI"
  subtitulo: "INGENIERO INFORMÁTICA / FULLSTACK & AUTOMATIZACIÓN"
  descripcion_corta: >-
    Analista programador e ingeniero en informática enfocado en desarrollo full-stack y
    automatización. Construyo soluciones robustas, mantenibles y listas para producción.
  ubicacion: "ᛟ LO PRADO, CHILE ᛟ"
  ubicacion_texto_plano: "Lo Prado, Chile"
  # Eyebrow rúnico que aparece solo en desktop, encima de la ubicación
  eyebrow_runico: "ᚨᚱᛏᛟᚾ · ᚲᚨᛏᚱᛁ"
  # Indicador de scroll al pie del hero (solo desktop)
  indicador_scroll: "Explorar"
fuente: [código/components/sections/Hero.tsx, sitio/home]

botones_cta:
  - orden: 1
    etiqueta: "Ver Proyectos"
    href: "/proyectos"
    tipo: primario
    descarga: false
    fuente: [código/components/sections/Hero.tsx, sitio/home]
  - orden: 2
    etiqueta: "Descargar CV"
    href: "/Ayrton_Catri_CV.pdf"
    tipo: secundario
    descarga: true
    estado: "ROTO — el archivo devuelve 404 en producción y no existe en public/ del repo actual"
    fuente: [código/components/sections/Hero.tsx, sitio/home]

imagenes:
  # El hero no tiene imagen propia: hereda el fondo global definido en MainLayoutWrapper + globals.css
  - id: fondo_hero_movil
    uso: "Fondo global del sitio en viewport < 768px (se ve detrás del hero)"
    url: "https://res.cloudinary.com/dfd1byvwn/image/upload/v1764741347/fondo_nordico_chnxwf.png"
    alt_actual: "Fondo Nórdico"
    alt_propuesto: "Paisaje nórdico oscuro con montañas nevadas, usado como fondo del sitio"
    alt_es_propuesta: true
    peso_bytes: 3011184
    fuente: [código/components/layout/MainLayoutWrapper.tsx]
  - id: fondo_hero_desktop
    uso: "Fondo global del sitio en viewport >= 768px (clase .gow-home-bg, background-image CSS)"
    url: "https://res.cloudinary.com/dfd1byvwn/image/upload/v1764081732/fondo-nordico_wfv6z4.png"
    alt_actual: null
    alt_propuesto: "Paisaje nórdico oscuro con montañas nevadas, usado como fondo del sitio en escritorio"
    alt_es_propuesta: true
    peso_bytes: 2353616
    fuente: [código/app/globals.css]

decoraciones_no_migrables:
  # Elementos puramente visuales del hero actual. Se registran para que el rediseño decida
  # si conserva alguno como "acento secundario" según §1 del brief.
  sello_runico_movil: "3 anillos concéntricos + 4 runas estáticas (ᚠ ᚱ ᚲ ᛏ)"
  particulas_runicas_desktop: ["ᚠ", "ᚱ", "ᚾ", "ᛟ", "ᚲ", "ᛏ", "ᚺ", "ᛉ"]
  orbes_orbitando: 15
  brasas_animadas: 16
---

# Hero

Texto tal cual está publicado hoy en <https://portfolio-ayrton-seven.vercel.app/>.
El hero tiene dos maquetados distintos (móvil y escritorio) pero **el texto es idéntico en ambos**.

## Bloques de texto literales

**Eyebrow rúnico (solo escritorio)**

```
ᚨᚱᛏᛟᚾ · ᚲᚨᛏᚱᛁ
```

**Ubicación**

```
ᛟ LO PRADO, CHILE ᛟ
```

**Título**

```
AYRTON
CATRI
```

**Rol / subtítulo**

```
INGENIERO INFORMÁTICA / FULLSTACK & AUTOMATIZACIÓN
```

**Resumen**

```
Analista programador e ingeniero en informática enfocado en desarrollo full-stack y automatización. Construyo soluciones robustas, mantenibles y listas para producción.
```

## Notas para el panel

- El nombre está partido en dos líneas por diseño, no por dato. Si el panel expone un solo campo
  `titulo`, el valor es `AYRTON CATRI` y el corte lo decide el componente.
- La ubicación viene envuelta en runas `ᛟ ... ᛟ` **dentro del string**. Conviene separar el dato
  (`Lo Prado, Chile`) del adorno para que el dueño no tenga que escribir runas a mano.
- El botón "Descargar CV" apunta a `/Ayrton_Catri_CV.pdf`, que **no existe**. Ver `_inventario.md`.
