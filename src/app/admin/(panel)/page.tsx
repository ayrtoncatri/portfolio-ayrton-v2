import Link from 'next/link';
import { prisma } from '@/lib/db';

/**
 * Inicio del panel: un vistazo al estado real del contenido.
 * Nada de datos falsos: si algo esta vacio, se dice.
 */
export const dynamic = 'force-dynamic';

const ATAJOS = [
  { href: '/admin/hero', texto: 'Editar el hero' },
  { href: '/admin/experiencia', texto: 'Gestionar experiencia' },
  { href: '/admin/proyectos', texto: 'Gestionar proyectos' },
  { href: '/admin/configuracion', texto: 'SEO, tema y CV' },
] as const;

export default async function PanelInicio() {
  const [
    experiencias,
    proyectos,
    proyectosPublicados,
    categorias,
    skills,
    medios,
    mensajesSinLeer,
    settings,
  ] = await Promise.all([
    prisma.experience.count(),
    prisma.project.count(),
    prisma.project.count({ where: { isPublished: true } }),
    prisma.skillCategory.count(),
    prisma.skill.count(),
    prisma.mediaAsset.count(),
    prisma.contactMessage.count({ where: { isRead: false, isArchived: false } }),
    prisma.siteSettings.findFirst({ select: { cvAssetId: true, ogImageId: true } }),
  ]);

  const tarjetas = [
    { titulo: 'Experiencias', valor: experiencias },
    { titulo: 'Proyectos', valor: `${proyectosPublicados} / ${proyectos} publicados` },
    { titulo: 'Skills', valor: `${skills} en ${categorias} categorías` },
    { titulo: 'Archivos', valor: medios },
    { titulo: 'Mensajes sin leer', valor: mensajesSinLeer },
  ];

  const avisos = [
    settings?.cvAssetId
      ? null
      : 'No hay CV cargado: el botón de descarga del hero devolverá 404.',
    settings?.ogImageId
      ? null
      : 'No hay imagen para compartir en redes (og:image). Los enlaces saldrán sin previsualización.',
  ].filter((aviso): aviso is string => aviso !== null);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Panel de administración</h1>
        <p className="text-sm text-parchment/60">
          Todo lo que edites aquí se refleja en el sitio público sin volver a desplegar.
        </p>
      </header>

      <section aria-labelledby="resumen">
        <h2 id="resumen" className="mb-3 text-sm tracking-widest text-ice uppercase">
          Estado del contenido
        </h2>
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {tarjetas.map((tarjeta) => (
            <div
              key={tarjeta.titulo}
              className="rounded-lg border border-white/10 bg-white/[0.03] p-4"
            >
              <dt className="text-xs text-parchment/50">{tarjeta.titulo}</dt>
              <dd className="mt-1 text-lg font-semibold">{tarjeta.valor}</dd>
            </div>
          ))}
        </dl>
      </section>

      {avisos.length > 0 ? (
        <section aria-labelledby="avisos">
          <h2
            id="avisos"
            className="mb-3 text-sm tracking-widest text-amber-200 uppercase"
          >
            Pendientes
          </h2>
          <ul className="flex flex-col gap-2">
            {avisos.map((aviso) => (
              <li
                key={aviso}
                className="rounded-md border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-100"
              >
                {aviso}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="atajos">
        <h2 id="atajos" className="mb-3 text-sm tracking-widest text-ice uppercase">
          Atajos
        </h2>
        <ul className="flex flex-wrap gap-2">
          {ATAJOS.map((atajo) => (
            <li key={atajo.href}>
              <Link
                href={atajo.href}
                className="inline-block rounded-md border border-white/20 px-3 py-2 text-sm hover:bg-white/10"
              >
                {atajo.texto}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
