'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm, type Path } from 'react-hook-form';
import type { z } from 'zod';
import { contactSchema, SOCIAL_PLATFORMS } from '@/lib/schemas/contact';
import { guardarContacto } from '@/server/actions/contact';
import type { ContactoParaPanel } from '@/server/queries/contact';
import { Boton } from '../boton';
import { CampoArea, CampoCheckbox, CampoSelect, CampoTexto, Fieldset } from '../campos';
import { useAvisoDeErrores } from '../errores-de-formulario';
import { useAccion } from '../usar-accion';

type Entrada = z.input<typeof contactSchema>;
type Salida = z.output<typeof contactSchema>;

const OPCIONES_DE_PLATAFORMA = SOCIAL_PLATFORMS.map((plataforma) => ({
  valor: plataforma,
  texto: plataforma.charAt(0) + plataforma.slice(1).toLowerCase(),
}));

function valoresIniciales(contacto: ContactoParaPanel): Entrada {
  return {
    heading: contacto?.heading ?? 'Conversemos.',
    intro: contacto?.intro ?? '',
    email: contacto?.email ?? '',
    phone: contacto?.phone ?? '',
    showPhone: contacto?.showPhone ?? false,
    location: contacto?.location ?? '',
    availabilityMessage: contacto?.availabilityMessage ?? '',
    isAvailable: contacto?.isAvailable ?? true,
    formEnabled: contacto?.formEnabled ?? true,
    formRecipientEmail: contacto?.formRecipientEmail ?? '',
    footerNote: contacto?.footerNote ?? '',
    socialLinks:
      contacto?.socialLinks.map((enlace) => ({
        id: enlace.id,
        platform: enlace.platform,
        label: enlace.label,
        url: enlace.url,
        handle: enlace.handle ?? '',
        isVisible: enlace.isVisible,
      })) ?? [],
  };
}

export function ContactForm({ contacto }: { contacto: ContactoParaPanel }) {
  const { pendiente, ejecutar } = useAccion();
  const avisarDeErrores = useAvisoDeErrores();

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setError,
    formState: { errors },
  } = useForm<Entrada, unknown, Salida>({
    resolver: zodResolver(contactSchema),
    defaultValues: valoresIniciales(contacto),
  });

  const redes = useFieldArray({ control, name: 'socialLinks' });

  /** Se envia el valor crudo: el servidor revalida con el mismo esquema Zod. */
  async function enviar() {
    await ejecutar(() => guardarContacto(getValues()), {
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
      <Fieldset titulo="Encabezado">
        <CampoTexto
          id="contact-heading"
          etiqueta="Título"
          required
          error={errors.heading}
          {...register('heading')}
        />
        <CampoArea
          id="contact-intro"
          etiqueta="Bajada (opcional)"
          rows={3}
          error={errors.intro}
          {...register('intro')}
        />
      </Fieldset>

      <Fieldset
        titulo="Datos de contacto"
        descripcion="El teléfono solo se publica si marcas la casilla. Mientras esté desmarcada, ninguna consulta del sitio público lo lee."
      >
        <CampoTexto
          id="contact-email"
          etiqueta="Correo público"
          type="email"
          required
          error={errors.email}
          {...register('email')}
        />
        <CampoTexto
          id="contact-phone"
          etiqueta="Teléfono (opcional)"
          error={errors.phone}
          {...register('phone')}
        />
        <CampoCheckbox
          id="contact-showphone"
          etiqueta="Mostrar el teléfono en el sitio público"
          {...register('showPhone')}
        />
        <CampoTexto
          id="contact-location"
          etiqueta="Ubicación (opcional)"
          error={errors.location}
          {...register('location')}
        />
      </Fieldset>

      <Fieldset titulo="Disponibilidad">
        <CampoArea
          id="contact-availability"
          etiqueta="Mensaje de disponibilidad"
          rows={3}
          error={errors.availabilityMessage}
          {...register('availabilityMessage')}
        />
        <CampoCheckbox
          id="contact-available"
          etiqueta="Estoy disponible para nuevas oportunidades"
          {...register('isAvailable')}
        />
      </Fieldset>

      <Fieldset
        titulo="Formulario público"
        descripcion="Si lo desactivas, el sitio deja de aceptar mensajes y muestra los datos directos."
      >
        <CampoCheckbox
          id="contact-formenabled"
          etiqueta="Formulario activo"
          {...register('formEnabled')}
        />
        <CampoTexto
          id="contact-recipient"
          etiqueta="Correo que recibe los mensajes (opcional)"
          ayuda="Si lo dejas vacío se usa el correo público de arriba."
          type="email"
          error={errors.formRecipientEmail}
          {...register('formRecipientEmail')}
        />
      </Fieldset>

      <Fieldset titulo="Redes sociales" descripcion="Hasta 9, una por plataforma.">
        {redes.fields.map((campo, indice) => (
          <div
            key={campo.id}
            className="flex flex-col gap-3 rounded-md border border-edge p-3"
          >
            <CampoSelect
              id={`social-platform-${indice}`}
              etiqueta="Plataforma"
              opciones={OPCIONES_DE_PLATAFORMA}
              {...register(`socialLinks.${indice}.platform`)}
            />
            <CampoTexto
              id={`social-label-${indice}`}
              etiqueta="Etiqueta visible"
              required
              error={errors.socialLinks?.[indice]?.label}
              {...register(`socialLinks.${indice}.label`)}
            />
            <CampoTexto
              id={`social-url-${indice}`}
              etiqueta="URL"
              ayuda="https://… o mailto:…"
              required
              error={errors.socialLinks?.[indice]?.url}
              {...register(`socialLinks.${indice}.url`)}
            />
            <CampoTexto
              id={`social-handle-${indice}`}
              etiqueta="Usuario (opcional)"
              error={errors.socialLinks?.[indice]?.handle}
              {...register(`socialLinks.${indice}.handle`)}
            />
            <div className="flex flex-wrap items-center gap-4">
              <CampoCheckbox
                id={`social-visible-${indice}`}
                etiqueta="Visible"
                {...register(`socialLinks.${indice}.isVisible`)}
              />
              <Boton variante="peligro" onClick={() => redes.remove(indice)}>
                Quitar
              </Boton>
            </div>
          </div>
        ))}

        <Boton
          variante="secundario"
          disabled={redes.fields.length >= 9}
          onClick={() =>
            redes.append({
              platform: 'LINKEDIN',
              label: '',
              url: '',
              handle: '',
              isVisible: true,
            })
          }
        >
          Agregar red social
        </Boton>
      </Fieldset>

      <Fieldset titulo="Pie">
        <CampoArea
          id="contact-footer"
          etiqueta="Nota al pie (opcional)"
          rows={2}
          error={errors.footerNote}
          {...register('footerNote')}
        />
      </Fieldset>

      <div>
        <Boton type="submit" cargando={pendiente}>
          Guardar contacto
        </Boton>
      </div>
    </form>
  );
}
