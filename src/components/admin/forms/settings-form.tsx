'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useFieldArray, useForm, type Path } from 'react-hook-form';
import type { z } from 'zod';
import { siteSettingsSchema } from '@/lib/schemas/site-settings';
import { guardarConfiguracionDelSitio } from '@/server/actions/site-settings';
import type { SiteSettingsParaPanel } from '@/server/queries/site-settings';
import { Boton } from '../boton';
import { CampoArea, CampoCheckbox, CampoTexto, Fieldset } from '../campos';
import { SelectorDeCv } from '../selector-de-cv';
import { SelectorDeImagen, type ImagenActual } from '../selector-de-imagen';
import { useAvisoDeErrores } from '../errores-de-formulario';
import { useAccion } from '../usar-accion';

type Entrada = z.input<typeof siteSettingsSchema>;
type Salida = z.output<typeof siteSettingsSchema>;

function valoresIniciales(settings: SiteSettingsParaPanel): Entrada {
  return {
    siteName: settings?.siteName ?? '',
    defaultTitle: settings?.defaultTitle ?? '',
    titleTemplate: settings?.titleTemplate ?? '%s | Ayrton Catri',
    defaultDescription: settings?.defaultDescription ?? '',
    keywords: settings?.keywords ?? [],
    canonicalUrl: settings?.canonicalUrl ?? '',
    locale: settings?.locale ?? 'es-CL',
    ogImageId: settings?.ogImageId ?? '',
    faviconId: settings?.faviconId ?? '',
    cvAssetId: settings?.cvAssetId ?? '',
    cvLabel: settings?.cvLabel ?? 'Descargar CV',
    themeColor: settings?.themeColor ?? '#0B1220',
    accentCool: settings?.accentCool ?? '#7FA8C9',
    accentWarm: settings?.accentWarm ?? '#E8E2D5',
    analyticsProvider: settings?.analyticsProvider ?? '',
    analyticsId: settings?.analyticsId ?? '',
    maintenanceMode: settings?.maintenanceMode ?? false,
    navLinks:
      settings?.navLinks.map((enlace) => ({
        id: enlace.id,
        label: enlace.label,
        href: enlace.href,
        isVisible: enlace.isVisible,
        opensInNewTab: enlace.opensInNewTab,
      })) ?? [],
  };
}

export function SettingsForm({ settings }: { settings: SiteSettingsParaPanel }) {
  const { pendiente, ejecutar } = useAccion();
  const avisarDeErrores = useAvisoDeErrores();
  const [og, setOg] = useState<ImagenActual>(
    settings?.ogImage
      ? {
          id: settings.ogImage.id,
          url: settings.ogImage.url,
          alt: settings.ogImage.alt,
          width: settings.ogImage.width,
          height: settings.ogImage.height,
        }
      : null
  );
  const [favicon, setFavicon] = useState<ImagenActual>(
    settings?.favicon
      ? {
          id: settings.favicon.id,
          url: settings.favicon.url,
          alt: settings.favicon.alt,
          width: settings.favicon.width,
          height: settings.favicon.height,
        }
      : null
  );

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors },
  } = useForm<Entrada, unknown, Salida>({
    resolver: zodResolver(siteSettingsSchema),
    defaultValues: valoresIniciales(settings),
  });

  const enlaces = useFieldArray({ control, name: 'navLinks' });
  const keywordsIniciales = getValues('keywords') ?? [];

  /** Se envia el valor crudo: el servidor revalida con el mismo esquema Zod. */
  async function enviar() {
    await ejecutar(() => guardarConfiguracionDelSitio(getValues()), {
      asignarError: (campo, mensaje) =>
        setError(campo as Path<Entrada>, { type: 'server', message: mensaje }),
    });
  }

  return (
    <form
      onSubmit={handleSubmit(enviar, avisarDeErrores)}
      className="flex flex-col gap-6"
      noValidate
    >
      <Fieldset titulo="Identidad y SEO">
        <CampoTexto
          id="siteName"
          etiqueta="Nombre del sitio"
          required
          error={errors.siteName}
          {...register('siteName')}
        />
        <CampoTexto
          id="defaultTitle"
          etiqueta="Título por defecto"
          ayuda="Máximo 70 caracteres para que se vea completo en Google."
          required
          error={errors.defaultTitle}
          {...register('defaultTitle')}
        />
        <CampoTexto
          id="titleTemplate"
          etiqueta="Plantilla de título"
          ayuda="Debe incluir %s, que se reemplaza por el título de cada página."
          required
          error={errors.titleTemplate}
          {...register('titleTemplate')}
        />
        <CampoArea
          id="defaultDescription"
          etiqueta="Descripción por defecto"
          ayuda="Entre 50 y 160 caracteres."
          rows={3}
          required
          error={errors.defaultDescription}
          {...register('defaultDescription')}
        />
        <CampoArea
          id="keywords"
          etiqueta="Palabras clave"
          ayuda="Una por línea, hasta 20."
          rows={4}
          defaultValue={keywordsIniciales.join('\n')}
          onChange={(evento) =>
            setValue(
              'keywords',
              evento.target.value
                .split('\n')
                .map((linea) => linea.trim())
                .filter((linea) => linea.length > 0),
              { shouldDirty: true }
            )
          }
        />
        <CampoTexto
          id="canonicalUrl"
          etiqueta="URL canónica del sitio"
          ayuda="URL completa con https://, sin barra final."
          required
          error={errors.canonicalUrl}
          {...register('canonicalUrl')}
        />
        <CampoTexto
          id="locale"
          etiqueta="Idioma"
          ayuda="Formato es-CL."
          required
          error={errors.locale}
          {...register('locale')}
        />
      </Fieldset>

      <Fieldset titulo="Imágenes del sitio">
        <SelectorDeImagen
          etiqueta="Imagen para compartir (og:image)"
          ayuda="1200×630 px. Es la previsualización en LinkedIn y WhatsApp."
          folder="seo"
          imagenActual={og}
          onCambio={(mediaId, nueva) => {
            setOg(nueva);
            setValue('ogImageId', mediaId ?? '', { shouldDirty: true });
          }}
        />
        <input type="hidden" {...register('ogImageId')} />

        <SelectorDeImagen
          etiqueta="Favicon"
          folder="seo"
          imagenActual={favicon}
          onCambio={(mediaId, nueva) => {
            setFavicon(nueva);
            setValue('faviconId', mediaId ?? '', { shouldDirty: true });
          }}
        />
        <input type="hidden" {...register('faviconId')} />
      </Fieldset>

      <Fieldset
        titulo="CV descargable"
        descripcion="El botón del hero apunta a /api/cv, que siempre resuelve al PDF vigente. Reemplazarlo aquí no obliga a tocar ningún enlace."
      >
        <SelectorDeCv
          cvActual={
            settings?.cvAsset
              ? { id: settings.cvAsset.id, url: settings.cvAsset.url }
              : null
          }
          actualizadoEn={
            settings?.cvUpdatedAt ? settings.cvUpdatedAt.toISOString() : null
          }
        />
        <input type="hidden" {...register('cvAssetId')} />
        <CampoTexto
          id="cvLabel"
          etiqueta="Texto del botón de descarga"
          required
          error={errors.cvLabel}
          {...register('cvLabel')}
        />
      </Fieldset>

      <Fieldset titulo="Tema" descripcion="Colores en formato hexadecimal de 6 dígitos.">
        <div className="grid gap-3 sm:grid-cols-3">
          <CampoTexto
            id="themeColor"
            etiqueta="Color base"
            error={errors.themeColor}
            {...register('themeColor')}
          />
          <CampoTexto
            id="accentCool"
            etiqueta="Acento frío"
            error={errors.accentCool}
            {...register('accentCool')}
          />
          <CampoTexto
            id="accentWarm"
            etiqueta="Acento cálido"
            error={errors.accentWarm}
            {...register('accentWarm')}
          />
        </div>
      </Fieldset>

      <Fieldset titulo="Navegación" descripcion="Hasta 12 enlaces, en este orden.">
        {enlaces.fields.map((campo, indice) => (
          <div
            key={campo.id}
            className="flex flex-col gap-3 rounded-md border border-edge p-3"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <CampoTexto
                id={`nav-label-${indice}`}
                etiqueta="Texto"
                required
                error={errors.navLinks?.[indice]?.label}
                {...register(`navLinks.${indice}.label`)}
              />
              <CampoTexto
                id={`nav-href-${indice}`}
                etiqueta="Enlace"
                required
                error={errors.navLinks?.[indice]?.href}
                {...register(`navLinks.${indice}.href`)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <CampoCheckbox
                id={`nav-visible-${indice}`}
                etiqueta="Visible"
                {...register(`navLinks.${indice}.isVisible`)}
              />
              <CampoCheckbox
                id={`nav-blank-${indice}`}
                etiqueta="Abrir en pestaña nueva"
                {...register(`navLinks.${indice}.opensInNewTab`)}
              />
              <Boton variante="peligro" onClick={() => enlaces.remove(indice)}>
                Quitar
              </Boton>
            </div>
          </div>
        ))}

        <Boton
          variante="secundario"
          disabled={enlaces.fields.length >= 12}
          onClick={() =>
            enlaces.append({
              label: '',
              href: '/',
              isVisible: true,
              opensInNewTab: false,
            })
          }
        >
          Agregar enlace
        </Boton>
      </Fieldset>

      <Fieldset titulo="Analítica y mantenimiento">
        <div className="grid gap-3 sm:grid-cols-2">
          <CampoTexto
            id="analyticsProvider"
            etiqueta="Proveedor (opcional)"
            error={errors.analyticsProvider}
            {...register('analyticsProvider')}
          />
          <CampoTexto
            id="analyticsId"
            etiqueta="Identificador (opcional)"
            error={errors.analyticsId}
            {...register('analyticsId')}
          />
        </div>
        <CampoCheckbox
          id="maintenanceMode"
          etiqueta="Modo mantenimiento (el sitio deja de indexarse)"
          {...register('maintenanceMode')}
        />
      </Fieldset>

      <div>
        <Boton type="submit" cargando={pendiente}>
          Guardar configuración
        </Boton>
      </div>
    </form>
  );
}
