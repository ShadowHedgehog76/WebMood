/**
 * Thème clair ou sombre.
 *
 * Le choix vit dans `localStorage` ; sans choix, on suit le système. Le thème se pose en
 * `data-theme` sur la racine, et toutes les couleurs d'interface en découlent (variables
 * de index.css).
 *
 * Le contenu du tableau garde ses couleurs, à une exception près : l'encre noire par
 * défaut, qui disparaîtrait sur un fond sombre, s'y affiche claire. Le document, lui, ne
 * change pas — et l'export PNG reste sur fond blanc, encre noire.
 */

const KEY = 'moodboard:theme'

/** L'encre claire qui remplace le noir en thème sombre (même valeur que --ink-on-dark). */
const LIGHT_INK = '#ececf0'
const INKS = new Set(['#1c1c1e', '#000000', '#000'])

export function initialTheme() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    /* stockage refusé : on suit le système */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    /* le choix ne survivra pas au rechargement */
  }
}

const isDark = () => document.documentElement.dataset.theme === 'dark'
const isInk = (color) => typeof color === 'string' && INKS.has(color.toLowerCase())

/**
 * Pour le DOM : une variable qui n'existe qu'en thème sombre. Ailleurs — thème clair,
 * export PNG — la couleur d'origine reprend la main. Pas de re-rendu au changement.
 */
export const inkCss = (color) => (isInk(color) ? `var(--ink-on-dark, ${color})` : color)

/** Pour le canvas, qui ne lit pas les variables : la couleur selon le thème courant. */
export const inkPaint = (color) => (isInk(color) && isDark() ? LIGHT_INK : color)

/** Lit une variable de thème (fond et grille du canvas). */
export const themeColor = (name, fallback) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
