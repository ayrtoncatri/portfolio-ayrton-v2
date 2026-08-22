'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useForm, type Path } from 'react-hook-form';
import type { z } from 'zod';
import { contactMessageSchema } from '@/lib/schemas/contact';
import { enviarFormularioDeContacto } from '@/server/actions/contact-message';
import { AreaPublica, CampoPublico } from './campo-de-formulario';
import { RUNAS } from './runas';

/**
 * Formulario público de contacto.
 *
 * Contrato con el backend, que ya existía y NO se toca:
 *  - valida con el MISMO `contactMessageSchema` que revalida la Server Action;
 *  - envía `website` (honeypot) y `renderedAt` (marca de apertura) porque el
 *    antispam del servidor los espera;
 *  - se manda el valor CRUDO del formulario: el esquema tiene transformaciones
 *    (`trim`, `toLowerCase`, vacío ⇒ `null`) y el servidor necesita la forma de
 *    entrada, no la ya transformada por el resolver.
 *
 * Feedback, tal como pide el brief §5 pero en lenguaje del sitio público:
 *  - botón bloqueado y con texto de progreso mientras se envía (sin doble envío);
 *  - éxito: el formulario se sustituye por una confirmación en `role="status"`;
 *  - error: `role="alert"` sobre el botón, con el motivo real que dio el servidor;
 *  - errores por campo junto a su control y anunciados por lector de pantalla.
 */

type Entrada = z.input<typeof contactMessageSchema>;
type Salida = z.output<typeof contactMessageSchema>;

type Estado =
  | { fase: 'edicion'; error: string | null }
  | { fase: 'enviando' }
  | { fase: 'enviado'; mensaje: string };

export function FormularioDeContacto({
  correoDirecto,
}: {
  correoDirecto: string | null;
}) {
  const pathname = usePathname();

  /*
   * Marca de tiempo de apertura del formulario.
   *
   * El inicializador perezoso de `useState` también se ejecuta en el cliente
   * durante la hidratación, así que el valor es la hora del NAVEGADOR, que es
   * justo lo que compara `esEnvioDemasiadoRapido()`. Nunca se pinta en el DOM,
   * de modo que no puede provocar un desajuste de hidratación.
   */
  const [renderedAt] = useState(() => String(Date.now()));
  const [estado, setEstado] = useState<Estado>({ fase: 'edicion', error: null });

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    setError,
    formState: { errors },
  } = useForm<Entrada, unknown, Salida>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      website: '',
      renderedAt: '',
      sourcePath: '',
    },
  });

  const enviando = estado.fase === 'enviando';

  async function enviar() {
    setEstado({ fase: 'enviando' });

    try {
      const resultado = await enviarFormularioDeContacto({
        ...getValues(),
        renderedAt,
        sourcePath: pathname,
      });

      if (!resultado.ok) {
        if (resultado.errores) {
          for (const [campo, mensajes] of Object.entries(resultado.errores)) {
            const primero = mensajes[0];
            if (primero && campo !== '_form') {
              setError(campo as Path<Entrada>, { type: 'server', message: primero });
            }
          }
        }
        setEstado({ fase: 'edicion', error: resultado.error });
        return;
      }

      reset();
      setEstado({ fase: 'enviado', mensaje: resultado.mensaje });
    } catch (error) {
      // Solo se llega aquí si se cayó la red o el servidor. No se traga nunca.
      console.error('[contacto] el envío no pudo completarse:', error);
      setEstado({
        fase: 'edicion',
        error:
          'No se pudo contactar al servidor. Revisa tu conexión e inténtalo otra vez.',
      });
    }
  }

  if (estado.fase === 'enviado') {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-4 border border-moss/40 bg-surface p-8"
      >
        <span aria-hidden="true" className="font-display text-2xl leading-none text-moss">
          {RUNAS.algiz}
        </span>
        <h3 className="font-display text-h3 font-semibold text-parchment">
          Mensaje enviado
        </h3>
        <p className="max-w-prose text-sm leading-relaxed text-muted text-pretty">
          {estado.mensaje}
          {correoDirecto
            ? ` Si prefieres, también puedes escribir directamente a ${correoDirecto}.`
            : null}
        </p>
        <button
          type="button"
          onClick={() => setEstado({ fase: 'edicion', error: null })}
          className="rounded-sm border border-edge-strong px-5 py-2.5 font-sans text-sm font-medium text-parchment transition-colors hover:border-ice hover:text-ice-bright"
        >
          Escribir otro mensaje
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(enviar)}
      noValidate
      className="relative flex flex-col gap-6 border border-edge bg-surface p-6 sm:p-8"
    >
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <CampoPublico
          id="contacto-nombre"
          etiqueta="Nombre"
          autoComplete="name"
          required
          disabled={enviando}
          error={errors.name?.message}
          {...register('name')}
        />

        <CampoPublico
          id="contacto-email"
          etiqueta="Correo electrónico"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          disabled={enviando}
          error={errors.email?.message}
          {...register('email')}
        />
      </div>

      <CampoPublico
        id="contacto-asunto"
        etiqueta="Asunto"
        ayuda="Opcional. Ayuda a priorizar la respuesta."
        autoComplete="off"
        disabled={enviando}
        error={errors.subject?.message}
        {...register('subject')}
      />

      <AreaPublica
        id="contacto-mensaje"
        etiqueta="Mensaje"
        ayuda="Entre 10 y 5.000 caracteres. Cuéntame el contexto y qué necesitas."
        rows={7}
        required
        disabled={enviando}
        error={errors.message?.message}
        {...register('message')}
      />

      {/*
        Honeypot. Va oculto a la vista Y al árbol de accesibilidad, y fuera del
        orden de tabulación: nadie que use el sitio —con o sin lector de
        pantalla— puede rellenarlo sin querer. Un bot que complete el formulario
        a ciegas sí lo hará, y el servidor descarta el envío sin decir por qué.
        Se posiciona fuera de pantalla en vez de con `display:none` porque
        algunos bots ignoran los campos ocultos con CSS.
      */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="contacto-website">No completes este campo</label>
        <input
          id="contacto-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('website')}
        />
      </div>

      {estado.fase === 'edicion' && estado.error ? (
        <p
          role="alert"
          className="flex items-start gap-3 border border-rust/40 bg-rust/10 px-4 py-3 font-sans text-sm text-rust"
        >
          <span aria-hidden="true">&#9650;</span>
          {estado.error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={enviando}
          aria-busy={enviando || undefined}
          className="inline-flex items-center justify-center gap-2.5 rounded-sm bg-ice px-7 py-3.5 font-sans text-base font-medium text-night transition-colors hover:bg-ice-bright focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ice-bright disabled:cursor-not-allowed disabled:opacity-70"
        >
          {enviando ? (
            <>
              <span
                aria-hidden="true"
                className="size-3.5 animate-spin rounded-full border-2 border-night/30 border-t-night"
              />
              Enviando…
            </>
          ) : (
            'Enviar mensaje'
          )}
        </button>

        <p className="font-sans text-xs text-faint">
          Los campos marcados con{' '}
          <span aria-hidden="true" className="text-ice">
            *
          </span>{' '}
          son obligatorios.
        </p>
      </div>
    </form>
  );
}
