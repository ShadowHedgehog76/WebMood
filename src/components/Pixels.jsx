import { useEffect } from 'react'
import { ART, INKS, textRows } from '../lib/pixels.js'
import { rgbOf } from '../lib/pixelui.js'
import { usePixelUi } from './PixelUi.jsx'
import './Pixels.css'

/**
 * Nos dessins et nos textes en pixels, peints par le moteur d'origine (lib/pixelui.js) :
 * des pixels de `cell` px sur une grille d'un pixel de plus (2 px sur 3 px, comme les
 * modèles), le halo, l'encre du thème clair, et l'apparition au bruit des modèles.
 */

/** Monte un dessin : `rows` en texte, `#` à l'encre du thème, les lettres en couleur. */
function paint(ui, element, rows, { cell, color, reveal, delay = 0 }) {
  const pitch = cell + 1
  const w = Math.max(...rows.map((row) => row.length))
  const h = rows.length
  element.style.width = `${w * pitch - 1}px`
  element.style.height = `${h * pitch - 1}px`

  const ink = color ? rgbOf(color) : ui.colors.white
  const cells = []
  rows.forEach((row, y) => {
    ;[...row].forEach((char, x) => {
      if (char === '.' || char === ' ' || char === '0') return
      const rgb = char === '#' || char === '1' ? ink : rgbOf(INKS[char] ?? '#ffffff')
      // Comme les icônes du moteur : chaque pixel arrive à son heure, tirée au bruit.
      cells.push({ x, y, rgb, at: reveal ? ui.hash(x, y, 2) * 0.3 : -1 })
    })
  })

  return ui.matrix(element, {
    cols: w,
    rows: h,
    pitch,
    cell,
    bleed: 3,
    delay,
    settle: reveal ? 0.9 : 0.2,
    paint(pixels, time) {
      for (const { x, y, rgb, at } of cells) {
        if (time < at) continue
        pixels.put(x, y, rgb, 1, at < 0 ? 0 : 0.6 * Math.max(0, 1 - (time - at) / 0.3))
      }
    },
  })
}

/** Un dessin en pixel-art (voir ART dans lib/pixels.js). */
export function PixelArt({ name, rows, cell = 2, color, className = '', reveal = true, delay = 0, label }) {
  const art = rows ?? ART[name]
  const [host] = usePixelUi((ui, element) => paint(ui, element, art, { cell, color, reveal, delay }), [
    art.join('/'),
    cell,
    String(color),
    reveal,
  ])
  return (
    <span
      ref={host}
      className={`pix ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}

/** Un texte en matrice de points (lettres et chiffres), comme les compteurs des modèles. */
export function DotText({ text, cell = 2, color, className = '', reveal = false }) {
  const rows = textRows(text)
  const [host] = usePixelUi((ui, element) => paint(ui, element, rows, { cell, color, reveal }), [
    String(text),
    cell,
    String(color),
    reveal,
  ])
  return <span ref={host} className={`pix ${className}`} role="img" aria-label={String(text)} />
}

/**
 * Un nombre à la police du moteur : les chiffres qui changent roulent à leur place.
 * `font` : `big` (7 pixels de haut) ou `small` (6).
 */
export function PixelNumber({ value, format, font = 'big', color, className = '' }) {
  const [host, handle] = usePixelUi(
    (ui, element) => {
      const number = ui.number(element, {
        value,
        format,
        font,
        rgb: color ? rgbOf(color) : undefined,
        arrive: 'roll',
      })
      return { set: (next) => number.set(next), dispose: () => number.matrix.dispose() }
    },
    [font, String(color)],
  )

  useEffect(() => {
    handle.current?.set(value)
  }, [value, handle])

  const text = format ? format(value) : String(value)
  return <span ref={host} className={`pix ${className}`} role="img" aria-label={text} />
}
