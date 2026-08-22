import { describe, expect, it } from 'vitest';
import {
  booleano,
  emailOpcional,
  emailSchema,
  enlaceInternoOAbsoluto,
  enteroOpcionalEnRango,
  fechaOpcional,
  fechaRequerida,
  reordenSchema,
  slugSchema,
  slugify,
  textoOpcional,
  urlOpcional,
} from '@/lib/schemas/common';
import { aboutSchema } from '@/lib/schemas/about';
import { cambioPasswordSchema, loginSchema } from '@/lib/schemas/admin-user';
import { contactMessageSchema, contactSchema } from '@/lib/schemas/contact';
import { experienceSchema } from '@/lib/schemas/experience';
import { heroSchema } from '@/lib/schemas/hero';
import { projectSchema } from '@/lib/schemas/project';
import { siteSettingsSchema } from '@/lib/schemas/site-settings';
import { skillCategorySchema, skillSchema } from '@/lib/schemas/skill';

/**
 * Bateria de los esquemas Zod (Definition of Done §7).
 *
 * Cubre lo que un formulario del panel puede mandar de verdad: strings de HTML,
 * campos vacios, checkboxes con `"on"` y numeros que llegan como texto. Ese es
 * el terreno donde una validacion se rompe, no con objetos ya bien formados.
 */

describe('primitivas transversales', () => {
  describe('textoOpcional', () => {
    const esquema = textoOpcional(50);

    it('convierte el vacio en null, nunca en cadena vacia', () => {
      expect(esquema.parse('')).toBeNull();
      expect(esquema.parse('   ')).toBeNull();
      expect(esquema.parse(undefined)).toBeNull();
      expect(esquema.parse(null)).toBeNull();
    });

    it('recorta los espacios de los extremos', () => {
      expect(esquema.parse('  hola  ')).toBe('hola');
    });

    it('rechaza pasarse del maximo', () => {
      expect(esquema.safeParse('x'.repeat(51)).success).toBe(false);
    });
  });

  describe('booleano', () => {
    it('acepta el "on" de un checkbox HTML', () => {
      expect(booleano.parse('on')).toBe(true);
    });

    it('trata "false" y "" como falso', () => {
      expect(booleano.parse('false')).toBe(false);
      expect(booleano.parse('')).toBe(false);
    });

    it('deja pasar los booleanos de verdad', () => {
      expect(booleano.parse(true)).toBe(true);
      expect(booleano.parse(false)).toBe(false);
    });
  });

  describe('emailSchema', () => {
    it('normaliza a minusculas y recorta', () => {
      expect(emailSchema.parse('  Catri.Ayrton@GMAIL.com ')).toBe(
        'catri.ayrton@gmail.com'
      );
    });

    it('rechaza lo que no es un correo', () => {
      for (const malo of ['sin-arroba', 'a@', '@b.cl', '']) {
        expect(emailSchema.safeParse(malo).success, malo).toBe(false);
      }
    });
  });

  describe('emailOpcional', () => {
    it('vacio da null y no error', () => {
      expect(emailOpcional.parse('')).toBeNull();
      expect(emailOpcional.parse(null)).toBeNull();
    });

    it('si viene algo, tiene que ser un correo valido', () => {
      expect(emailOpcional.safeParse('no-es-correo').success).toBe(false);
      expect(emailOpcional.parse('A@B.cl')).toBe('a@b.cl');
    });
  });

  describe('urlOpcional', () => {
    it('acepta http y https, rechaza otros esquemas', () => {
      expect(urlOpcional.parse('https://ayrton.cl')).toBe('https://ayrton.cl');
      expect(urlOpcional.safeParse('ftp://ayrton.cl').success).toBe(false);
      expect(urlOpcional.safeParse('javascript:alert(1)').success).toBe(false);
      expect(urlOpcional.safeParse('ayrton.cl').success).toBe(false);
    });

    it('vacio da null', () => {
      expect(urlOpcional.parse('')).toBeNull();
    });
  });

  describe('enlaceInternoOAbsoluto', () => {
    it('acepta rutas del sitio y URLs completas', () => {
      expect(enlaceInternoOAbsoluto.parse('/proyectos')).toBe('/proyectos');
      expect(enlaceInternoOAbsoluto.parse('/api/cv')).toBe('/api/cv');
      expect(enlaceInternoOAbsoluto.parse('https://github.com/ayrtoncatri')).toContain(
        'github'
      );
    });

    it('rechaza un enlace relativo sin barra inicial', () => {
      expect(enlaceInternoOAbsoluto.safeParse('proyectos').success).toBe(false);
    });
  });

  describe('slugSchema', () => {
    it('acepta minusculas, numeros y guiones simples', () => {
      expect(slugSchema.parse('beatbox-chile-plataforma-web')).toBe(
        'beatbox-chile-plataforma-web'
      );
    });

    it('normaliza a minusculas lo que llega en mayusculas', () => {
      expect(slugSchema.parse('  Beatbox-Chile ')).toBe('beatbox-chile');
    });

    it('rechaza espacios, acentos, guiones dobles y guiones en los extremos', () => {
      for (const malo of [
        'con espacio',
        'acentuación',
        'doble--guion',
        '-inicio',
        'fin-',
      ]) {
        expect(slugSchema.safeParse(malo).success, malo).toBe(false);
      }
    });

    it('exige al menos 3 caracteres', () => {
      expect(slugSchema.safeParse('ab').success).toBe(false);
      expect(slugSchema.safeParse('abc').success).toBe(true);
    });
  });

  describe('slugify', () => {
    it('quita acentos, mayusculas y simbolos', () => {
      expect(slugify('Ferretería Elemento – E-commerce')).toBe(
        'ferreteria-elemento-e-commerce'
      );
      expect(slugify('Desarrollo Web (Frontend/FullStack)')).toBe(
        'desarrollo-web-frontend-fullstack'
      );
    });

    it('no deja guiones sueltos en los extremos', () => {
      expect(slugify('  ¡Hola!  ')).toBe('hola');
      expect(slugify('---')).toBe('');
    });

    it('produce siempre algo que slugSchema acepta, cuando no queda vacio', () => {
      for (const entrada of [
        'Bases de Datos y Data',
        'Herramientas, Data y Gestión TI',
        'SQL (Consultas y PL/SQL)',
        'Programación y Backend',
      ]) {
        const generado = slugify(entrada);
        expect(slugSchema.safeParse(generado).success, `${entrada} -> ${generado}`).toBe(
          true
        );
      }
    });

    it('corta a 140 caracteres, el maximo del esquema', () => {
      expect(slugify('a'.repeat(300))).toHaveLength(140);
    });
  });

  describe('enteroOpcionalEnRango', () => {
    const nivel = enteroOpcionalEnRango(0, 100, 'fuera de rango');

    it('acepta el numero como texto, que es como llega de un input', () => {
      expect(nivel.parse('90')).toBe(90);
    });

    it('vacio da null, no cero', () => {
      expect(nivel.parse('')).toBeNull();
      expect(nivel.parse(null)).toBeNull();
    });

    it('rechaza fuera de rango y decimales', () => {
      expect(nivel.safeParse('101').success).toBe(false);
      expect(nivel.safeParse('-1').success).toBe(false);
      expect(nivel.safeParse('50.5').success).toBe(false);
    });
  });

  describe('fechas', () => {
    it('fechaRequerida normaliza a medianoche UTC', () => {
      const esquema = fechaRequerida('fecha invalida');
      const resultado = esquema.parse('2024-08-01');
      expect(resultado.toISOString()).toBe('2024-08-01T00:00:00.000Z');
    });

    it('fechaRequerida rechaza texto que no es fecha', () => {
      expect(fechaRequerida('mal').safeParse('ayer').success).toBe(false);
    });

    it('fechaOpcional convierte el vacio en null', () => {
      expect(fechaOpcional('mal').parse('')).toBeNull();
    });
  });

  describe('reordenSchema', () => {
    it('acepta una lista de ids sin repetir', () => {
      expect(reordenSchema.safeParse({ ids: ['a', 'b', 'c'] }).success).toBe(true);
    });

    it('rechaza una lista vacia', () => {
      const r = reordenSchema.safeParse({ ids: [] });
      expect(r.success).toBe(false);
      if (!r.success)
        expect(r.error.issues[0]?.message).toBe('No hay elementos que reordenar.');
    });

    it('rechaza ids repetidos: reescribiria dos filas al mismo orden', () => {
      const r = reordenSchema.safeParse({ ids: ['a', 'b', 'a'] });
      expect(r.success).toBe(false);
      if (!r.success)
        expect(r.error.issues[0]?.message).toBe('La lista tiene elementos repetidos.');
    });

    it('rechaza mas de 200 elementos', () => {
      const ids = Array.from({ length: 201 }, (_, i) => `id-${i}`);
      expect(reordenSchema.safeParse({ ids }).success).toBe(false);
    });
  });
});

describe('heroSchema', () => {
  const base = {
    eyebrow: 'ᚨᚱᛏᛟᚾ',
    title: 'AYRTON CATRI',
    subtitle: 'INGENIERO INFORMÁTICA / FULLSTACK',
    shortDescription:
      'Analista programador e ingeniero en informática enfocado en full-stack.',
    location: 'Lo Prado, Chile',
    backgroundImageId: null,
    overlayOpacity: 60,
    isPublished: true,
    ctas: [],
  };

  it('acepta el hero real del sitio', () => {
    expect(heroSchema.safeParse(base).success).toBe(true);
  });

  it('rechaza un titulo vacio', () => {
    const r = heroSchema.safeParse({ ...base, title: '' });
    expect(r.success).toBe(false);
  });

  it('rechaza una opacidad fuera de 0-100', () => {
    expect(heroSchema.safeParse({ ...base, overlayOpacity: 120 }).success).toBe(false);
    expect(heroSchema.safeParse({ ...base, overlayOpacity: -5 }).success).toBe(false);
  });

  it('rechaza un CTA con href relativo sin barra', () => {
    const r = heroSchema.safeParse({
      ...base,
      ctas: [
        {
          label: 'Ver',
          href: 'proyectos',
          variant: 'PRIMARY',
          order: 0,
          isVisible: true,
        },
      ],
    });
    expect(r.success).toBe(false);
  });

  it('acepta el CTA del CV tal como lo siembra el seed', () => {
    const r = heroSchema.safeParse({
      ...base,
      ctas: [
        {
          label: 'Descargar CV',
          href: '/api/cv',
          variant: 'SECONDARY',
          order: 1,
          isVisible: true,
        },
      ],
    });
    expect(r.success).toBe(true);
  });
});

describe('experienceSchema', () => {
  const base = {
    company: 'Evoluciona SPA',
    role: 'Encargado del Área TI y FullStack Developer',
    location: 'Santiago, Chile',
    startDate: '2024-08-01',
    endDate: '2025-07-31',
    isCurrent: false,
    periodLabel: 'Agosto 2024 – Julio 2025',
    summary: 'Rol híbrido de gestión de infraestructura y desarrollo FullStack.',
    achievements: [],
    tags: [],
  };

  it('acepta la experiencia real y convierte las fechas a Date', () => {
    const r = experienceSchema.safeParse(base);
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.startDate).toBeInstanceOf(Date);
      expect(r.data.startDate.toISOString().slice(0, 10)).toBe('2024-08-01');
    }
  });

  it('rechaza que el termino sea anterior al inicio', () => {
    const r = experienceSchema.safeParse({ ...base, endDate: '2023-01-01' });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0]?.message).toBe(
        'La fecha de término no puede ser anterior a la de inicio.'
      );
    }
  });

  it('acepta un rol vigente sin fecha de termino', () => {
    const r = experienceSchema.safeParse({ ...base, endDate: '', isCurrent: true });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.endDate).toBeNull();
  });

  it('rechaza una empresa vacia', () => {
    expect(experienceSchema.safeParse({ ...base, company: '   ' }).success).toBe(false);
  });
});

describe('projectSchema', () => {
  const base = {
    title: 'Beatbox Chile – Plataforma Web',
    slug: 'beatbox-chile-plataforma-web',
    category: 'FullStack / High-Level Logic',
    role: 'FullStack Developer',
    year: 2024,
    summary: 'Plataforma web que centraliza la administración interna de eventos.',
    description: 'Plataforma centralizada para gestionar competencias y rankings.',
    tags: [],
    images: [],
  };

  it('no deja publicar sin imagen de portada', () => {
    const r = projectSchema.safeParse({ ...base, isPublished: true });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues[0]?.message).toBe(
        'Para publicar un proyecto necesitas una imagen de portada.'
      );
      // El error viaja en `coverImageId`, que es un campo SIN hueco visible en
      // el formulario. Es la causa raiz de QA-012: el panel no lo muestra.
      expect(r.error.issues[0]?.path).toEqual(['coverImageId']);
    }
  });

  it('permite guardarlo despublicado sin portada', () => {
    expect(projectSchema.safeParse({ ...base, isPublished: false }).success).toBe(true);
  });

  it('permite publicarlo si tiene portada', () => {
    const r = projectSchema.safeParse({
      ...base,
      isPublished: true,
      coverImageId: 'cmt2v2mdr00027wicn95n05ya',
    });
    expect(r.success).toBe(true);
  });

  it('acepta el año como texto, que es como llega del input', () => {
    const r = projectSchema.safeParse({ ...base, year: '2024', isPublished: false });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.year).toBe(2024);
  });

  it('rechaza un slug con mayusculas o espacios', () => {
    expect(
      projectSchema.safeParse({ ...base, slug: 'Beatbox Chile', isPublished: false })
        .success
    ).toBe(false);
  });

  it('rechaza mas de 20 tecnologias', () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tec-${i}`);
    expect(projectSchema.safeParse({ ...base, tags, isPublished: false }).success).toBe(
      false
    );
  });
});

describe('skillSchema y skillCategorySchema', () => {
  it('acepta una skill con nivel numerico', () => {
    const r = skillSchema.safeParse({
      categoryId: 'cat-1',
      name: 'TypeScript',
      level: '90',
      isPublished: true,
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.level).toBe(90);
  });

  it('acepta una skill sin nivel: el nivel es opcional segun §5', () => {
    const r = skillSchema.safeParse({
      categoryId: 'cat-1',
      name: 'M365',
      level: '',
      isPublished: true,
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.level).toBeNull();
  });

  it('rechaza un nivel fuera de 0-100', () => {
    expect(
      skillSchema.safeParse({ categoryId: 'c', name: 'X', level: '150' }).success
    ).toBe(false);
  });

  it('la categoria exige nombre y slug validos', () => {
    expect(
      skillCategorySchema.safeParse({
        name: 'Bases de Datos y Data',
        slug: 'bases-de-datos',
      }).success
    ).toBe(true);
    expect(
      skillCategorySchema.safeParse({ name: 'Bases de Datos', slug: 'Bases De Datos' })
        .success
    ).toBe(false);
  });
});

describe('contactSchema y contactMessageSchema', () => {
  it('el bloque de contacto acepta el correo real del dueño (D13)', () => {
    const r = contactSchema.safeParse({
      heading: 'Conversemos.',
      email: 'catriayrton@gmail.com',
      phone: '',
      showPhone: false,
      location: 'Lo prado, Región Metropolitana, Chile',
      availabilityMessage:
        'Disponible para nuevas oportunidades en desarrollo FullStack.',
      socialLinks: [],
    });
    expect(r.success).toBe(true);
    if (r.success) {
      // D14: el telefono no se publica. Vacio debe guardarse como null.
      expect(r.data.phone).toBeNull();
      expect(r.data.showPhone).toBe(false);
    }
  });

  it('rechaza un telefono con formato imposible', () => {
    const r = contactSchema.safeParse({
      heading: 'Conversemos.',
      email: 'catriayrton@gmail.com',
      phone: 'llamame',
      availabilityMessage: 'Disponible.',
      socialLinks: [],
    });
    expect(r.success).toBe(false);
  });

  it('el mensaje publico exige nombre, correo valido y cuerpo con fondo', () => {
    const valido = {
      name: 'Persona Interesada',
      email: 'alguien@example.com',
      subject: 'Propuesta',
      message: 'Hola, quisiera conversar sobre una posición FullStack en mi equipo.',
      website: '',
      renderedAt: String(Date.now() - 60_000),
    };
    expect(contactMessageSchema.safeParse(valido).success).toBe(true);

    expect(contactMessageSchema.safeParse({ ...valido, email: 'no-es' }).success).toBe(
      false
    );
    expect(contactMessageSchema.safeParse({ ...valido, message: 'corto' }).success).toBe(
      false
    );
    expect(contactMessageSchema.safeParse({ ...valido, name: 'A' }).success).toBe(false);
  });
});

describe('aboutSchema', () => {
  it('acepta el bloque real de Sobre Mí', () => {
    const r = aboutSchema.safeParse({
      heading: 'Sobre Mí: La Arquitectura Detrás del Código',
      subheading: 'Ayrton Catri | Analista Programador & Ingeniero en Informática',
      introMarkdown:
        'Hola, soy Ayrton Catri. Mi trayectoria profesional es el resultado de la fusión entre el análisis riguroso y la ejecución técnica.',
      photoId: null,
      highlights: [],
      education: [],
      isPublished: true,
    });
    expect(r.success).toBe(true);
  });

  it('rechaza una introduccion demasiado corta', () => {
    const r = aboutSchema.safeParse({
      heading: 'Sobre Mí',
      introMarkdown: 'Muy corta.',
      highlights: [],
      education: [],
    });
    expect(r.success).toBe(false);
  });

  it('exige texto Y enlace si se agrega un boton, no solo uno de los dos', () => {
    const base = {
      heading: 'Sobre Mí',
      introMarkdown:
        'Hola, soy Ayrton Catri. Mi trayectoria profesional es el resultado de la fusión entre análisis y ejecución.',
      highlights: [],
      education: [],
    };

    expect(
      aboutSchema.safeParse({ ...base, ctaLabel: 'Ver más', ctaHref: '' }).success
    ).toBe(false);
    expect(
      aboutSchema.safeParse({ ...base, ctaLabel: '', ctaHref: '/experiencia' }).success
    ).toBe(false);
    expect(
      aboutSchema.safeParse({ ...base, ctaLabel: 'Ver más', ctaHref: '/experiencia' })
        .success
    ).toBe(true);
  });
});

describe('siteSettingsSchema', () => {
  const base = {
    siteName: 'Ayrton Catri Portfolio',
    defaultTitle: 'Ayrton Catri | Ing. Informática FullStack',
    titleTemplate: '%s | Ayrton Catri',
    defaultDescription: 'Portfolio de Ayrton Catri, ingeniero en informática.',
    canonicalUrl: 'https://ayrtoncatri.cl',
    locale: 'es-CL',
    themeColor: '#0B1220',
    accentCool: '#7FA8C9',
    accentWarm: '#E8E2D5',
    cvLabel: 'Descargar CV',
    keywords: [],
    navLinks: [],
    maintenanceMode: false,
  };

  it('acepta la configuracion valida', () => {
    expect(siteSettingsSchema.safeParse(base).success).toBe(true);
  });

  it('rechaza un color que no sea hexadecimal de 6 digitos', () => {
    expect(siteSettingsSchema.safeParse({ ...base, themeColor: '#FFF' }).success).toBe(
      false
    );
    expect(siteSettingsSchema.safeParse({ ...base, themeColor: 'azul' }).success).toBe(
      false
    );
  });

  it('rechaza una URL canonica que no sea absoluta', () => {
    expect(
      siteSettingsSchema.safeParse({ ...base, canonicalUrl: '/inicio' }).success
    ).toBe(false);
  });
});

describe('esquemas de autenticacion', () => {
  it('loginSchema exige correo valido y contraseña no vacia', () => {
    expect(
      loginSchema.safeParse({ email: 'catriayrton@gmail.com', password: 'x' }).success
    ).toBe(true);
    expect(loginSchema.safeParse({ email: 'no-es', password: 'x' }).success).toBe(false);
    expect(
      loginSchema.safeParse({ email: 'catriayrton@gmail.com', password: '' }).success
    ).toBe(false);
  });

  it('cambioPasswordSchema exige clave fuerte y confirmacion identica', () => {
    const base = {
      passwordActual: 'CambiaEstaClave123',
      passwordNueva: 'UnaClaveDeVerdad123',
      confirmacion: 'UnaClaveDeVerdad123',
    };
    expect(cambioPasswordSchema.safeParse(base).success).toBe(true);

    // Corta: menos de 12 caracteres.
    expect(
      cambioPasswordSchema.safeParse({
        ...base,
        passwordNueva: 'Corta12',
        confirmacion: 'Corta12',
      }).success
    ).toBe(false);

    // Sin numeros ni mayusculas.
    expect(
      cambioPasswordSchema.safeParse({
        ...base,
        passwordNueva: 'todaminusculayya',
        confirmacion: 'todaminusculayya',
      }).success
    ).toBe(false);

    // La confirmacion no coincide.
    const r = cambioPasswordSchema.safeParse({
      ...base,
      confirmacion: 'OtraClaveDistinta9',
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(
        r.error.issues.some((i) => i.message === 'Las contraseñas no coinciden.')
      ).toBe(true);
    }
  });
});
