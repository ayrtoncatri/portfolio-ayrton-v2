import { describe, expect, it } from 'vitest';
import { slugify } from '@/lib/schemas/common';
import { experienceSchema } from '@/lib/schemas/experience';
import { validarArchivo } from '@/lib/schemas/media';
import { projectSchema } from '@/lib/schemas/project';

/**
 * Pruebas de humo de la capa de datos.
 *
 * Existen para que `pnpm test` tenga una linea base verde y para dejar el arnes
 * probado. La bateria real (cobertura por entidad) la escribe `qa-tester` en la
 * Fase 3; estos casos se pueden reemplazar sin miramientos.
 */

describe('slugify', () => {
  it('normaliza acentos, mayusculas y simbolos', () => {
    expect(slugify('Desarrollo Web (Frontend/FullStack)')).toBe(
      'desarrollo-web-frontend-fullstack'
    );
    expect(slugify('Ferretería Elemento – E-commerce')).toBe(
      'ferreteria-elemento-e-commerce'
    );
  });
});

describe('validarArchivo', () => {
  it('acepta una imagen dentro del limite', () => {
    const resultado = validarArchivo('image/webp', 1024, 'IMAGE');
    expect(resultado.ok).toBe(true);
  });

  it('rechaza un formato no permitido con mensaje en espanol', () => {
    const resultado = validarArchivo('image/gif', 1024, 'IMAGE');
    expect(resultado).toEqual({
      ok: false,
      error: 'Formato no permitido. Usa JPG, PNG, WebP, AVIF o SVG.',
    });
  });

  it('rechaza una imagen que supera los 5 MB', () => {
    const resultado = validarArchivo('image/png', 6 * 1024 * 1024, 'IMAGE');
    expect(resultado.ok).toBe(false);
  });

  it('solo acepta PDF como documento', () => {
    expect(validarArchivo('application/pdf', 1024, 'DOCUMENT').ok).toBe(true);
    expect(validarArchivo('image/png', 1024, 'DOCUMENT').ok).toBe(false);
  });
});

describe('experienceSchema', () => {
  const base = {
    company: 'Evoluciona SPA',
    role: 'Encargado del Área TI',
    location: 'Santiago, Chile',
    startDate: '2024-08-01',
    endDate: '2025-07-31',
    isCurrent: false,
    periodLabel: 'Agosto 2024 – Julio 2025',
    summary: 'Rol híbrido de gestión de infraestructura y desarrollo FullStack.',
    achievements: [],
    tags: [],
  };

  it('acepta una experiencia valida y convierte las fechas', () => {
    const resultado = experienceSchema.safeParse(base);
    expect(resultado.success).toBe(true);
    if (resultado.success) {
      expect(resultado.data.startDate.toISOString().slice(0, 10)).toBe('2024-08-01');
    }
  });

  it('rechaza una fecha de termino anterior a la de inicio', () => {
    const resultado = experienceSchema.safeParse({ ...base, endDate: '2023-01-01' });
    expect(resultado.success).toBe(false);
    if (!resultado.success) {
      expect(resultado.error.issues[0]?.message).toBe(
        'La fecha de término no puede ser anterior a la de inicio.'
      );
    }
  });
});

describe('projectSchema', () => {
  const base = {
    title: 'Beatbox Chile',
    slug: 'beatbox-chile',
    category: 'FullStack',
    role: 'FullStack Developer',
    year: 2024,
    summary: 'Plataforma para la comunidad de beatbox chilena y sus competencias.',
    description: 'Plataforma centralizada para gestionar competencias y rankings.',
    tags: [],
    images: [],
  };

  it('no deja publicar un proyecto sin imagen de portada', () => {
    const resultado = projectSchema.safeParse({ ...base, isPublished: true });
    expect(resultado.success).toBe(false);
    if (!resultado.success) {
      expect(resultado.error.issues[0]?.message).toBe(
        'Para publicar un proyecto necesitas una imagen de portada.'
      );
    }
  });

  it('permite guardarlo despublicado sin portada', () => {
    const resultado = projectSchema.safeParse({ ...base, isPublished: false });
    expect(resultado.success).toBe(true);
  });
});
