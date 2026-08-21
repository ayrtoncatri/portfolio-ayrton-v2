import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import eslintConfigPrettier from 'eslint-config-prettier';

/**
 * `next lint` fue eliminado en Next 16: ESLint se invoca directo (`pnpm lint`).
 * `eslint-config-next` ya publica configuracion plana, asi que no hace falta
 * `FlatCompat`. `eslint-config-prettier` va al final para desactivar las reglas
 * de formato que ya gestiona Prettier.
 */
const eslintConfig = [
  {
    ignores: [
      '.next/**',
      'node_modules/**',
      'src/generated/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'public/uploads/**',
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // Regla dura del brief §6: nada de `any` sin justificacion escrita.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      // Nada de fallos silenciosos: un catch vacio es un bug esperando.
      'no-empty': ['error', { allowEmptyCatch: false }],
    },
  },
  eslintConfigPrettier,
];

export default eslintConfig;
