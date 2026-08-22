import type { Metadata } from 'next';
import { MediaManager } from '@/components/admin/forms/media-manager';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { contarReferenciasDeMedio, getMedios } from '@/server/queries/media';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Medios',
  robots: { index: false, follow: false },
};

export default async function AdminMediosPage() {
  const medios = await getMedios();

  // Se cuenta cuántas entidades referencian cada archivo ANTES de ofrecer el
  // borrado (docs/data-model.md §10, punto 8). Con este volumen (decenas de
  // filas) el costo es irrelevante frente al riesgo de borrar a ciegas.
  const conReferencias = await Promise.all(
    medios.map(async (medio) => ({
      id: medio.id,
      url: medio.url,
      kind: medio.kind,
      mimeType: medio.mimeType,
      bytes: medio.bytes,
      alt: medio.alt,
      title: medio.title,
      folder: medio.folder,
      provider: medio.provider,
      referencias: (await contarReferenciasDeMedio(medio.id)).total,
    }))
  );

  return (
    <ContenedorDePagina ancho="completo">
      <CabeceraDePagina
        titulo="Medios"
        descripcion="Imágenes y documentos del sitio. Antes de borrar se indica en cuántos lugares se usa cada archivo."
      />
      <MediaManager medios={conReferencias} />
    </ContenedorDePagina>
  );
}
