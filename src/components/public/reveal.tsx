'use client';

import { LazyMotion, m, useReducedMotion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * Aparición discreta al entrar en viewport: fade + un desplazamiento de 16 px.
 * Nada rebota, nada parpadea, nada llama la atención sobre sí mismo (§1).
 *
 * Tres decisiones que importan:
 *
 * 1. `LazyMotion` con `domAnimation` carga un subconjunto de Framer Motion en
 *    vez del bundle completo, y `m` en lugar de `motion` evita arrastrar el resto.
 * 2. `useReducedMotion()` no atenúa la animación: la ELIMINA. Cuando el sistema
 *    pide movimiento reducido se renderiza el hijo tal cual, sin envoltorio
 *    animado, sin `opacity: 0` inicial y sin observador de intersección.
 * 3. `whileInView` + `once` para que el contenido nunca quede invisible si el
 *    observador falla: el estado final es siempre visible.
 */

const cargarFeatures = () =>
  import('framer-motion').then((modulo) => modulo.domAnimation);

/** Etiquetas permitidas. Se restringe a propósito: `m` no acepta cualquier string. */
const ETIQUETAS = {
  div: m.div,
  section: m.section,
  article: m.article,
  header: m.header,
  li: m.li,
  p: m.p,
} as const;

export type EtiquetaReveal = keyof typeof ETIQUETAS;

function variantes(delay: number): Variants {
  return {
    oculto: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.55, delay, ease: [0.22, 0.61, 0.36, 1] },
    },
  };
}

export type RevealProps = {
  children: ReactNode;
  /** Retraso en segundos. Con moderación: escalonar más de 3 elementos cansa. */
  delay?: number;
  className?: string;
  as?: EtiquetaReveal;
};

export function Reveal({ children, delay = 0, className, as = 'div' }: RevealProps) {
  const sinMovimiento = useReducedMotion();

  if (sinMovimiento) {
    const Estatico = as;
    return <Estatico className={className}>{children}</Estatico>;
  }

  const Animado = ETIQUETAS[as];

  return (
    <LazyMotion features={cargarFeatures} strict>
      <Animado
        className={className}
        variants={variantes(delay)}
        initial="oculto"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15, margin: '0px 0px -80px 0px' }}
      >
        {children}
      </Animado>
    </LazyMotion>
  );
}
