import {
  Briefcase,
  FileText,
  FolderKanban,
  ImageIcon,
  MailOpen,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { CabeceraDePagina, ContenedorDePagina } from '@/components/admin/pagina';
import { GRUPOS } from '@/components/admin/navegacion';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardHeaderText,
  CardTitle,
} from '@/components/ui/card';
import { prisma } from '@/lib/db';

/**
 * Inicio del panel: un vistazo al estado real del contenido.
 *
 * Nada de datos falsos ni de métricas decorativas. Cada tarjeta responde a una
 * pregunta que el dueño se hace de verdad ("¿cuántos proyectos están
 * publicados?", "¿tengo mensajes sin leer?") y cada aviso señala algo que hoy
 * está roto de cara al visitante.
 */
export const dynamic = 'force-dynamic';

type Metrica = {
  titulo: string;
  valor: string;
  detalle: string;
  icono: LucideIcon;
  href: string;
  destacado?: boolean;
};

export default async function PanelInicio() {
  const [
    experiencias,
    experienciasPublicadas,
    proyectos,
    proyectosPublicados,
    proyectosSinPortada,
    categorias,
    skills,
    medios,
    mensajesSinLeer,
    mensajesTotales,
    settings,
  ] = await Promise.all([
    prisma.experience.count(),
    prisma.experience.count({ where: { isPublished: true } }),
    prisma.project.count(),
    prisma.project.count({ where: { isPublished: true } }),
    prisma.project.count({ where: { isPublished: true, coverImageId: null } }),
    prisma.skillCategory.count(),
    prisma.skill.count(),
    prisma.mediaAsset.count(),
    prisma.contactMessage.count({ where: { isRead: false, isArchived: false } }),
    prisma.contactMessage.count({ where: { isArchived: false } }),
    prisma.siteSettings.findFirst({
      select: { cvAssetId: true, ogImageId: true, maintenanceMode: true },
    }),
  ]);

  const metricas: Metrica[] = [
    {
      titulo: 'Experiencia',
      valor: String(experienciasPublicadas),
      detalle: `de ${experiencias} cargadas`,
      icono: Briefcase,
      href: '/admin/experiencia',
    },
    {
      titulo: 'Proyectos',
      valor: String(proyectosPublicados),
      detalle: `de ${proyectos} cargados`,
      icono: FolderKanban,
      href: '/admin/proyectos',
    },
    {
      titulo: 'Skills',
      valor: String(skills),
      detalle: `en ${categorias} ${categorias === 1 ? 'categoría' : 'categorías'}`,
      icono: Wrench,
      href: '/admin/skills',
    },
    {
      titulo: 'Archivos',
      valor: String(medios),
      detalle: 'imágenes y documentos',
      icono: ImageIcon,
      href: '/admin/medios',
    },
    {
      titulo: 'Mensajes sin leer',
      valor: String(mensajesSinLeer),
      detalle: `de ${mensajesTotales} en la bandeja`,
      icono: MailOpen,
      href: '/admin/mensajes',
      destacado: mensajesSinLeer > 0,
    },
  ];

  const avisos: { variante: 'warning' | 'danger'; titulo: string; texto: string }[] = [];

  if (settings?.maintenanceMode) {
    avisos.push({
      variante: 'danger',
      titulo: 'El sitio está en modo mantenimiento',
      texto:
        'Se está enviando `noindex` a los buscadores. Desactívalo en Configuración cuando el sitio vuelva a ser público.',
    });
  }

  if (!settings?.cvAssetId) {
    avisos.push({
      variante: 'warning',
      titulo: 'No hay CV cargado',
      texto:
        'El botón de descarga del hero y del pie apunta a /api/cv, que hoy devuelve 404. Súbelo en Configuración.',
    });
  }

  if (!settings?.ogImageId) {
    avisos.push({
      variante: 'warning',
      titulo: 'Falta la imagen para compartir (og:image)',
      texto:
        'Los enlaces al sitio en LinkedIn y WhatsApp saldrán sin previsualización. Se sube en Configuración.',
    });
  }

  if (proyectosSinPortada > 0) {
    avisos.push({
      variante: 'warning',
      titulo:
        proyectosSinPortada === 1
          ? '1 proyecto publicado sin portada'
          : `${proyectosSinPortada} proyectos publicados sin portada`,
      texto:
        'El sitio los muestra con una placa tipográfica en vez de una imagen. Funciona, pero una captura real convierte mucho mejor.',
    });
  }

  return (
    <ContenedorDePagina ancho="completo">
      <CabeceraDePagina
        titulo="Panel de administración"
        descripcion="Todo lo que edites aquí se refleja en el sitio público sin volver a desplegar."
      />

      <section aria-labelledby="resumen" className="flex flex-col gap-3">
        <h2
          id="resumen"
          className="font-sans text-[0.6875rem] font-semibold tracking-[0.14em] text-faint uppercase"
        >
          Estado del contenido
        </h2>

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {metricas.map((metrica) => {
            const Icono = metrica.icono;

            return (
              <li key={metrica.titulo}>
                <Link
                  href={metrica.href}
                  className="flex h-full flex-col gap-3 rounded-md border border-edge bg-surface p-4 transition-colors hover:border-edge-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-sans text-xs font-medium text-muted">
                      {metrica.titulo}
                    </span>
                    <Icono
                      aria-hidden="true"
                      className={
                        metrica.destacado ? 'size-4 text-ember' : 'size-4 text-faint'
                      }
                    />
                  </span>

                  <span className="flex items-baseline gap-2">
                    <span className="font-display text-2xl leading-none font-semibold text-parchment">
                      {metrica.valor}
                    </span>
                    <span className="font-sans text-xs text-faint">
                      {metrica.detalle}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {avisos.length > 0 ? (
        <section aria-labelledby="avisos" className="flex flex-col gap-3">
          <h2
            id="avisos"
            className="flex items-center gap-2 font-sans text-[0.6875rem] font-semibold tracking-[0.14em] text-faint uppercase"
          >
            Pendientes
            <Badge variant="warning">{avisos.length}</Badge>
          </h2>

          <ul className="flex flex-col gap-2">
            {avisos.map((aviso) => (
              <li key={aviso.titulo}>
                <Alert variant={aviso.variante} title={aviso.titulo}>
                  {aviso.texto}
                </Alert>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <Alert variant="success" title="No hay nada pendiente">
          El CV, la imagen para compartir y las portadas de los proyectos publicados están
          en su sitio.
        </Alert>
      )}

      <section aria-labelledby="secciones" className="flex flex-col gap-3">
        <h2
          id="secciones"
          className="font-sans text-[0.6875rem] font-semibold tracking-[0.14em] text-faint uppercase"
        >
          Qué se edita en cada sección
        </h2>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {GRUPOS.flatMap((grupo) => grupo.secciones)
            .filter((seccion) => seccion.href !== '/admin/cuenta')
            .map((seccion) => {
              const Icono = seccion.icono;

              return (
                <Card
                  key={seccion.href}
                  className="relative transition-colors hover:border-edge-strong"
                >
                  <CardHeader className="border-b-0 pb-0">
                    <CardHeaderText>
                      <CardTitle>
                        <Link
                          href={seccion.href}
                          className="rounded-sm after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ice-bright"
                        >
                          {seccion.texto}
                        </Link>
                      </CardTitle>
                    </CardHeaderText>
                    <Icono aria-hidden="true" className="size-4 shrink-0 text-faint" />
                  </CardHeader>
                  <CardContent className="pt-2">
                    <p className="text-xs leading-relaxed text-faint text-pretty">
                      {seccion.descripcion}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
        </div>
      </section>

      <p className="flex items-center gap-2 text-xs text-faint">
        <FileText aria-hidden="true" className="size-3.5" />
        Los cambios se publican al guardar: no hace falta volver a desplegar el sitio.
      </p>
    </ContenedorDePagina>
  );
}
