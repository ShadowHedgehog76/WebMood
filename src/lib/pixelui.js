/**
 * Le moteur PixelUI des modèles UX Pilot (src/vendor/pixel-ui), chargé à la demande.
 *
 * C'est lui qui dessine tout le langage pixel de l'interface : la grille de 3 px aux
 * pixels de 2 px, le halo, le bruit des apparitions, l'encre du thème clair, la vague
 * jour / nuit. On s'en sert de deux façons : ses composants tels quels (jour / nuit,
 * sélecteur, QR, fusée, voyant, lecteur, cartes « lightwave »), et son peintre de pixels
 * pour nos propres dessins (voir components/Pixels.jsx).
 *
 * Le moteur a son propre thème ; il suit celui de l'appli, posé en `data-theme` sur la
 * racine.
 */

let loading = null

const appTheme = () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function loadPixelUi() {
  loading ??= import('../vendor/pixel-ui/effect.js').then((ui) => {
    ui.setTheme(appTheme())
    new MutationObserver(() => ui.setTheme(appTheme())).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    return ui
  })
  return loading
}

/** Couleur CSS (#rgb, #rrggbb) vers le triplet du moteur. */
export function rgbOf(color) {
  if (Array.isArray(color)) return color
  const hex = String(color).replace('#', '')
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex
  const value = parseInt(full, 16)
  if (Number.isNaN(value)) return [255, 255, 255]
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}
