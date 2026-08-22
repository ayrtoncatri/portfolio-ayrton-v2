/**
 * Resoluciones de `docs/decisiones-contenido.md`, que es **la autoridad del
 * seed**: donde ese documento y `content-source/` difieran, manda el documento.
 *
 * Por que existe este archivo si `docs/data-model.md` §9.1 pide que el seed no
 * contenga contenido literal:
 *
 *   `decisiones-contenido.md` es prosa con tablas para humanos, no un archivo
 *   de datos. Parsear "D6 | Métrica auditoría M365 | **60%**" seria mas fragil
 *   y mucho menos auditable que transcribir aqui, con la referencia exacta al
 *   item que la origina, las POCAS cadenas que la decision introduce.
 *
 * Regla que se respeta: cada entrada declara su `decision` (D1..D17 / H1..H12)
 * y todas se imprimen en el log del seed. Nada se aplica en silencio.
 */

/** Nombres de empresa tal como aparecen en `content-source/experiencia.md`. */
export const EMPRESA_EVOLUCIONA = 'Evoluciona SPA';
export const EMPRESA_INTELLICORE = 'Intellicore';

export type OrigenDeFecha = 'sitio' | 'cv';

export type DecisionDeExperiencia = {
  empresa: string;
  /** De donde sale el cargo publicado. */
  origenDelCargo: OrigenDeFecha;
  /** De donde sale la fecha de termino y la etiqueta de periodo. */
  origenDelPeriodo: OrigenDeFecha;
  /** De donde sale la ubicacion. */
  origenDeUbicacion: OrigenDeFecha;
  /** Campos que el dueno marco como PROVISIONALES y corrige desde el panel. */
  provisionales: string[];
  referencias: string[];
};

export const DECISIONES_DE_EXPERIENCIA: DecisionDeExperiencia[] = [
  {
    empresa: EMPRESA_EVOLUCIONA,
    origenDelCargo: 'sitio', // D2
    origenDelPeriodo: 'sitio', // D1 · Julio 2025 · provisional
    origenDeUbicacion: 'cv', // D3 · Santiago, Chile
    provisionales: ['fecha de término (Julio 2025, tomada del sitio)'],
    referencias: ['D1', 'D2', 'D3'],
  },
  {
    empresa: EMPRESA_INTELLICORE,
    origenDelCargo: 'sitio',
    origenDelPeriodo: 'sitio', // D4 · Abril 2024 · provisional
    origenDeUbicacion: 'sitio', // D5 · Remoto, Chile · provisional
    provisionales: [
      'fecha de término (Abril 2024, tomada del sitio)',
      'modalidad y ubicación (Remoto, Chile, tomada del sitio)',
    ],
    referencias: ['D4', 'D5'],
  },
];

/**
 * D8: los bullets publicados son la REDACCION LARGA DEL CV (7 y 10 bullets),
 * no la version corta del sitio. D7 queda cubierta por esa eleccion: las tres
 * metricas que faltaban (20%, 15%, 40%) viven en los bullets del CV.
 */
export const BULLETS_DESDE_EL_CV = true;

/**
 * D6: la cifra correcta de la auditoria de Microsoft 365 es 60% (la del sitio),
 * no el 30% que declara el CV. Como los bullets salen del CV (D8), hay que
 * corregir esa unica frase.
 */
export const CORRECCIONES_DE_BULLETS: {
  empresa: string;
  buscar: string;
  reemplazar: string;
  decision: string;
}[] = [
  {
    empresa: EMPRESA_EVOLUCIONA,
    buscar: 'reduciendo el tiempo de supervisión en un 30%',
    reemplazar: 'reduciendo el tiempo de supervisión en un 60%',
    decision: 'D6',
  },
];

/**
 * D10: el septimo certificado. Los otros seis salen de `certificados_cv` en
 * `content-source/sobre-mi.md`; este lo confirmo el dueno como real y no figura
 * todavia en el CV.
 */
export const CERTIFICADO_ADICIONAL = 'Programación con IA';

/** D16: el repositorio publicado devuelve 404. El real es `beatbox-chile-web`. */
export const CORRECCIONES_DE_REPOSITORIO: Record<string, string> = {
  'beatbox-chile-plataforma-web': 'https://github.com/ayrtoncatri/beatbox-chile-web',
};

/**
 * D15: Angular en Tensalud es real (los repos `tensandhealth` y `beatbrothers`
 * declaran `rxjs` y `zone.js`). Se agrega a las tecnologias del proyecto.
 * Pendiente declarado en el documento: verificar el resto del stack contra el
 * repositorio real antes de publicarlo.
 */
export const TECNOLOGIAS_ADICIONALES_POR_PROYECTO: Record<string, string[]> = {
  'tensalud-web': ['Angular'],
};

/**
 * D12: los niveles de skills se derivan de la evidencia de GitHub. El documento
 * los expresa en palabras (Avanzado / Intermedio / Basico) y el modelo guarda un
 * entero 0-100, asi que hace falta una equivalencia.
 *
 * SUPUESTO DECLARADO: `content-source/skills.md` deja explicito que "fijar que
 * significa un 90" es una decision del dueno todavia abierta. Esta escala es la
 * interpretacion del seed y se registra como provisional en el log.
 */
export const ESCALA_DE_NIVEL = {
  Avanzado: 90,
  Intermedio: 70,
  Basico: 45,
} as const;

export type PalabraDeNivel = keyof typeof ESCALA_DE_NIVEL;

/**
 * Mapa de "nombre de la skill en el sitio" -> nivel decidido en D12.
 * Las skills que no aparecen aqui NO tienen evidencia en el documento: se
 * conserva el nivel numerico que ya publica el sitio y se registra en el log.
 */
export const NIVELES_DECIDIDOS: Record<
  string,
  { nivel: PalabraDeNivel; evidencia: string }
> = {
  TypeScript: { nivel: 'Avanzado', evidencia: 'D12 · 14 repos, 3 MB' },
  'React / Next.js': {
    nivel: 'Avanzado',
    evidencia: 'D12 · React 11 repos, Next 10 repos',
  },
  'Tailwind CSS / CSS': { nivel: 'Avanzado', evidencia: 'D12 · 10 repos' },
  PostgreSQL: {
    nivel: 'Intermedio',
    evidencia: 'D12 · 5 repos con Prisma y adaptador pg',
  },
  Angular: { nivel: 'Basico', evidencia: 'D12 · 2 repos, ambos de 2024' },
  Python: { nivel: 'Basico', evidencia: 'D12 · 3 repos, 43 KB' },
  'SQL Server': {
    nivel: 'Intermedio',
    evidencia: 'D12 · sin repos: se mantiene el nivel del CV',
  },
  'MongoDB Atlas': {
    nivel: 'Intermedio',
    evidencia: 'D12 · sin repos: se mantiene el nivel del CV',
  },
  'Power Platform (Automatización)': {
    nivel: 'Intermedio',
    evidencia: 'D12 · sin repos: se mantiene el nivel del CV',
  },
};

/**
 * H11 de `content-source/_inventario.md`: la `description` global del sitio esta
 * truncada ("...") y no cumple el minimo de 50 caracteres util para SEO. Se
 * siembra la propuesta del investigador, marcada como provisional.
 */
export const DESCRIPCION_SEO_PROPUESTA =
  'Portfolio de Ayrton Catri, ingeniero en informática especializado en desarrollo FullStack, automatización de procesos y gestión TI.';

/**
 * D14: el telefono real del CV se guarda en la base para que el dueno pueda
 * activarlo algun dia desde el panel, pero `showPhone` queda en false y ninguna
 * consulta publica selecciona la columna (ver `src/server/queries/contact.ts`).
 */
export const PUBLICAR_TELEFONO = false;

/**
 * D17: "Ferreteria Elemento" es trabajo hecho DENTRO de Evoluciona SPA. La
 * decision no cambia ningun campo del modelo (es una decision de presentacion),
 * asi que solo se registra en el log para que quede trazada.
 */
export const NOTA_D17 =
  'D17: Ferretería Elemento es trabajo realizado dentro de Evoluciona SPA. No altera ningún campo del modelo; es una decisión de presentación que el dueño ajusta desde el panel.';

/** Paleta nueva del brief §1, que reemplaza la del sitio actual. */
export const TEMA = {
  themeColor: '#0B1220',
  accentCool: '#7FA8C9',
  accentWarm: '#E8E2D5',
} as const;
