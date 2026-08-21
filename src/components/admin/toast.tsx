'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

/**
 * Toasts del panel (brief §5: "guardado inmediato y feedback visual").
 *
 * Implementacion minima y accesible a proposito: `ui-designer` puede
 * reemplazar la presentacion sin tocar el contrato `useToast()`.
 *  - `role="status"` + `aria-live="polite"` para los exitos.
 *  - `role="alert"` + `aria-live="assertive"` para los errores.
 */

export type TipoDeToast = 'exito' | 'error';

type Toast = {
  id: number;
  tipo: TipoDeToast;
  mensaje: string;
};

type ContextoDeToast = {
  mostrar: (tipo: TipoDeToast, mensaje: string) => void;
};

const Contexto = createContext<ContextoDeToast | null>(null);

const DURACION_MS = 6000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const mostrar = useCallback((tipo: TipoDeToast, mensaje: string) => {
    const id = Date.now() + Math.random();
    setToasts((actuales) => [...actuales, { id, tipo, mensaje }]);

    setTimeout(() => {
      setToasts((actuales) => actuales.filter((toast) => toast.id !== id));
    }, DURACION_MS);
  }, []);

  const valor = useMemo(() => ({ mostrar }), [mostrar]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.tipo === 'error' ? 'alert' : 'status'}
            aria-live={toast.tipo === 'error' ? 'assertive' : 'polite'}
            className={`pointer-events-auto w-full max-w-md rounded-md border px-4 py-3 text-sm shadow-lg ${
              toast.tipo === 'error'
                ? 'border-red-400 bg-red-950 text-red-100'
                : 'border-emerald-400 bg-emerald-950 text-emerald-100'
            }`}
          >
            {toast.mensaje}
          </div>
        ))}
      </div>
    </Contexto.Provider>
  );
}

export function useToast(): ContextoDeToast {
  const contexto = useContext(Contexto);

  if (!contexto) {
    // Error explicito: usar el hook fuera del provider es un bug de montaje.
    throw new Error('useToast() debe usarse dentro de <ToastProvider>.');
  }

  return contexto;
}
