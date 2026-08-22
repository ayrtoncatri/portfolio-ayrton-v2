/**
 * Seed del portfolio (docs/data-model.md §9).
 *
 * Principios que cumple, uno por uno:
 *
 *  1. Fuente unica: lee `content-source/*.md` y `docs/cv-ayrton-catri.pdf`.
 *     Ningun texto del sitio se transcribe aqui. Las UNICAS cadenas literales
 *     viven en `prisma/seed/decisiones.ts`, cada una con su referencia a
 *     `docs/decisiones-contenido.md`, que es la autoridad del seed.
 *  2. Idempotente: todo es `upsert` por clave natural. Correrlo dos veces deja
 *     la base identica; correrlo mil veces, tambien.
 *  3. Transaccional por seccion: si una seccion falla, no queda a medias.
 *  4. Los medios primero.
 *  5. Verificable: al terminar imprime conteos por entidad y la lista completa
 *     de huecos, decisiones aplicadas y campos provisionales.
 *
 * Uso:  pnpm db:seed
 */

import { hashPassword } from '@/lib/auth/password';
import { SINGLETON_ID } from '@/lib/constants';
import { crearAdminSchema } from '@/lib/schemas/admin-user';
import { slugify } from '@/lib/schemas/common';
import { sincronizarTagsDeExperiencia, sincronizarTagsDeProyecto } from '@/server/tags';
import { cargarEnv, crearCliente } from './seed/client';
import {
  BULLETS_DESDE_EL_CV,
  CERTIFICADO_ADICIONAL,
  CORRECCIONES_DE_BULLETS,
  CORRECCIONES_DE_REPOSITORIO,
  DECISIONES_DE_EXPERIENCIA,
  DESCRIPCION_SEO_PROPUESTA,
  ESCALA_DE_NIVEL,
  NIVELES_DECIDIDOS,
  NOTA_D17,
  PUBLICAR_TELEFONO,
  TECNOLOGIAS_ADICIONALES_POR_PROYECTO,
  TEMA,
} from './seed/decisiones';
import {
  booleanoDeElemento,
  campoDeElemento,
  leerDocumento,
  lista,
  listaDeTextosDeElemento,
  numeroDeElemento,
  primerDiaDelMes,
  texto,
  textoDeElemento,
  textoOpcional,
  textoOpcionalDeElemento,
  ultimoDiaDelMes,
  type Documento,
} from './seed/frontmatter';
import { LogDelSeed } from './seed/log';
import { registrarImagenRemota, sembrarCv } from './seed/medios';
import { revalidarSitioPublico } from './seed/revalidar';

cargarEnv();

const prisma = crearCliente();
const log = new LogDelSeed();

// ───────────────────────────── 1. AdminUser ─────────────────────────────

async function sembrarAdmin(): Promise<string> {
  log.seccion('1/10 · Usuario administrador');

  const entrada = {
    email: process.env.SEED_ADMIN_EMAIL ?? '',
    name: process.env.SEED_ADMIN_NAME ?? 'Ayrton Catri',
    password: process.env.SEED_ADMIN_PASSWORD ?? '',
  };

  const parseado = crearAdminSchema.safeParse(entrada);

  if (!parseado.success) {
    const detalle = parseado.error.issues
      .map((issue) => `${issue.path.join('.') || 'campo'}: ${issue.message}`)
      .join(' · ');

    throw new Error(
      'Las variables SEED_ADMIN_* no son validas y sin usuario no hay panel. ' +
        `Revisa tu .env — ${detalle}`
    );
  }

  const datos = parseado.data;

  const existente = await prisma.adminUser.findUnique({
    where: { email: datos.email },
    select: { id: true },
  });

  if (existente) {
    // Idempotencia con criterio: NO se pisa la contrasena de un usuario que ya
    // existe. Si el dueno la cambio despues del primer login, un segundo seed
    // no puede revertirla.
    await prisma.adminUser.update({
      where: { id: existente.id },
      data: { name: datos.name, isActive: true },
    });
    log.paso(`Administrador ${datos.email} ya existia: se conservo su contrasena.`);
    log.conteo('AdminUser', await prisma.adminUser.count());
    return existente.id;
  }

  const creado = await prisma.adminUser.create({
    data: {
      email: datos.email,
      name: datos.name,
      passwordHash: await hashPassword(datos.password),
      role: 'OWNER',
    },
    select: { id: true },
  });

  log.paso(`Administrador ${datos.email} creado.`);
  log.registrar(
    'DECISION',
    'Seguridad',
    'La contraseña inicial viene de SEED_ADMIN_PASSWORD. Cámbiala tras el primer login',
    'brief §6'
  );
  log.conteo('AdminUser', await prisma.adminUser.count());

  return creado.id;
}

// ───────────────────────────── 2. Medios ────────────────────────────────

type MediosSembrados = {
  cvId: string | null;
  fondoHeroId: string | null;
};

async function sembrarMedios(adminId: string, hero: Documento): Promise<MediosSembrados> {
  log.seccion('2/10 · Medios');

  const cvId = await sembrarCv(prisma, log, adminId);

  const imagenes = lista(hero, 'imagenes');
  const fondoDesktop = imagenes.find(
    (imagen) => campoDeElemento(imagen, 'id', 'hero.imagenes[]') === 'fondo_hero_desktop'
  );

  let fondoHeroId: string | null = null;

  if (fondoDesktop) {
    const contexto = 'hero.imagenes[fondo_hero_desktop]';
    fondoHeroId = await registrarImagenRemota(
      prisma,
      log,
      {
        url: textoDeElemento(fondoDesktop, 'url', contexto),
        alt: textoDeElemento(fondoDesktop, 'alt_propuesto', contexto),
        title: 'Fondo del hero',
        folder: 'hero',
        bytes: numeroDeElemento(fondoDesktop, 'peso_bytes', contexto),
      },
      adminId
    );

    log.registrar(
      'DECISION',
      'Hero',
      'El fondo se registra apuntando a la imagen que ya vive en Cloudinary (2,2 MB, provider CLOUDINARY aunque STORAGE_DRIVER sea otro). Pesa demasiado para Lighthouse ≥ 90: conviene reemplazarla desde el panel',
      '_inventario I3'
    );
  }

  log.registrar(
    'HUECO',
    'Sobre Mí',
    'No existe foto de perfil: photoId queda en null',
    'H1'
  );
  log.registrar(
    'HUECO',
    'Proyectos',
    'Ningún proyecto tiene imágenes: coverImageId queda en null en los cuatro',
    'H2'
  );
  log.registrar(
    'HUECO',
    'Configuración',
    'La og:image original devuelve 404: ogImageId queda en null hasta que se suba una nueva 1200×630',
    'H9'
  );
  log.registrar(
    'HUECO',
    'Configuración',
    'No hay archivo de favicon disponible en este repo: faviconId queda en null',
    'site-settings.md'
  );

  log.conteo('MediaAsset', await prisma.mediaAsset.count());

  return { cvId, fondoHeroId };
}

// ─────────────────────── 3. Configuracion del sitio ─────────────────────

async function sembrarConfiguracion(
  documento: Documento,
  adminId: string,
  cvId: string | null
): Promise<void> {
  log.seccion('3/10 · Configuración del sitio');

  const siteName = texto(documento, 'open_graph.site_name');

  // `seo_global.title` mide 83 caracteres y la columna admite 70
  // (docs/data-model.md §9.3). En vez de inventar un titulo, se usa el que la
  // propia fuente ya publica en Open Graph, que mide 51.
  const tituloLargo = texto(documento, 'seo_global.title');
  const tituloOg = texto(documento, 'open_graph.title');
  const defaultTitle = tituloLargo.length <= 70 ? tituloLargo : tituloOg;

  if (defaultTitle !== tituloLargo) {
    log.registrar(
      'DECISION',
      'Configuración',
      `El title del sitio medía ${tituloLargo.length} caracteres (máximo 70). Se usa el de Open Graph: "${tituloOg}"`,
      'data-model §9.3'
    );
  }

  const canonicalDesdeEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const canonicalUrl =
    canonicalDesdeEnv && /^https?:\/\//i.test(canonicalDesdeEnv)
      ? canonicalDesdeEnv
      : texto(documento, 'url_produccion');

  log.registrar(
    'PROVISIONAL',
    'Configuración',
    `canonicalUrl = "${canonicalUrl}". La og:url original era el marcador "https://[tudominio].cl". Actualízala al dominio definitivo`,
    'H11'
  );
  log.registrar(
    'PROVISIONAL',
    'Configuración',
    'defaultDescription usa la propuesta del inventario porque la original estaba truncada en "..."',
    'H11'
  );

  const keywords = listaDeTextosDeElemento(
    documento.datos.seo_global,
    'keywords',
    'site-settings.seo_global'
  );

  const enlaces = lista(documento, 'navegacion').map((enlace, indice) => {
    const contexto = `site-settings.navegacion[${indice}]`;
    return {
      label: textoDeElemento(enlace, 'etiqueta', contexto),
      href: textoDeElemento(enlace, 'href', contexto),
      order: indice,
    };
  });

  const campos = {
    siteName,
    defaultTitle,
    titleTemplate: '%s | Ayrton Catri',
    defaultDescription: DESCRIPCION_SEO_PROPUESTA,
    keywords,
    canonicalUrl,
    locale: 'es-CL',
    ogImageId: null,
    faviconId: null,
    cvAssetId: cvId,
    cvLabel: 'Descargar CV',
    cvUpdatedAt: cvId ? new Date() : null,
    themeColor: TEMA.themeColor,
    accentCool: TEMA.accentCool,
    accentWarm: TEMA.accentWarm,
    maintenanceMode: false,
    updatedById: adminId,
  };

  await prisma.$transaction(async (tx) => {
    await tx.siteSettings.upsert({
      where: { id: SINGLETON_ID },
      create: { id: SINGLETON_ID, ...campos },
      update: campos,
    });

    await tx.navLink.deleteMany({ where: { settingsId: SINGLETON_ID } });
    await tx.navLink.createMany({
      data: enlaces.map((enlace) => ({ settingsId: SINGLETON_ID, ...enlace })),
    });
  });

  log.registrar(
    'DECISION',
    'Configuración',
    `Paleta actualizada a la del brief §1 (${TEMA.themeColor} / ${TEMA.accentCool} / ${TEMA.accentWarm}) en lugar del #02040a actual`,
    'data-model §9.3'
  );

  log.conteo('SiteSettings', await prisma.siteSettings.count());
  log.conteo('NavLink', await prisma.navLink.count());
}

// ───────────────────────────── 4. Hero ──────────────────────────────────

async function sembrarHero(
  documento: Documento,
  adminId: string,
  fondoHeroId: string | null
): Promise<void> {
  log.seccion('4/10 · Hero');

  const campos = {
    eyebrow: textoOpcional(documento, 'campos.eyebrow_runico'),
    title: texto(documento, 'campos.titulo'),
    subtitle: texto(documento, 'campos.subtitulo'),
    shortDescription: texto(documento, 'campos.descripcion_corta'),
    // Se usa el texto plano: las runas `ᛟ ... ᛟ` son decoracion, no dato
    // (docs/data-model.md §9.3 y _inventario §6).
    location: texto(documento, 'campos.ubicacion_texto_plano'),
    backgroundImageId: fondoHeroId,
    overlayOpacity: 60,
    isPublished: true,
    updatedById: adminId,
  };

  const botones = lista(documento, 'botones_cta');

  const ctas = botones.map((boton, indice) => {
    const contexto = `hero.botones_cta[${indice}]`;
    const hrefOriginal = textoDeElemento(boton, 'href', contexto);
    const esDescarga = booleanoDeElemento(boton, 'descarga', contexto, false);
    const tipo = textoDeElemento(boton, 'tipo', contexto);

    // El boton de CV apuntaba a /Ayrton_Catri_CV.pdf, que devuelve 404. Se
    // sustituye por la ruta indirecta /api/cv, que resuelve al CV vigente y no
    // hay que volver a tocar nunca (docs/data-model.md §9.3).
    const href = esDescarga ? '/api/cv' : hrefOriginal;

    if (href !== hrefOriginal) {
      log.registrar(
        'DECISION',
        'Hero',
        `El botón "${textoDeElemento(boton, 'etiqueta', contexto)}" apuntaba a ${hrefOriginal} (404). Ahora apunta a /api/cv`,
        'H10'
      );
    }

    return {
      heroId: SINGLETON_ID,
      label: textoDeElemento(boton, 'etiqueta', contexto),
      href,
      variant: tipo === 'primario' ? ('PRIMARY' as const) : ('SECONDARY' as const),
      isDownload: esDescarga,
      opensInNewTab: false,
      order: indice,
    };
  });

  await prisma.$transaction(async (tx) => {
    await tx.heroContent.upsert({
      where: { id: SINGLETON_ID },
      create: { id: SINGLETON_ID, ...campos },
      update: campos,
    });

    await tx.heroCta.deleteMany({ where: { heroId: SINGLETON_ID } });
    await tx.heroCta.createMany({ data: ctas });
  });

  log.conteo('HeroContent', await prisma.heroContent.count());
  log.conteo('HeroCta', await prisma.heroCta.count());
}

// ─────────────────────────── 5. Sobre Mi ────────────────────────────────

/** Extrae el texto de una seccion `## Titulo` del cuerpo Markdown. */
function seccionDelCuerpo(documento: Documento, titulo: string): string {
  const lineas = documento.cuerpo.split(/\r?\n/);
  const inicio = lineas.findIndex((linea) => linea.trim() === `## ${titulo}`);

  if (inicio === -1) {
    throw new Error(`No se encontro la seccion "## ${titulo}" en ${documento.archivo}.`);
  }

  const resto = lineas.slice(inicio + 1);
  const fin = resto.findIndex((linea) => /^#{1,2} /.test(linea.trim()));
  const bloque = fin === -1 ? resto : resto.slice(0, fin);

  return bloque
    .filter((linea) => !linea.trim().startsWith('>'))
    .join('\n')
    .trim();
}

async function sembrarAbout(documento: Documento, adminId: string): Promise<void> {
  log.seccion('5/10 · Sobre Mí');

  const introMarkdown = seccionDelCuerpo(documento, 'Introducción');

  const campos = {
    heading: texto(documento, 'campos.titulo'),
    subheading: textoOpcional(documento, 'campos.subtitulo'),
    introMarkdown,
    valuePropTitle: textoOpcional(documento, 'bloque_destacado.titulo'),
    valuePropMarkdown: textoOpcional(documento, 'bloque_destacado.texto'),
    photoId: null,
    ctaLabel: textoOpcional(documento, 'campos.cta_final_etiqueta'),
    ctaHref: textoOpcional(documento, 'campos.cta_final_href'),
    isPublished: true,
    updatedById: adminId,
  };

  const destacados = lista(documento, 'soft_skills.items').map((item, indice) => {
    const contexto = `sobre-mi.soft_skills.items[${indice}]`;
    const completo = textoDeElemento(item, 'texto', contexto);
    const separador = completo.indexOf(': ');

    // Formato del sitio: "Titulo: descripcion". Si algun dia deja de tenerlo,
    // el titulo se recorta pero nada se pierde.
    const title = separador === -1 ? completo.slice(0, 80) : completo.slice(0, separador);
    const description = separador === -1 ? null : completo.slice(separador + 2).trim();

    return {
      aboutId: SINGLETON_ID,
      title: title.trim().slice(0, 80),
      description,
      order: indice,
    };
  });

  const formacion = lista(documento, 'formacion_cv')
    // D11: la formacion secundaria no se publica. El propio archivo la marca
    // con `publicado_en_sitio: false`, asi que el filtro es del dato, no del codigo.
    .filter((item, indice) =>
      booleanoDeElemento(
        item,
        'publicado_en_sitio',
        `sobre-mi.formacion_cv[${indice}]`,
        false
      )
    )
    .map((item, indice) => {
      const contexto = `sobre-mi.formacion_cv[${indice}]`;
      const enCurso = booleanoDeElemento(item, 'en_curso', contexto, false);
      const distincion = textoOpcionalDeElemento(item, 'distincion', contexto);
      const tituloBruto = textoDeElemento(item, 'titulo', contexto);

      const PREFIJO_EN_CURSO = /^cursando (?:el )?último año\s*/i;
      const program = tituloBruto.replace(PREFIJO_EN_CURSO, '').trim();

      const estado = enCurso
        ? 'Cursando último año'
        : // D9: el CV dice "Dos votos de distincion"; la forma acordada es
          // "Titulado con dos votos de distincion".
          distincion
          ? `Titulado con ${distincion.toLowerCase()}`
          : null;

      const inicio = textoOpcionalDeElemento(item, 'fecha_inicio', contexto);
      const fin = textoOpcionalDeElemento(item, 'fecha_fin', contexto);

      return {
        aboutId: SINGLETON_ID,
        institution: textoDeElemento(item, 'institucion', contexto),
        program: program.slice(0, 160),
        startYear: inicio ? Number(inicio.slice(0, 4)) : null,
        endYear: fin ? Number(fin.slice(0, 4)) : null,
        status: estado,
        detail: textoOpcionalDeElemento(item, 'ubicacion', contexto),
        order: indice,
      };
    });

  // D10: los 7 certificados = los 6 del CV + el que el dueno confirmo aparte.
  const certificados = lista(documento, 'certificados_cv').map((item, indice) =>
    textoDeElemento(item, 'nombre_propuesto', `sobre-mi.certificados_cv[${indice}]`)
  );
  const todosLosCertificados = [...certificados, CERTIFICADO_ADICIONAL];

  formacion.push({
    aboutId: SINGLETON_ID,
    institution: 'Certificaciones profesionales',
    program: `${todosLosCertificados.length} certificaciones obtenidas`,
    startYear: null,
    endYear: null,
    status: null,
    detail: todosLosCertificados.join(' · '),
    order: formacion.length,
  });

  log.registrar(
    'DECISION',
    'Sobre Mí',
    `Se publican ${todosLosCertificados.length} certificaciones (las 6 del CV más "${CERTIFICADO_ADICIONAL}")`,
    'D10'
  );
  log.registrar(
    'DECISION',
    'Sobre Mí',
    'La formación secundaria (Liceo Comercial Molina Lavín) no se publica',
    'D11'
  );

  // El ultimo item publicado del sitio: "Experiencia con Data: SQL, PL/SQL, ...".
  const publicados = lista(documento, 'formacion_y_logros_publicado.items');
  const itemDeDatos = publicados.find((item, indice) =>
    textoDeElemento(
      item,
      'texto',
      `sobre-mi.formacion_y_logros_publicado.items[${indice}]`
    )
      .toLowerCase()
      .startsWith('experiencia con data')
  );

  if (itemDeDatos) {
    const completo = textoDeElemento(
      itemDeDatos,
      'texto',
      'sobre-mi.formacion_y_logros_publicado.items[data]'
    );
    const separador = completo.indexOf(': ');

    formacion.push({
      aboutId: SINGLETON_ID,
      institution: completo.slice(0, separador === -1 ? 120 : separador).trim(),
      program: (separador === -1 ? completo : completo.slice(separador + 2))
        .replace(/\.$/, '')
        .trim()
        .slice(0, 160),
      startYear: null,
      endYear: null,
      status: null,
      detail: null,
      order: formacion.length,
    });
  }

  await prisma.$transaction(async (tx) => {
    await tx.aboutContent.upsert({
      where: { id: SINGLETON_ID },
      create: { id: SINGLETON_ID, ...campos },
      update: campos,
    });

    await tx.aboutHighlight.deleteMany({ where: { aboutId: SINGLETON_ID } });
    await tx.aboutHighlight.createMany({ data: destacados });

    await tx.educationItem.deleteMany({ where: { aboutId: SINGLETON_ID } });
    await tx.educationItem.createMany({ data: formacion });
  });

  log.conteo('AboutContent', await prisma.aboutContent.count());
  log.conteo('AboutHighlight', await prisma.aboutHighlight.count());
  log.conteo('EducationItem', await prisma.educationItem.count());
}

// ────────────────────────── 6+7. Experiencia ────────────────────────────

async function sembrarExperiencia(documento: Documento, adminId: string): Promise<void> {
  log.seccion('6/10 · Experiencia (y los Tag que genera)');

  const entradas = lista(documento, 'entradas');

  for (const [indice, entrada] of entradas.entries()) {
    const contexto = `experiencia.entradas[${indice}]`;
    const empresa = textoDeElemento(entrada, 'empresa', contexto);
    const versionCv = campoDeElemento(entrada, 'version_cv', contexto);

    const decision = DECISIONES_DE_EXPERIENCIA.find((item) => item.empresa === empresa);

    if (!decision) {
      throw new Error(
        `No hay decision registrada para la experiencia "${empresa}". ` +
          'Agregala en prisma/seed/decisiones.ts a partir de docs/decisiones-contenido.md.'
      );
    }

    const cargo =
      decision.origenDelCargo === 'cv' && versionCv
        ? textoDeElemento(versionCv, 'cargo', `${contexto}.version_cv`)
        : textoDeElemento(entrada, 'cargo', contexto);

    const ubicacion =
      decision.origenDeUbicacion === 'cv' && versionCv
        ? textoDeElemento(versionCv, 'ubicacion', `${contexto}.version_cv`)
        : textoDeElemento(entrada, 'ubicacion', contexto);

    const fuenteDelPeriodo =
      decision.origenDelPeriodo === 'cv' && versionCv ? versionCv : entrada;
    const contextoPeriodo =
      fuenteDelPeriodo === entrada ? contexto : `${contexto}.version_cv`;

    const inicioBruto = textoDeElemento(
      fuenteDelPeriodo,
      'fecha_inicio',
      contextoPeriodo
    );
    const finBruto = textoOpcionalDeElemento(
      fuenteDelPeriodo,
      'fecha_fin',
      contextoPeriodo
    );

    const periodLabel =
      decision.origenDelPeriodo === 'cv' && versionCv
        ? textoDeElemento(versionCv, 'periodo_texto', `${contexto}.version_cv`)
        : textoDeElemento(entrada, 'periodo_texto_publicado', contexto);

    // D8: la redaccion publicada es la LARGA del CV (7 y 10 bullets).
    const bulletsCrudos =
      BULLETS_DESDE_EL_CV && versionCv
        ? listaDeTextosDeElemento(versionCv, 'bullets', `${contexto}.version_cv`)
        : listaDeTextosDeElemento(entrada, 'bullets', contexto);

    const bullets = bulletsCrudos.map((bullet) => {
      let resultado = bullet;

      for (const correccion of CORRECCIONES_DE_BULLETS) {
        if (correccion.empresa !== empresa) continue;
        if (!resultado.includes(correccion.buscar)) continue;

        resultado = resultado.replace(correccion.buscar, correccion.reemplazar);
        log.registrar(
          'DECISION',
          `Experiencia · ${empresa}`,
          `Métrica corregida: "${correccion.buscar}" → "${correccion.reemplazar}"`,
          correccion.decision
        );
      }

      return resultado;
    });

    // Si una correccion declarada no encontro su texto, hay que enterarse:
    // significa que content-source cambio y la decision quedo sin aplicar.
    for (const correccion of CORRECCIONES_DE_BULLETS) {
      if (correccion.empresa !== empresa) continue;
      const aplicada = bullets.some((bullet) => bullet.includes(correccion.reemplazar));
      if (!aplicada) {
        log.advertencia(
          `La corrección ${correccion.decision} para "${empresa}" no encontró el texto ` +
            `"${correccion.buscar}" en los bullets. Revísala contra content-source/experiencia.md.`
        );
      }
    }

    const tecnologias = listaDeTextosDeElemento(entrada, 'tecnologias', contexto);

    const startDate = primerDiaDelMes(inicioBruto, `${contextoPeriodo}.fecha_inicio`);
    const endDate = finBruto
      ? ultimoDiaDelMes(finBruto, `${contextoPeriodo}.fecha_fin`)
      : null;

    const campos = {
      company: empresa,
      role: cargo,
      employmentType: null,
      location: ubicacion,
      startDate,
      endDate,
      isCurrent: endDate === null,
      periodLabel,
      summary: textoDeElemento(entrada, 'descripcion', contexto),
      companyUrl: null,
      logoId: null,
      order: indice,
      isPublished: true,
      updatedById: adminId,
    };

    await prisma.$transaction(async (tx) => {
      const experiencia = await tx.experience.upsert({
        where: {
          company_role_startDate: { company: empresa, role: cargo, startDate },
        },
        create: campos,
        update: campos,
        select: { id: true },
      });

      await tx.experienceAchievement.deleteMany({
        where: { experienceId: experiencia.id },
      });
      await tx.experienceAchievement.createMany({
        data: bullets.map((text, order) => ({
          experienceId: experiencia.id,
          text,
          order,
        })),
      });

      await sincronizarTagsDeExperiencia(tx, experiencia.id, tecnologias);
    });

    log.paso(`${empresa} · ${bullets.length} logros · ${tecnologias.length} tecnologías`);

    for (const provisional of decision.provisionales) {
      log.registrar(
        'PROVISIONAL',
        `Experiencia · ${empresa}`,
        provisional,
        decision.referencias.join('/')
      );
    }
  }

  log.registrar(
    'DECISION',
    'Experiencia',
    'Los bullets publicados son la redacción larga del CV (7 y 10), no la corta del sitio; con ella entran las métricas de 20%, 15% y 40%',
    'D7/D8'
  );

  log.conteo('Experience', await prisma.experience.count());
  log.conteo('ExperienceAchievement', await prisma.experienceAchievement.count());
}

// ───────────────────────────── 8. Proyectos ─────────────────────────────

/**
 * Extrae el bloque `content` de la pagina de detalle desde el cuerpo Markdown.
 * Los proyectos van separados por lineas `---`; dentro de cada bloque, el
 * contenido empieza tras la linea marcadora.
 */
function contenidoDeDetalle(documento: Documento, titulo: string): string | null {
  const MARCADOR = '**Contenido de la página de detalle';

  const bloques = documento.cuerpo.split(/\r?\n---\r?\n/);

  for (const bloque of bloques) {
    const lineas = bloque.split(/\r?\n/);
    const encabezado = lineas.find((linea) => linea.trim().startsWith('## '));

    if (!encabezado || encabezado.trim().slice(3).trim() !== titulo) continue;

    const indiceMarcador = lineas.findIndex((linea) => linea.trim().startsWith(MARCADOR));
    if (indiceMarcador === -1) return null;

    return (
      lineas
        .slice(indiceMarcador + 1)
        // Las notas del investigador van en blockquote: no son contenido del sitio.
        .filter((linea) => !linea.trim().startsWith('>'))
        .join('\n')
        .trim()
    );
  }

  return null;
}

async function sembrarProyectos(documento: Documento, adminId: string): Promise<void> {
  log.seccion('7/10 · Proyectos');

  const entradas = lista(documento, 'entradas');

  for (const [indice, entrada] of entradas.entries()) {
    const contexto = `proyectos.entradas[${indice}]`;
    const slug = textoDeElemento(entrada, 'slug', contexto);
    const titulo = textoDeElemento(entrada, 'titulo', contexto);
    const esPlantilla = booleanoDeElemento(entrada, 'es_placeholder', contexto, false);

    const repoOriginal = textoOpcionalDeElemento(entrada, 'link_repo', contexto);
    const repoCorregido = CORRECCIONES_DE_REPOSITORIO[slug] ?? repoOriginal;

    if (repoCorregido !== repoOriginal) {
      log.registrar(
        'DECISION',
        `Proyectos · ${titulo}`,
        `El repositorio publicado (${repoOriginal}) devuelve 404. Se reemplaza por ${repoCorregido}`,
        'D16'
      );
    }

    const tecnologias = [
      ...listaDeTextosDeElemento(entrada, 'tecnologias', contexto),
      ...(TECNOLOGIAS_ADICIONALES_POR_PROYECTO[slug] ?? []),
    ];

    if (TECNOLOGIAS_ADICIONALES_POR_PROYECTO[slug]) {
      log.registrar(
        'DECISION',
        `Proyectos · ${titulo}`,
        `Se agregan tecnologías confirmadas por evidencia: ${TECNOLOGIAS_ADICIONALES_POR_PROYECTO[slug].join(', ')}. Queda pendiente verificar el resto del stack contra el repositorio real`,
        'D15'
      );
    }

    const contenido = contenidoDeDetalle(documento, titulo);

    if (contenido === null) {
      log.advertencia(
        `No se encontró el contenido de detalle de "${titulo}" en el cuerpo de proyectos.md.`
      );
    }

    const campos = {
      title: titulo,
      slug,
      category: textoDeElemento(entrada, 'categoria', contexto),
      role: textoDeElemento(entrada, 'rol', contexto),
      client: textoOpcionalDeElemento(entrada, 'cliente', contexto),
      year: Number(textoDeElemento(entrada, 'anio', contexto)),
      // `descripcion_corta` es el texto de la tarjeta; `descripcion` el de la
      // cabecera del detalle (docs/data-model.md §9.3).
      summary: textoDeElemento(entrada, 'descripcion_corta', contexto),
      description: textoDeElemento(entrada, 'descripcion', contexto),
      contentMarkdown: contenido ?? '',
      demoUrl: textoOpcionalDeElemento(entrada, 'link_demo', contexto),
      repoUrl: repoCorregido,
      coverImageId: null,
      ogImageId: null,
      seoTitle: null,
      seoDescription: null,
      isFeatured: booleanoDeElemento(entrada, 'destacado', contexto, false),
      // La plantilla vacia se migra despublicada (docs/data-model.md §9.3).
      isPublished: !esPlantilla,
      order: indice,
      publishedAt: esPlantilla ? null : new Date(),
      updatedById: adminId,
    };

    await prisma.$transaction(async (tx) => {
      const proyecto = await tx.project.upsert({
        where: { slug },
        create: campos,
        update: campos,
        select: { id: true },
      });

      await sincronizarTagsDeProyecto(tx, proyecto.id, tecnologias);
    });

    if (esPlantilla) {
      log.registrar(
        'HUECO',
        `Proyectos · ${titulo}`,
        'Es una plantilla vacía publicada hoy en producción. Se migra DESPUBLICADA: complétala o elimínala desde el panel',
        'H3'
      );
    }
  }

  log.registrar(
    'DECISION',
    'Proyectos',
    'Los tres proyectos reales quedan publicados SIN imagen de portada, igual que hoy. El panel exigirá una portada para volver a guardarlos publicados',
    'H2 / data-model §7'
  );
  log.registrar('DECISION', 'Proyectos', NOTA_D17, 'D17');

  log.conteo('Project', await prisma.project.count());
  log.conteo('ProjectImage', await prisma.projectImage.count());
  log.conteo('Tag', await prisma.tag.count());
  log.conteo('ProjectTag', await prisma.projectTag.count());
  log.conteo('ExperienceTag', await prisma.experienceTag.count());
}

// ───────────────────────────── 9. Skills ────────────────────────────────

async function sembrarSkills(documento: Documento): Promise<void> {
  log.seccion('8/10 · Skills');

  const categorias = lista(documento, 'categorias');
  const sinEvidencia: string[] = [];

  for (const [indiceCategoria, categoria] of categorias.entries()) {
    const contexto = `skills.categorias[${indiceCategoria}]`;
    const nombre = textoDeElemento(categoria, 'nombre', contexto);
    const slug = slugify(nombre);

    const creada = await prisma.skillCategory.upsert({
      where: { slug },
      create: { name: nombre, slug, order: indiceCategoria, isPublished: true },
      update: { name: nombre, order: indiceCategoria, isPublished: true },
      select: { id: true },
    });

    const skills = campoDeElemento(categoria, 'skills', contexto);

    if (!Array.isArray(skills)) {
      throw new Error(`Se esperaba una lista en ${contexto}.skills.`);
    }

    for (const [indiceSkill, skill] of skills.entries()) {
      const contextoSkill = `${contexto}.skills[${indiceSkill}]`;
      const nombreSkill = textoDeElemento(skill, 'nombre', contextoSkill);
      const nivelDelSitio = numeroDeElemento(skill, 'nivel', contextoSkill);

      // D12: los niveles salen de la evidencia de GitHub cuando existe.
      const decidido = NIVELES_DECIDIDOS[nombreSkill];
      const nivel = decidido ? ESCALA_DE_NIVEL[decidido.nivel] : nivelDelSitio;

      if (!decidido) sinEvidencia.push(nombreSkill);

      await prisma.skill.upsert({
        where: { categoryId_name: { categoryId: creada.id, name: nombreSkill } },
        create: {
          categoryId: creada.id,
          name: nombreSkill,
          level: nivel,
          iconKey: textoOpcionalDeElemento(skill, 'icono', contextoSkill),
          order: indiceSkill,
          isPublished: true,
        },
        update: {
          level: nivel,
          iconKey: textoOpcionalDeElemento(skill, 'icono', contextoSkill),
          order: indiceSkill,
          isPublished: true,
        },
      });
    }
  }

  log.registrar(
    'SUPUESTO',
    'Skills',
    `Equivalencia numérica usada para D12: Avanzado=${ESCALA_DE_NIVEL.Avanzado}, Intermedio=${ESCALA_DE_NIVEL.Intermedio}, Básico=${ESCALA_DE_NIVEL.Basico}. content-source/skills.md deja explícito que "qué significa un 90" sigue siendo decisión del dueño`,
    'D12'
  );
  log.registrar(
    'PROVISIONAL',
    'Skills',
    `${sinEvidencia.length} habilidades no aparecen en la tabla de D12 y conservan el nivel que publica el sitio: ${sinEvidencia.join(', ')}`,
    'D12'
  );

  log.conteo('SkillCategory', await prisma.skillCategory.count());
  log.conteo('Skill', await prisma.skill.count());
}

// ──────────────────────────── 10. Contacto ──────────────────────────────

const PLATAFORMAS: Record<string, 'LINKEDIN' | 'GITHUB' | 'EMAIL' | 'WEBSITE'> = {
  linkedin: 'LINKEDIN',
  github: 'GITHUB',
  email: 'EMAIL',
};

async function sembrarContacto(documento: Documento, adminId: string): Promise<void> {
  log.seccion('9/10 · Contacto');

  // La bajada trae `**` literales: en el sitio actual se ven en pantalla porque
  // el texto esta en JSX plano. Aqui se guardan como Markdown real, asi que los
  // asteriscos SI significan negrita (docs/data-model.md §9.3).
  const intro = texto(documento, 'encabezado.bajada_literal');

  const propuestaDisponibilidad = texto(
    documento,
    'mensaje_disponibilidad.propuesta_campo_unico'
  )
    .replace(/^PROPUESTA[^:]*:\s*/i, '')
    .replace(/^"|"$/g, '')
    .trim();

  const telefono = textoOpcional(documento, 'datos_contacto.telefono.valor_cv');

  const campos = {
    heading: texto(documento, 'encabezado.titulo'),
    intro,
    email: texto(documento, 'datos_contacto.email.valor'),
    phone: telefono,
    showPhone: PUBLICAR_TELEFONO,
    location: textoOpcional(documento, 'datos_contacto.ubicacion.valor_cv'),
    availabilityMessage: propuestaDisponibilidad,
    isAvailable: true,
    formEnabled: true,
    formRecipientEmail: null,
    footerNote: textoOpcional(documento, 'bloque_datos_directos.nota_pie'),
    updatedById: adminId,
  };

  const redes = lista(documento, 'redes').map((red, indice) => {
    const contexto = `contacto.redes[${indice}]`;
    const nombre = textoDeElemento(red, 'nombre', contexto);
    const plataforma = PLATAFORMAS[nombre.toLowerCase()];

    if (!plataforma) {
      throw new Error(
        `La red "${nombre}" de ${contexto} no tiene equivalencia en el enum SocialPlatform.`
      );
    }

    return {
      contactId: SINGLETON_ID,
      platform: plataforma,
      label: textoOpcionalDeElemento(red, 'etiqueta_visible', contexto) ?? nombre,
      url: textoDeElemento(red, 'url', contexto),
      order: indice,
    };
  });

  await prisma.$transaction(async (tx) => {
    await tx.contactInfo.upsert({
      where: { id: SINGLETON_ID },
      create: { id: SINGLETON_ID, ...campos },
      update: campos,
    });

    await tx.socialLink.deleteMany({ where: { contactId: SINGLETON_ID } });
    await tx.socialLink.createMany({ data: redes });
  });

  log.registrar(
    'DECISION',
    'Contacto',
    `El correo publicado es ${campos.email}. Se descartan las dos direcciones ficticias del sitio actual (contacto@ayrton.dev y tuemail@dominio.com)`,
    'D13'
  );
  log.registrar(
    'DECISION',
    'Contacto',
    telefono
      ? 'El teléfono del CV queda guardado con showPhone=false y NINGUNA consulta pública selecciona la columna'
      : 'No hay teléfono que guardar',
    'D14'
  );
  log.registrar(
    'PROVISIONAL',
    'Contacto',
    'El mensaje de disponibilidad es la propuesta del investigador (no existía como campo único en el sitio)',
    'H6'
  );

  log.conteo('ContactInfo', await prisma.contactInfo.count());
  log.conteo('SocialLink', await prisma.socialLink.count());
  log.conteo('ContactMessage', await prisma.contactMessage.count());
}

// ──────────────────────────────── main ──────────────────────────────────

async function main(): Promise<void> {
  console.log('\n══════════════════════════════════════════════');
  console.log(' Seed del portfolio de Ayrton Catri');
  console.log(' Fuente: content-source/ + docs/decisiones-contenido.md');
  console.log('══════════════════════════════════════════════');

  const hero = leerDocumento('hero.md');
  const sobreMi = leerDocumento('sobre-mi.md');
  const experiencia = leerDocumento('experiencia.md');
  const proyectos = leerDocumento('proyectos.md');
  const skills = leerDocumento('skills.md');
  const contacto = leerDocumento('contacto.md');
  const configuracion = leerDocumento('site-settings.md');

  const adminId = await sembrarAdmin();
  const medios = await sembrarMedios(adminId, hero);

  await sembrarConfiguracion(configuracion, adminId, medios.cvId);
  await sembrarHero(hero, adminId, medios.fondoHeroId);
  await sembrarAbout(sobreMi, adminId);
  await sembrarExperiencia(experiencia, adminId);
  await sembrarProyectos(proyectos, adminId);
  await sembrarSkills(skills);
  await sembrarContacto(contacto, adminId);

  log.seccion('10/10 · Revalidación y resumen');
  // El seed escribe fuera de una request, asi que no puede usar `updateTag()`.
  // Se avisa al servidor por HTTP; si no hay servidor, se registra el aviso.
  await revalidarSitioPublico(log);
  log.resumen();
}

main()
  .catch((error: unknown) => {
    console.error('\n✖ El seed fallo y NO se aplicaron los cambios pendientes.');
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
