import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

/**
 * Lector de los archivos de `content-source/`.
 *
 * `content-researcher` entrego Markdown con frontmatter YAML en lugar de los
 * `.json` que anticipaba `docs/data-model.md` §9.2. Segun la incertidumbre I-4
 * del ADR, en ese caso se ajusta el mapeo del seed, no el modelo de datos: eso
 * es exactamente lo que hace este modulo.
 *
 * Todos los accesores fallan con un mensaje que dice QUE archivo y QUE ruta
 * estaban mal. Nunca devuelven `undefined` en silencio.
 */

export type Documento = {
  archivo: string;
  datos: Record<string, unknown>;
  cuerpo: string;
};

const RAIZ_CONTENIDO = path.join(process.cwd(), 'content-source');

const SEPARADOR = /^---\r?\n/;

export function leerDocumento(nombreArchivo: string): Documento {
  const ruta = path.join(RAIZ_CONTENIDO, nombreArchivo);

  let bruto: string;
  try {
    bruto = readFileSync(ruta, 'utf8');
  } catch (error) {
    throw new Error(
      `No se pudo leer ${ruta}. El seed necesita los archivos de content-source/. ` +
        `Detalle: ${(error as Error).message}`
    );
  }

  const normalizado = bruto.replace(/^﻿/, '');

  if (!SEPARADOR.test(normalizado)) {
    throw new Error(
      `${nombreArchivo} no empieza con un bloque de frontmatter YAML delimitado por "---".`
    );
  }

  const sinApertura = normalizado.replace(SEPARADOR, '');
  const cierre = sinApertura.search(/^---\r?$/m);

  if (cierre === -1) {
    throw new Error(
      `${nombreArchivo} tiene un frontmatter sin cerrar (falta el "---" final).`
    );
  }

  const yamlBruto = sinApertura.slice(0, cierre);
  const cuerpo = sinApertura.slice(cierre).replace(/^---\r?\n?/, '');

  let datos: unknown;
  try {
    datos = parse(yamlBruto);
  } catch (error) {
    throw new Error(
      `El frontmatter de ${nombreArchivo} no es YAML valido: ${(error as Error).message}`
    );
  }

  if (datos === null || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new Error(`El frontmatter de ${nombreArchivo} no es un objeto YAML.`);
  }

  return {
    archivo: nombreArchivo,
    datos: datos as Record<string, unknown>,
    cuerpo,
  };
}

function describir(documento: Documento, ruta: string): string {
  return `${documento.archivo} -> ${ruta}`;
}

/** Navega una ruta con puntos e indices: `campos.titulo`, `entradas.0.empresa`. */
export function leer(documento: Documento, ruta: string): unknown {
  let actual: unknown = documento.datos;

  for (const segmento of ruta.split('.')) {
    if (actual === null || actual === undefined) return undefined;

    if (Array.isArray(actual)) {
      const indice = Number(segmento);
      if (!Number.isInteger(indice)) return undefined;
      actual = actual[indice];
      continue;
    }

    if (typeof actual !== 'object') return undefined;
    actual = (actual as Record<string, unknown>)[segmento];
  }

  return actual;
}

export function texto(documento: Documento, ruta: string): string {
  const valor = leer(documento, ruta);

  if (typeof valor !== 'string' || valor.trim() === '') {
    throw new Error(
      `Se esperaba texto no vacio en ${describir(documento, ruta)} y llego: ${JSON.stringify(valor)}`
    );
  }

  return valor.trim();
}

export function textoOpcional(documento: Documento, ruta: string): string | null {
  const valor = leer(documento, ruta);

  if (valor === null || valor === undefined) return null;

  if (typeof valor !== 'string') {
    throw new Error(
      `Se esperaba texto o null en ${describir(documento, ruta)} y llego: ${JSON.stringify(valor)}`
    );
  }

  const limpio = valor.trim();
  return limpio === '' ? null : limpio;
}

export function lista(documento: Documento, ruta: string): unknown[] {
  const valor = leer(documento, ruta);

  if (!Array.isArray(valor)) {
    throw new Error(
      `Se esperaba una lista en ${describir(documento, ruta)} y llego: ${JSON.stringify(valor)}`
    );
  }

  return valor;
}

export function listaDeTextos(documento: Documento, ruta: string): string[] {
  return lista(documento, ruta).map((elemento, indice) => {
    if (typeof elemento !== 'string' || elemento.trim() === '') {
      throw new Error(
        `Se esperaba texto en ${describir(documento, `${ruta}.${indice}`)} y llego: ${JSON.stringify(elemento)}`
      );
    }
    return elemento.trim();
  });
}

/** Accesor sobre un elemento suelto de una lista ya extraida. */
export function campoDeElemento(
  elemento: unknown,
  clave: string,
  contexto: string
): unknown {
  if (elemento === null || typeof elemento !== 'object' || Array.isArray(elemento)) {
    throw new Error(
      `Se esperaba un objeto en ${contexto} y llego: ${JSON.stringify(elemento)}`
    );
  }

  return (elemento as Record<string, unknown>)[clave];
}

export function textoDeElemento(
  elemento: unknown,
  clave: string,
  contexto: string
): string {
  const valor = campoDeElemento(elemento, clave, contexto);

  if (typeof valor !== 'string' || valor.trim() === '') {
    throw new Error(
      `Se esperaba texto no vacio en ${contexto}.${clave} y llego: ${JSON.stringify(valor)}`
    );
  }

  return valor.trim();
}

export function textoOpcionalDeElemento(
  elemento: unknown,
  clave: string,
  contexto: string
): string | null {
  const valor = campoDeElemento(elemento, clave, contexto);

  if (valor === null || valor === undefined) return null;

  if (typeof valor !== 'string') {
    throw new Error(
      `Se esperaba texto o null en ${contexto}.${clave} y llego: ${JSON.stringify(valor)}`
    );
  }

  const limpio = valor.trim();
  return limpio === '' ? null : limpio;
}

export function numeroDeElemento(
  elemento: unknown,
  clave: string,
  contexto: string
): number {
  const valor = campoDeElemento(elemento, clave, contexto);
  const numero = typeof valor === 'string' ? Number(valor) : valor;

  if (typeof numero !== 'number' || !Number.isFinite(numero)) {
    throw new Error(
      `Se esperaba un numero en ${contexto}.${clave} y llego: ${JSON.stringify(valor)}`
    );
  }

  return numero;
}

export function booleanoDeElemento(
  elemento: unknown,
  clave: string,
  contexto: string,
  porDefecto: boolean
): boolean {
  const valor = campoDeElemento(elemento, clave, contexto);

  if (valor === null || valor === undefined) return porDefecto;

  if (typeof valor !== 'boolean') {
    throw new Error(
      `Se esperaba true/false en ${contexto}.${clave} y llego: ${JSON.stringify(valor)}`
    );
  }

  return valor;
}

export function listaDeTextosDeElemento(
  elemento: unknown,
  clave: string,
  contexto: string
): string[] {
  const valor = campoDeElemento(elemento, clave, contexto);

  if (!Array.isArray(valor)) {
    throw new Error(
      `Se esperaba una lista en ${contexto}.${clave} y llego: ${JSON.stringify(valor)}`
    );
  }

  return valor.map((item, indice) => {
    if (typeof item !== 'string' || item.trim() === '') {
      throw new Error(
        `Se esperaba texto en ${contexto}.${clave}[${indice}] y llego: ${JSON.stringify(item)}`
      );
    }
    return item.trim();
  });
}

/**
 * Convierte `"2024-08"` o `"2024-08-15"` en la fecha del PRIMER dia del mes en
 * UTC. Las columnas son `@db.Date`, asi que no interviene la zona horaria.
 */
export function primerDiaDelMes(valor: string, contexto: string): Date {
  const coincidencia = /^(\d{4})-(\d{2})/.exec(valor.trim());

  if (!coincidencia) {
    throw new Error(
      `Se esperaba una fecha "YYYY-MM" en ${contexto} y llego: ${JSON.stringify(valor)}`
    );
  }

  const anio = Number(coincidencia[1]);
  const mes = Number(coincidencia[2]);

  return new Date(Date.UTC(anio, mes - 1, 1));
}

/** Ultimo dia del mes indicado, en UTC. */
export function ultimoDiaDelMes(valor: string, contexto: string): Date {
  const inicio = primerDiaDelMes(valor, contexto);
  return new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + 1, 0));
}
