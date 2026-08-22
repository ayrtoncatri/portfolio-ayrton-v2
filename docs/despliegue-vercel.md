# Despliegue manual en Vercel

Guía para subir el MVP a producción. **Ningún valor secreto aparece en este documento:** solo los
nombres de las variables y qué debe contener cada una. Los valores los pones tú.

## 1. Qué tienes que aprovisionar antes

| Servicio | Para qué | Plan gratuito sirve |
|---|---|---|
| PostgreSQL gestionado (Neon o Supabase) | Base de datos | sí |
| Cloudinary **o** Vercel Blob | Imágenes y CV subidos desde el panel | sí |
| Resend | Envío del formulario de contacto | sí, con dominio verificado |

**El driver `local` está prohibido en producción** y la aplicación falla al arrancar si lo detecta:
el filesystem de Vercel es efímero y perderías cada archivo subido en el siguiente despliegue.
Tienes que elegir Cloudinary o Vercel Blob.

## 2. Variables de entorno

Cárgalas en **Vercel → Project → Settings → Environment Variables**, entorno *Production*.

### Obligatorias siempre

| Variable | Qué contiene |
|---|---|
| `DATABASE_URL` | Cadena de conexión al **pooler**, con `pgbouncer=true&connection_limit=1&sslmode=require`. Sin `connection_limit=1` las funciones serverless agotan el pool. |
| `AUTH_SECRET` | Clave de firma de la sesión JWT. Genérala con `openssl rand -base64 32`. Cambiarla cierra todas las sesiones abiertas. |
| `AUTH_URL` | URL base de la app, para las redirecciones de Auth.js. Tu dominio final con `https://`. |
| `NEXT_PUBLIC_SITE_URL` | URL pública del sitio. Alimenta metadatos, canonical y `og:image`. **Es pública: no pongas nada sensible.** |
| `STORAGE_DRIVER` | `cloudinary` o `vercel-blob`. Nunca `local`. |
| `CONTACT_IP_SALT` | Sal para hashear la IP del remitente antes de guardarla. Cadena aleatoria larga. |
| `REVALIDATE_SECRET` | Secreto que protege `POST /api/revalidate`. Cadena aleatoria larga. |

### Condicionales según el driver de imágenes

Si `STORAGE_DRIVER=cloudinary`:

| Variable |
|---|
| `CLOUDINARY_CLOUD_NAME` |
| `CLOUDINARY_API_KEY` |
| `CLOUDINARY_API_SECRET` |

Si `STORAGE_DRIVER=vercel-blob`:

| Variable |
|---|
| `BLOB_READ_WRITE_TOKEN` |

### Formulario de contacto

| Variable | Obligatoria | Qué contiene |
|---|---|---|
| `RESEND_API_KEY` | sí, en producción | API key de Resend. Sin ella el mensaje se guarda en la base pero no se envía correo. |
| `CONTACT_FROM_EMAIL` | sí, si hay API key | Remitente. **Debe pertenecer a un dominio verificado en Resend**, o el envío se rechaza. |
| `CONTACT_TO_EMAIL` | no | Destinatario de los mensajes. Por defecto usa el correo de contacto del sitio. |

### Opcionales

| Variable | Qué contiene |
|---|---|
| `STORAGE_KEY_PREFIX` | Carpeta dentro del proveedor. Por defecto `portfolio`. |
| `CONTACT_RATE_LIMIT_MAX` | Cupo de envíos por IP del antispam. |
| `CONTACT_RATE_LIMIT_WINDOW_MINUTES` | Ventana del antispam, en minutos. |

### Solo para sembrar, nunca en runtime

Estas **no van en Vercel**. Las usas una sola vez desde tu máquina al poblar la base (paso 4):

| Variable | Qué contiene |
|---|---|
| `SEED_ADMIN_EMAIL` | Usuario administrador inicial. |
| `SEED_ADMIN_PASSWORD` | Contraseña inicial. **Cámbiala tras el primer login.** |
| `SEED_ADMIN_NAME` | Nombre visible. Por defecto "Ayrton Catri". |

### No usar en producción

`STORAGE_LOCAL_DIR` y `STORAGE_PUBLIC_BASE_URL` son solo del driver `local`, es decir desarrollo.

## 3. Configuración del proyecto en Vercel

| Ajuste | Valor |
|---|---|
| Framework Preset | Next.js |
| Build Command | *(por defecto)* — `package.json` ya corre `prisma generate && next build` |
| Install Command | *(por defecto)* |
| Node.js Version | **20.x** o 22.x |
| Root Directory | raíz del repositorio |

Dos cosas ya quedaron resueltas en el repositorio para que el build no falle:

1. **`prisma generate` corre antes de `next build`.** El cliente de Prisma se genera en
   `src/generated/`, que está ignorado por git; sin este paso el build de Vercel no encontraría el
   cliente y reventaría.
2. **`prepare` es `husky || true`.** Husky no tiene sentido en un servidor de build y sin
   repositorio git haría fallar el paso de instalación.

## 4. Migrar y sembrar la base

**Hazlo desde tu máquina, no desde Vercel.** Los comandos de migración de Prisma no funcionan bien
a través de un pooler en modo transaction: necesitan la conexión **directa**.

Con un `.env` local apuntando temporalmente a la URL **directa** de producción:

```bash
pnpm db:migrate:deploy
```

Luego, para poblar el contenido inicial:

```bash
pnpm db:seed
```

El seed es idempotente: si lo corres dos veces no duplica nada. Al terminar imprime en el log los
tres campos marcados como provisionales y los huecos de contenido pendientes.

Si prefieres no sembrar y cargar todo a mano desde el panel, crea solo el administrador:

```bash
pnpm admin:create
```

Cuando termines, **devuelve tu `.env` local a la base de Docker** para no seguir trabajando contra
producción por accidente.

## 5. Después del primer despliegue

- [ ] Entra a `/admin/login` y **cambia la contraseña del administrador**.
- [ ] Reemplaza el fondo del hero: hoy apunta a una imagen de Cloudinary de **2,2 MB**, que por sí
      sola hunde la métrica de Lighthouse.
- [ ] Sube portadas para los tres proyectos que quedaron publicados sin imagen.
- [ ] Corrige los tres campos provisionales de experiencia (fechas de término de Evoluciona SPA e
      Intellicore, y modalidad de Intellicore).
- [ ] Verifica que el formulario de contacto envía de verdad, con el dominio verificado en Resend.
- [ ] Comprueba que subir una imagen desde el panel funciona contra el proveedor elegido: es el
      camino que **no** se pudo probar en local por falta de credenciales.

## 6. Límites conocidos de este MVP

Honestidad sobre qué no está verificado:

- **Cloudinary y Vercel Blob no se probaron contra una cuenta real.** Ambos drivers están escritos y
  tipados, pero en desarrollo solo se ejercitó el driver `local`. La primera subida real en
  producción es también la primera prueba de ese código.
- **El envío real de Resend no se probó**, solo la rama de fallo: sin API key el mensaje se guarda
  con `wasEmailSent=false` y el motivo registrado.
- El sitio público y el panel se completaron en la Fase 3; la pasada formal de QA contra el
  Definition of Done (Lighthouse ≥ 90, cobertura E2E completa) queda pendiente y se documentará en
  `docs/qa-report.md`.

## 7. Si el build falla

| Síntoma | Causa probable |
|---|---|
| `@prisma/client did not initialize yet` | El build no corrió `prisma generate`. Verifica el Build Command. |
| `Can't reach database server` | `DATABASE_URL` mal formada, o falta `sslmode=require`. |
| Timeouts o `too many connections` | Falta `connection_limit=1&pgbouncer=true`, o apuntaste a la conexión directa en vez del pooler. |
| Falla al arrancar por el storage | `STORAGE_DRIVER=local` en producción, o faltan las credenciales del proveedor elegido. |
| `MissingSecret` de Auth.js | Falta `AUTH_SECRET`. |
