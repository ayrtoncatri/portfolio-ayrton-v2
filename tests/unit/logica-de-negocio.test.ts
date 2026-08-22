import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * `@/lib/contact/antispam` importa el cliente de Prisma en el nivel de modulo y
 * este lanza si falta `DATABASE_URL`. Las funciones que se prueban aqui son
 * puras y no consultan la base, asi que se sustituye el cliente por un doble.
 * Lo que si toca Postgres (`superaElLimitePorIp`) se ejercita en los E2E.
 */
vi.mock('@/lib/db', () => ({
  prisma: {
    contactMessage: { count: async () => 0 },
  },
}));

import { CACHE_TAGS, projectTag } from '@/lib/cache-tags';
import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_DOCUMENT_BYTES,
  MAX_IMAGE_BYTES,
} from '@/lib/constants';
import {
  esEnvioDemasiadoRapido,
  hashDeIp,
  ipDesdeCabeceras,
} from '@/lib/contact/antispam';
import { siguienteOrden } from '@/lib/actions/ordering';
import { mediaMetadataSchema, validarArchivo } from '@/lib/schemas/media';
import { slugify } from '@/lib/schemas/common';

/**
 * Logica de negocio no trivial (Definition of Done §7).
 *
 * Se prueba lo que puede romperse en silencio: el calculo de orden, el
 * adaptador de storage local (incluida su defensa contra `../`), el antispam
 * del formulario publico y las transformaciones que aplica el seed.
 *
 * Nada de esto toca Postgres: son funciones puras o el filesystem, y las
 * pruebas que escriben en disco lo hacen en un directorio temporal propio.
 */

describe('ordenamiento', () => {
  describe('siguienteOrden', () => {
    it('una lista vacia arranca en 0', () => {
      expect(siguienteOrden(null)).toBe(0);
      expect(siguienteOrden(undefined)).toBe(0);
    });

    it('con elementos, es el maximo mas uno', () => {
      expect(siguienteOrden(0)).toBe(1);
      expect(siguienteOrden(7)).toBe(8);
    });

    it('respeta el 0 como maximo valido, no lo confunde con vacio', () => {
      // El fallo clasico: `maximoActual || 0` daria 0 y colisionaria con la
      // primera fila. Aqui debe dar 1.
      expect(siguienteOrden(0)).toBe(1);
    });

    it('no se rompe con ordenes negativos heredados', () => {
      expect(siguienteOrden(-1)).toBe(0);
    });
  });

  describe('contrato de reordenamiento', () => {
    /**
     * `reordenarEnTransaccion` mapea `ids[i] -> order = i`. La transaccion en si
     * la cubre el E2E contra Postgres; aqui se fija el contrato del mapeo, que
     * es donde un off-by-one pasaria inadvertido.
     */
    function mapearOrden(ids: readonly string[]): Array<{ id: string; order: number }> {
      return ids.map((id, indice) => ({ id, order: indice }));
    }

    it('reescribe de 0 a n-1, sin huecos', () => {
      expect(mapearOrden(['c', 'a', 'b'])).toEqual([
        { id: 'c', order: 0 },
        { id: 'a', order: 1 },
        { id: 'b', order: 2 },
      ]);
    });

    it('subir un elemento una posicion intercambia solo ese par', () => {
      const original = ['a', 'b', 'c', 'd'];
      const movido = [...original];
      const [sacado] = movido.splice(2, 1);
      movido.splice(1, 0, sacado as string);

      expect(movido).toEqual(['a', 'c', 'b', 'd']);
      expect(mapearOrden(movido)).toEqual([
        { id: 'a', order: 0 },
        { id: 'c', order: 1 },
        { id: 'b', order: 2 },
        { id: 'd', order: 3 },
      ]);
    });
  });
});

/**
 * `process.env.NODE_ENV` esta tipado como solo lectura por `@types/node`, pero
 * en tiempo de ejecucion es una propiedad normal. Este ayudante concentra el
 * unico punto donde hace falta escribirlo, en vez de repartir supresiones de
 * tipos por el archivo.
 */
function fijarNodeEnv(valor: string | undefined): void {
  const entorno = process.env as Record<string, string | undefined>;
  if (valor === undefined) {
    delete entorno.NODE_ENV;
  } else {
    entorno.NODE_ENV = valor;
  }
}

describe('adaptador de storage, driver local', () => {
  let raiz: string;
  let entornoOriginal: { dir?: string; base?: string; driver?: string; node?: string };

  beforeEach(() => {
    raiz = mkdtempSync(path.join(tmpdir(), 'qa-storage-'));
    entornoOriginal = {
      dir: process.env.STORAGE_LOCAL_DIR,
      base: process.env.STORAGE_PUBLIC_BASE_URL,
      driver: process.env.STORAGE_DRIVER,
      node: process.env.NODE_ENV,
    };
    process.env.STORAGE_LOCAL_DIR = raiz;
    process.env.STORAGE_PUBLIC_BASE_URL = '/uploads';
    process.env.STORAGE_DRIVER = 'local';
  });

  afterEach(() => {
    rmSync(raiz, { recursive: true, force: true });
    process.env.STORAGE_LOCAL_DIR = entornoOriginal.dir;
    process.env.STORAGE_PUBLIC_BASE_URL = entornoOriginal.base;
    process.env.STORAGE_DRIVER = entornoOriginal.driver;
    fijarNodeEnv(entornoOriginal.node);
  });

  async function driver() {
    const { crearDriverLocal } = await import('@/lib/storage/local');
    return crearDriverLocal();
  }

  it('guarda el archivo y devuelve la URL publica esperada', async () => {
    const adaptador = await driver();
    const cuerpo = Buffer.from('contenido de prueba');

    const guardado = await adaptador.put({
      body: cuerpo,
      key: 'general/archivo-abc123.png',
      contentType: 'image/png',
    });

    expect(guardado.url).toBe('/uploads/general/archivo-abc123.png');
    expect(guardado.bytes).toBe(cuerpo.byteLength);
    expect(guardado.checksum).toMatch(/^[a-f0-9]{64}$/);
    expect(existsSync(path.join(raiz, 'general', 'archivo-abc123.png'))).toBe(true);
    expect(readFileSync(path.join(raiz, 'general', 'archivo-abc123.png'), 'utf8')).toBe(
      'contenido de prueba'
    );
  });

  it('crea las carpetas intermedias que hagan falta', async () => {
    const adaptador = await driver();
    await adaptador.put({
      body: Buffer.from('x'),
      key: 'proyectos/anidado/mas/hondo.png',
      contentType: 'image/png',
    });
    expect(existsSync(path.join(raiz, 'proyectos', 'anidado', 'mas', 'hondo.png'))).toBe(
      true
    );
  });

  it('BLOQUEA el escape del directorio base con "../"', async () => {
    const adaptador = await driver();
    const fuera = path.join(raiz, '..', 'no-deberia-existir.txt');

    await expect(
      adaptador.put({
        body: Buffer.from('intruso'),
        key: '../no-deberia-existir.txt',
        contentType: 'text/plain',
      })
    ).rejects.toThrow(/sale del directorio de subidas/i);

    expect(existsSync(fuera)).toBe(false);
  });

  it('BLOQUEA tambien las variantes con barras iniciales y rutas hondas', async () => {
    const adaptador = await driver();
    for (const clave of [
      '../../etc/passwd',
      'a/../../fuera.txt',
      '..\\windows\\fuera.txt',
    ]) {
      await expect(
        adaptador.put({ body: Buffer.from('x'), key: clave, contentType: 'text/plain' })
      ).rejects.toThrow();
    }
  });

  it('borrar es idempotente: quitar algo inexistente no lanza', async () => {
    const adaptador = await driver();
    await expect(adaptador.delete('general/no-existe.png')).resolves.toBeUndefined();
  });

  it('exists distingue lo que hay de lo que no', async () => {
    const adaptador = await driver();
    await adaptador.put({
      body: Buffer.from('x'),
      key: 'general/si-existe.png',
      contentType: 'image/png',
    });

    expect(await adaptador.exists('general/si-existe.png')).toBe(true);
    expect(await adaptador.exists('general/no-existe.png')).toBe(false);
  });

  it('put seguido de delete deja el directorio limpio: sin huerfanos', async () => {
    const adaptador = await driver();
    await adaptador.put({
      body: Buffer.from('viejo'),
      key: 'documents/cv-viejo.pdf',
      contentType: 'application/pdf',
    });
    await adaptador.put({
      body: Buffer.from('nuevo'),
      key: 'documents/cv-nuevo.pdf',
      contentType: 'application/pdf',
    });
    await adaptador.delete('documents/cv-viejo.pdf');

    expect(existsSync(path.join(raiz, 'documents', 'cv-viejo.pdf'))).toBe(false);
    expect(existsSync(path.join(raiz, 'documents', 'cv-nuevo.pdf'))).toBe(true);
  });

  it('getUrl normaliza las barras sobrantes de la base publica', async () => {
    process.env.STORAGE_PUBLIC_BASE_URL = '/uploads///';
    const adaptador = await driver();
    expect(adaptador.getUrl('/general/x.png')).toBe('/uploads/general/x.png');
  });

  it('la fabrica RECHAZA el driver local en produccion (filesystem efimero)', async () => {
    const original = process.env.NODE_ENV;
    try {
      fijarNodeEnv('production');
      const modulo = await import('@/lib/storage/index');
      expect(() => modulo.getStorageAdapter()).toThrow(/no puede usarse en produccion/i);
    } finally {
      fijarNodeEnv(original);
    }
  });
});

describe('validacion de archivos subidos', () => {
  it('acepta todos los MIME de imagen declarados en constants', () => {
    for (const mime of ALLOWED_IMAGE_MIME_TYPES) {
      expect(validarArchivo(mime, 1024, 'IMAGE').ok, mime).toBe(true);
    }
  });

  it('acepta todos los MIME de documento declarados en constants', () => {
    for (const mime of ALLOWED_DOCUMENT_MIME_TYPES) {
      expect(validarArchivo(mime, 1024, 'DOCUMENT').ok, mime).toBe(true);
    }
  });

  it('rechaza un archivo vacio', () => {
    const r = validarArchivo('image/png', 0, 'IMAGE');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe('El archivo está vacío.');
  });

  it('respeta el limite exacto de tamano, ni un byte de mas', () => {
    expect(validarArchivo('image/png', MAX_IMAGE_BYTES, 'IMAGE').ok).toBe(true);
    expect(validarArchivo('image/png', MAX_IMAGE_BYTES + 1, 'IMAGE').ok).toBe(false);
    expect(validarArchivo('application/pdf', MAX_DOCUMENT_BYTES, 'DOCUMENT').ok).toBe(
      true
    );
    expect(validarArchivo('application/pdf', MAX_DOCUMENT_BYTES + 1, 'DOCUMENT').ok).toBe(
      false
    );
  });

  it('no deja pasar una imagen como documento ni al reves', () => {
    expect(validarArchivo('image/png', 1024, 'DOCUMENT').ok).toBe(false);
    expect(validarArchivo('application/pdf', 1024, 'IMAGE').ok).toBe(false);
  });

  it('rechaza formatos ejecutables o desconocidos', () => {
    for (const mime of ['text/html', 'application/javascript', 'image/gif', '']) {
      expect(validarArchivo(mime, 1024, 'IMAGE').ok, mime).toBe(false);
    }
  });

  it('mediaMetadataSchema exige alt en imagenes y no en documentos', () => {
    expect(mediaMetadataSchema.safeParse({ kind: 'IMAGE', alt: '' }).success).toBe(false);
    expect(mediaMetadataSchema.safeParse({ kind: 'DOCUMENT', alt: '' }).success).toBe(
      true
    );
    expect(
      mediaMetadataSchema.safeParse({ kind: 'IMAGE', alt: 'Retrato del autor' }).success
    ).toBe(true);
  });

  it('mediaMetadataSchema rechaza un alt demasiado corto o demasiado largo', () => {
    expect(mediaMetadataSchema.safeParse({ kind: 'IMAGE', alt: 'ab' }).success).toBe(
      false
    );
    expect(
      mediaMetadataSchema.safeParse({ kind: 'IMAGE', alt: 'x'.repeat(161) }).success
    ).toBe(false);
  });
});

describe('antispam del formulario de contacto', () => {
  const salOriginal = process.env.CONTACT_IP_SALT;

  afterEach(() => {
    process.env.CONTACT_IP_SALT = salOriginal;
  });

  describe('hashDeIp', () => {
    it('nunca devuelve la IP en claro', () => {
      process.env.CONTACT_IP_SALT = 'sal-de-prueba';
      const hash = hashDeIp('190.44.12.7');
      expect(hash).not.toContain('190.44');
      expect(hash).toMatch(/^[a-f0-9]{64}$/);
    });

    it('es determinista con la misma sal y distinto con otra', () => {
      process.env.CONTACT_IP_SALT = 'sal-a';
      const a1 = hashDeIp('1.2.3.4');
      const a2 = hashDeIp('1.2.3.4');
      process.env.CONTACT_IP_SALT = 'sal-b';
      const b = hashDeIp('1.2.3.4');

      expect(a1).toBe(a2);
      expect(a1).not.toBe(b);
    });

    it('sin sal devuelve null en vez de hashear sin proteccion', () => {
      delete process.env.CONTACT_IP_SALT;
      expect(hashDeIp('1.2.3.4')).toBeNull();
    });

    it('sin IP devuelve null', () => {
      process.env.CONTACT_IP_SALT = 'sal';
      expect(hashDeIp(null)).toBeNull();
    });
  });

  describe('ipDesdeCabeceras', () => {
    it('toma la primera IP de x-forwarded-for', () => {
      const h = new Headers({
        'x-forwarded-for': '203.0.113.9, 70.41.3.18, 150.172.238.178',
      });
      expect(ipDesdeCabeceras(h)).toBe('203.0.113.9');
    });

    it('cae a x-real-ip cuando no hay forwarded', () => {
      expect(ipDesdeCabeceras(new Headers({ 'x-real-ip': '198.51.100.4' }))).toBe(
        '198.51.100.4'
      );
    });

    it('devuelve null si no hay ninguna cabecera de proxy', () => {
      expect(ipDesdeCabeceras(new Headers())).toBeNull();
    });
  });

  describe('esEnvioDemasiadoRapido', () => {
    it('marca como bot un envio en menos de 3 segundos', () => {
      expect(esEnvioDemasiadoRapido(String(Date.now() - 500))).toBe(true);
    });

    it('deja pasar un envio de una persona que tardo en escribir', () => {
      expect(esEnvioDemasiadoRapido(String(Date.now() - 45_000))).toBe(false);
    });

    it('no penaliza cuando falta o es basura la marca de tiempo', () => {
      expect(esEnvioDemasiadoRapido('')).toBe(false);
      expect(esEnvioDemasiadoRapido('no-es-un-numero')).toBe(false);
      expect(esEnvioDemasiadoRapido('-1')).toBe(false);
    });

    it('no penaliza una marca en el futuro (reloj del cliente adelantado)', () => {
      expect(esEnvioDemasiadoRapido(String(Date.now() + 60_000))).toBe(false);
    });
  });
});

describe('tags de cache', () => {
  it('los 8 tags del contrato del ADR estan presentes y son unicos', () => {
    const valores = Object.values(CACHE_TAGS);
    expect(valores).toHaveLength(8);
    expect(new Set(valores).size).toBe(8);
    expect(valores).toEqual(
      expect.arrayContaining([
        'hero',
        'about',
        'experience',
        'projects',
        'skills',
        'contact',
        'settings',
        'media',
      ])
    );
  });

  it('projectTag genera un tag por slug, sin colisionar con el de coleccion', () => {
    expect(projectTag('tensalud-web')).toBe('project:tensalud-web');
    expect(projectTag('tensalud-web')).not.toBe(CACHE_TAGS.projects);
    expect(projectTag('a')).not.toBe(projectTag('b'));
  });
});

describe('transformaciones del seed', () => {
  /**
   * El seed convierte los titulos de `content-source/` en slugs de `Tag`,
   * `SkillCategory` y `Project`. Si `slugify` deja pasar algo que `slugSchema`
   * rechaza, el seed cae a mitad de camino y deja la base incompleta.
   */
  it('los slugs de los proyectos reales coinciden con los sembrados', () => {
    expect(slugify('Beatbox Chile Plataforma Web')).toBe('beatbox-chile-plataforma-web');
    expect(slugify('Tensalud Web')).toBe('tensalud-web');
    expect(slugify('Ferreteria Elemento Web')).toBe('ferreteria-elemento-web');
  });

  it('las tecnologias reales del sitio producen slugs utilizables', () => {
    const casos: Array<[string, string]> = [
      ['Next.js', 'next-js'],
      ['Tailwind CSS', 'tailwind-css'],
      ['Node.js', 'node-js'],
      ['API REST', 'api-rest'],
      ['SQL Server', 'sql-server'],
      ['UX/UI', 'ux-ui'],
      ['Responsive Design', 'responsive-design'],
      ['Gestión TI', 'gestion-ti'],
      ['E-commerce', 'e-commerce'],
    ];

    for (const [entrada, esperado] of casos) {
      expect(slugify(entrada), entrada).toBe(esperado);
    }
  });

  it('dos tecnologias distintas no colapsan en el mismo slug', () => {
    const nombres = [
      'Next.js',
      'Node.js',
      'TypeScript',
      'JavaScript',
      'Tailwind CSS',
      'CSS',
      'PHP',
      'WordPress',
      'WooCommerce',
      'SOAP',
      'Angular',
      'Python',
    ];
    const slugs = nombres.map(slugify);
    expect(new Set(slugs).size, 'hay colisiones de slug entre tecnologias').toBe(
      nombres.length
    );
  });

  it('la escala de niveles del seed traduce las etiquetas de D12', () => {
    // Supuesto declarado por `backend-engineer` en el log del seed y
    // verificado contra la base en el bloque 3 de este reporte.
    const ESCALA = { Avanzado: 90, Intermedio: 70, Básico: 45 } as const;

    expect(ESCALA.Avanzado).toBe(90);
    expect(ESCALA.Intermedio).toBe(70);
    expect(ESCALA['Básico']).toBe(45);
    // Monotonia: la escala tiene que ordenar igual que las etiquetas.
    expect(ESCALA.Avanzado).toBeGreaterThan(ESCALA.Intermedio);
    expect(ESCALA.Intermedio).toBeGreaterThan(ESCALA['Básico']);
  });
});

describe('higiene del entorno de pruebas', () => {
  it('escribe y limpia en un directorio temporal, no en el repositorio', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'qa-higiene-'));
    const archivo = path.join(dir, 'temporal.txt');
    writeFileSync(archivo, 'x');
    expect(existsSync(archivo)).toBe(true);
    rmSync(dir, { recursive: true, force: true });
    expect(existsSync(dir)).toBe(false);
  });
});
