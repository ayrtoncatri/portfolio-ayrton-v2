import type { Metadata } from 'next';
import { MediaManager } from '@/components/admin/forms/media-manager';
import { contarReferenciasDeMedio, getMedios } from '@/server/queries/media';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Medios',
  robots: { index: false, follow: false },
};

export default async function AdminMediosPage() {
  const medios = await getMedios();

  // Se cuenta cuantas entidades referencian cada archivo ANTES de ofrecer el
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
    <div className="flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Medios</h1>
        <p className="text-sm text-parchment/60">
          Imagenes y documentos del sitio. Antes de borrar se indica en cuantos lugares se
          usa cada archivo.
        </p>
      </header>

      <MediaManager medios={conReferencias} />
    </div>
  );
}
