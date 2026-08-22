import { Globe, Mail, MessageCircle } from 'lucide-react';
import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';

/**
 * Enlaces a redes sociales.
 *
 * Los iconos de marca (LinkedIn, GitHub, X, Instagram, YouTube) van como SVG
 * inline: `lucide-react` los retiró en la v1 y no se puede depender de ellos.
 * Son trazos de una línea, coherentes con el resto del set, y NO añaden red.
 *
 * Todos los iconos son decorativos (`aria-hidden`): el nombre accesible del
 * enlace lo da el texto visible, o el `sr-only` cuando el enlace es solo icono.
 */

export type EnlaceSocial = {
  id: string;
  platform:
    | 'LINKEDIN'
    | 'GITHUB'
    | 'EMAIL'
    | 'WHATSAPP'
    | 'X'
    | 'INSTAGRAM'
    | 'YOUTUBE'
    | 'WEBSITE'
    | 'OTHER';
  label: string;
  url: string;
  handle: string | null;
};

type IconoProps = SVGProps<SVGSVGElement>;

const BASE_SVG = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
};

function IconoLinkedIn(props: IconoProps) {
  return (
    <svg {...BASE_SVG} {...props}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <path d="M2 9h4v12H2z" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function IconoGitHub(props: IconoProps) {
  return (
    <svg {...BASE_SVG} {...props}>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function IconoX(props: IconoProps) {
  return (
    <svg {...BASE_SVG} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 8l8 8M16 8l-8 8" />
    </svg>
  );
}

function IconoInstagram(props: IconoProps) {
  return (
    <svg {...BASE_SVG} {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

function IconoYouTube(props: IconoProps) {
  return (
    <svg {...BASE_SVG} {...props}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

const ICONOS: Record<EnlaceSocial['platform'], (props: IconoProps) => React.ReactNode> = {
  LINKEDIN: IconoLinkedIn,
  GITHUB: IconoGitHub,
  EMAIL: (props) => <Mail {...props} aria-hidden="true" />,
  WHATSAPP: (props) => <MessageCircle {...props} aria-hidden="true" />,
  X: IconoX,
  INSTAGRAM: IconoInstagram,
  YOUTUBE: IconoYouTube,
  WEBSITE: (props) => <Globe {...props} aria-hidden="true" />,
  OTHER: (props) => <Globe {...props} aria-hidden="true" />,
};

/** Fila compacta de iconos. Cada enlace lleva su nombre accesible en `sr-only`. */
export function IconosSociales({
  enlaces,
  className,
}: {
  enlaces: EnlaceSocial[];
  className?: string;
}) {
  if (enlaces.length === 0) return null;

  return (
    <ul aria-label="Redes sociales" className={cn('flex items-center gap-2', className)}>
      {enlaces.map((enlace) => {
        const Icono = ICONOS[enlace.platform];
        return (
          <li key={enlace.id}>
            <a
              href={enlace.url}
              target="_blank"
              rel="noreferrer noopener me"
              className="inline-flex size-10 items-center justify-center rounded-sm border border-edge text-muted transition-colors hover:border-ice hover:text-ice-bright"
            >
              <Icono className="size-4.5" />
              <span className="sr-only">
                {enlace.label} (se abre en una pestaña nueva)
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** Lista extendida con etiqueta y handle. Se usa en la página de contacto. */
export function ListaSocial({
  enlaces,
  className,
}: {
  enlaces: EnlaceSocial[];
  className?: string;
}) {
  if (enlaces.length === 0) return null;

  return (
    <ul aria-label="Redes sociales" className={cn('flex flex-col', className)}>
      {enlaces.map((enlace) => {
        const Icono = ICONOS[enlace.platform];
        return (
          <li key={enlace.id} className="border-b border-hairline last:border-b-0">
            <a
              href={enlace.url}
              target="_blank"
              rel="noreferrer noopener me"
              className="group flex items-center gap-4 py-4 transition-colors"
            >
              <Icono className="size-5 shrink-0 text-ice transition-colors group-hover:text-ice-bright" />
              <span className="min-w-0 flex-1">
                <span className="block font-sans text-sm font-medium text-parchment">
                  {enlace.label}
                </span>
                <span className="block truncate font-mono text-xs text-faint">
                  {enlace.handle ?? enlace.url.replace(/^https?:\/\//, '')}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="text-ice transition-transform group-hover:translate-x-1"
              >
                &rarr;
              </span>
              <span className="sr-only">(se abre en una pestaña nueva)</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
