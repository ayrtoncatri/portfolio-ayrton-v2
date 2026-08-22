import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { FONT_VARIABLES } from '@/lib/fonts';
import { getSiteSettings } from '@/server/queries/site-settings';
import './globals.css';

/**
 * Layout raíz. Los metadatos salen de `SiteSettings`, que el dueño edita desde
 * el panel: cambiar el título o la descripción no exige tocar código (§5).
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();

  if (!settings) {
    // La base todavia no esta sembrada. No se inventan valores: se informa.
    return {
      title: 'Portfolio Ayrton Catri',
      description:
        'Sitio sin configurar. Ejecuta `pnpm db:seed` para cargar el contenido inicial.',
    };
  }

  return {
    metadataBase: new URL(settings.canonicalUrl),
    title: {
      default: settings.defaultTitle,
      template: settings.titleTemplate,
    },
    description: settings.defaultDescription,
    keywords: settings.keywords,
    authors: [{ name: 'Ayrton Catri' }],
    creator: 'Ayrton Catri',
    alternates: { canonical: '/' },
    openGraph: {
      type: 'website',
      siteName: settings.siteName,
      title: settings.defaultTitle,
      description: settings.defaultDescription,
      locale: settings.locale.replace('-', '_'),
      url: settings.canonicalUrl,
      images: settings.ogImage
        ? [
            {
              url: settings.ogImage.url,
              width: settings.ogImage.width ?? 1200,
              height: settings.ogImage.height ?? 630,
              alt: settings.ogImage.alt ?? settings.siteName,
            },
          ]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.defaultTitle,
      description: settings.defaultDescription,
      images: settings.ogImage ? [settings.ogImage.url] : undefined,
    },
    icons: settings.favicon ? { icon: settings.favicon.url } : undefined,
    robots: settings.maintenanceMode ? { index: false, follow: false } : undefined,
  };
}

export async function generateViewport(): Promise<Viewport> {
  const settings = await getSiteSettings();

  return {
    width: 'device-width',
    initialScale: 1,
    // A diferencia del sitio actual, NO se bloquea el zoom: `maximumScale: 1`
    // y `userScalable: false` incumplen WCAG 1.4.4 (§6 del brief).
    themeColor: settings?.themeColor ?? '#0B1220',
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <html lang={settings?.locale ?? 'es-CL'} className={FONT_VARIABLES}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
