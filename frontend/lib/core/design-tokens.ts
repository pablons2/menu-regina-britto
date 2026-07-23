/**
 * Espelha, em JS/TS, os mesmos tokens de cor definidos via `@theme` em
 * `app/globals.css` (Tailwind v4, CSS-first — não existe tailwind.config.ts).
 * Necessário para contextos sem classes Tailwind (ex.: geração de PDF no backend).
 * Fonte: docs/design_system.md §1.
 */
export const designTokens = {
  surface: "#fff9f6",
  brand: {
    burgundy: "#5e2c35",
    sage: "#83907b",
    forest: "#374030",
  },
  accent: {
    pink: "#f8d9de",
    green: "#c9d7b5",
  },
  overlay: {
    modal: "rgba(0,0,0,0.7)",
  },
} as const;

export type DesignTokens = typeof designTokens;
