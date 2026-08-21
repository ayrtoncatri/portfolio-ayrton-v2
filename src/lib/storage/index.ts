import { crearDriverCloudinary } from './cloudinary';
import { crearDriverLocal } from './local';
import {
  ErrorDeConfiguracionDeStorage,
  PROVIDER_A_ENUM,
  type StorageAdapter,
  type StorageProviderName,
} from './types';
import { crearDriverVercelBlob } from './vercel-blob';

/**
 * Fabrica UNICA del adaptador de storage (docs/data-model.md §8).
 *
 * Es el unico archivo del proyecto que lee `STORAGE_DRIVER`. El codigo de
 * negocio llama `getStorageAdapter()` y nunca importa un driver concreto.
 *
 * La validacion es temprana y ruidosa: si falta una variable del driver elegido
 * se lanza `ErrorDeConfiguracionDeStorage` al construir el adaptador, no a
 * mitad de una subida (§6 del brief: sin fallos silenciosos).
 */

const DRIVERS_VALIDOS: readonly StorageProviderName[] = [
  'local',
  'vercel-blob',
  'cloudinary',
];

/** Cache por driver: construir el adaptador reconfigura SDKs, no hace falta repetirlo. */
const cache = new Map<StorageProviderName, StorageAdapter>();

function leerDriverConfigurado(): StorageProviderName {
  const valor = (process.env.STORAGE_DRIVER ?? 'local').trim().toLowerCase();

  if (!(DRIVERS_VALIDOS as readonly string[]).includes(valor)) {
    throw new ErrorDeConfiguracionDeStorage(
      `STORAGE_DRIVER="${valor}" no es un valor valido. ` +
        `Usa uno de: ${DRIVERS_VALIDOS.join(', ')}.`
    );
  }

  return valor as StorageProviderName;
}

export function getStorageAdapter(): StorageAdapter {
  const driver = leerDriverConfigurado();

  if (driver === 'local' && process.env.NODE_ENV === 'production') {
    // El filesystem de Vercel es efimero: lo que se sube se pierde al
    // siguiente despliegue o incluso entre invocaciones (docs/data-model.md §8).
    throw new ErrorDeConfiguracionDeStorage(
      'STORAGE_DRIVER="local" no puede usarse en produccion: el filesystem es efimero. ' +
        'Configura STORAGE_DRIVER="cloudinary" o "vercel-blob" con sus credenciales.'
    );
  }

  const enCache = cache.get(driver);
  if (enCache) return enCache;

  const adaptador =
    driver === 'local'
      ? crearDriverLocal()
      : driver === 'vercel-blob'
        ? crearDriverVercelBlob()
        : crearDriverCloudinary();

  cache.set(driver, adaptador);
  return adaptador;
}

/** Valor del enum `StorageProvider` de Prisma para el driver activo. */
export function proveedorActivoComoEnum(): 'LOCAL' | 'VERCEL_BLOB' | 'CLOUDINARY' {
  return PROVIDER_A_ENUM[getStorageAdapter().provider];
}

export {
  ErrorDeConfiguracionDeStorage,
  PROVIDER_A_ENUM,
  type StorageAdapter,
  type StorageProviderName,
};
export type { PutObjectInput, StoredObject } from './types';
