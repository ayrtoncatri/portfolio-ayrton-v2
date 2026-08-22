'use client';

import { useRouter } from 'next/navigation';
import { cerrarSesion } from '@/server/actions/auth';
import { Boton } from './boton';
import { useAccion } from './usar-accion';

/** Cierra la sesion y devuelve al login. */
export function BotonDeSalida() {
  const router = useRouter();
  const { pendiente, ejecutar } = useAccion();

  return (
    <Boton
      variante="secundario"
      cargando={pendiente}
      onClick={async () => {
        await ejecutar(() => cerrarSesion(), {
          refrescar: false,
          alExito: () => {
            router.replace('/admin/login');
            router.refresh();
          },
        });
      }}
    >
      Cerrar sesión
    </Boton>
  );
}
