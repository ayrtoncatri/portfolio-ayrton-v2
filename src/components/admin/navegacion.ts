import {
  Archive,
  Briefcase,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  Settings,
  Sparkles,
  UserCog,
  UserRound,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

/**
 * Mapa de navegación del panel.
 *
 * Vive en un módulo sin JSX para que lo puedan importar tanto la barra lateral
 * (Client Component) como la cabecera, sin duplicar la lista ni arrastrar React
 * a un sitio donde no hace falta.
 *
 * Los grupos no son decoración: separan lo que el dueño edita a diario
 * (contenido) de lo que toca una vez al año (configuración del sitio), que es
 * la diferencia entre encontrar algo y buscarlo.
 */

export type SeccionDelPanel = {
  href: string;
  texto: string;
  icono: LucideIcon;
  /** Descripción corta que se usa como subtítulo de la página. */
  descripcion: string;
};

export type GrupoDelPanel = {
  titulo: string;
  secciones: SeccionDelPanel[];
};

export const INICIO: SeccionDelPanel = {
  href: '/admin',
  texto: 'Inicio',
  icono: LayoutDashboard,
  descripcion: 'Estado del contenido y accesos rápidos.',
};

export const GRUPOS: GrupoDelPanel[] = [
  {
    titulo: 'Contenido',
    secciones: [
      {
        href: '/admin/hero',
        texto: 'Hero',
        icono: Sparkles,
        descripcion:
          'Lo primero que ve quien entra: título, subtítulo, ubicación, fondo y botones.',
      },
      {
        href: '/admin/sobre-mi',
        texto: 'Sobre Mí',
        icono: UserRound,
        descripcion: 'Texto largo en Markdown, foto de perfil, fortalezas y formación.',
      },
      {
        href: '/admin/experiencia',
        texto: 'Experiencia',
        icono: Briefcase,
        descripcion: 'Lista ordenable. El orden de aquí es el del sitio público.',
      },
      {
        href: '/admin/proyectos',
        texto: 'Proyectos',
        icono: FolderKanban,
        descripcion: 'Lista ordenable. Los destacados aparecen además en la portada.',
      },
      {
        href: '/admin/skills',
        texto: 'Skills',
        icono: Wrench,
        descripcion: 'Categorías y habilidades, ambas ordenables.',
      },
    ],
  },
  {
    titulo: 'Comunicación',
    secciones: [
      {
        href: '/admin/contacto',
        texto: 'Contacto',
        icono: Mail,
        descripcion: 'Correo, redes, disponibilidad y formulario público.',
      },
      {
        href: '/admin/mensajes',
        texto: 'Mensajes',
        icono: Archive,
        descripcion: 'Bandeja de entrada del formulario de contacto.',
      },
    ],
  },
  {
    titulo: 'Sitio',
    secciones: [
      {
        href: '/admin/configuracion',
        texto: 'Configuración',
        icono: Settings,
        descripcion: 'Metadatos SEO, imágenes sociales, tema, navegación y CV.',
      },
      {
        href: '/admin/medios',
        texto: 'Medios',
        icono: ImageIcon,
        descripcion: 'Imágenes y documentos, con el recuento de usos de cada archivo.',
      },
      {
        href: '/admin/cuenta',
        texto: 'Mi cuenta',
        icono: UserCog,
        descripcion: 'Sesión y contraseña de administrador.',
      },
    ],
  },
];

/** Todas las secciones en una sola lista, incluido Inicio. */
export const TODAS_LAS_SECCIONES: SeccionDelPanel[] = [
  INICIO,
  ...GRUPOS.flatMap((grupo) => grupo.secciones),
];

/**
 * Sección activa para una ruta. Se toma la coincidencia MÁS LARGA para que
 * `/admin/proyectos/nuevo` resuelva a Proyectos y no a Inicio.
 */
export function seccionActiva(pathname: string): SeccionDelPanel | null {
  let mejor: SeccionDelPanel | null = null;

  for (const seccion of TODAS_LAS_SECCIONES) {
    const coincide = pathname === seccion.href || pathname.startsWith(`${seccion.href}/`);
    if (coincide && (!mejor || seccion.href.length > mejor.href.length)) {
      mejor = seccion;
    }
  }

  return mejor;
}
