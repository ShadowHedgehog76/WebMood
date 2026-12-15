import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { artRows, ART, textRows } from '../lib/pixels.js'
import { LightCard } from './PixelUi.jsx'
import './BoardingPass.css'

const W = 264
const H = 300

/** La coche du billet validé : celle du modèle, un disque de 11 pixels évidé. */
const TICK = (() => {
  const cut = new Set(['2,5', '2,6', '3,6', '3,7', '4,7', '4,8', '5,6', '5,7', '6,5', '6,6', '7,4', '7,5', '8,3', '8,4'])
  return Array.from({ length: 11 }, (_, y) =>
    Array.from({ length: 11 }, (_, x) => ((x - 5) ** 2 + (y - 5) ** 2 <= 5.6 ** 2 && !cut.has(`${x},${y}`) ? '1' : '0')).join(''),
  )
})()

/** Le code de la session, en gros pixels, centré sur la carte. */
function code(t, ui, text, y) {
  const rows = textRows(text)
  t.art(rows, Math.round(W / 2 - ui.span(rows[0].length) / 2), y, { 1: ui.colors.white })
}

/**
 * Modèle « Boarding Pass » : l'invitation (le code, la liaison, votre nom), puis la carte
 * d'embarquement une fois qu'on a appuyé.
 */
function ticket(ui, read) {
  const label = { size: 12, weight: 400, alpha: 0.45, align: 'center' }
  return {
    name: 'mb-boarding',
    width: W,
    height: H,
    rounding: 22,
    button: { left: 16, right: 16, bottom: 16, height: 40 },
    scale: 1,
    colours: ui.palettes.sunset,
    pattern: 'maze',
    patterns: { lines: 'columns' },
    screens: [
      {
        action: 'Rejoindre la session',
        get said() {
          const { invite } = read()
          return `Invitation à la session ${invite.code}. Indiquez votre nom, puis rejoignez-la.`
        },
        draw(t) {
          const { invite } = read()
          t.mark(artRows(ART.people), ui.colors.white, 44)
          t.text('Invitation · session en direct', W / 2, 62, label)
          code(t, ui, invite.code, 78)
          t.panel(14, 120, W - 28, 108)
          t.rows(
            [
              ['Tableau', `Session ${invite.code}`],
              ['Liaison', invite.p2p ? 'Pair-à-pair' : 'Supabase'],
              ['Votre nom', ''],
            ],
            138,
            28,
            W - 28,
          )
        },
      },
      {
        action: 'Embarquement…',
        get said() {
          const { invite, name } = read()
          return `Embarquement de ${name} pour la session ${invite.code}.`
        },
        draw(t) {
          const { invite, name } = read()
          t.mark(TICK, ui.colors.green)
          t.text(`Carte d’embarquement · ${name}`, W / 2, 70, label)
          code(t, ui, invite.code, 84)
          t.panel(14, 120, W - 28, 108)
          t.columns(
            [
              ['Code', invite.code],
              ['Liaison', invite.p2p ? 'P2P' : 'Serveur'],
              ['Place', 'Invité'],
            ],
            28,
            236,
            137,
            155,
          )
          t.barcode(28, 176, 208, 12)
        },
      },
    ],
  }
}

/**
 * Invitation à une session, ouverte par un lien `#s=code`. C'est la carte « Boarding
 * Pass » d'origine (moteur PixelUI) : la vague de lumière la traverse à l'arrivée et à
 * l'embarquement. Le champ du nom vit dans la carte, sur sa dernière ligne.
 */
export default function BoardingPass({ invite, name, setName, status, error, onJoin, onDecline }) {
  const card = useRef(null)
  const input = useRef(null)
  const [panel, setPanel] = useState(null)
  const [screen, setScreen] = useState(0)
  const info = useRef(null)
  info.current = { invite, name: name.trim() || 'Invité' }
  const busy = status === 'connecting'

  // Un échec ramène au premier écran, avec le message sous la carte.
  useEffect(() => {
    if (error && card.current?.screen() === 1) card.current.replay()
  }, [error])

  if (!invite) return null

  const join = () => {
    if (!name.trim()) {
      input.current?.focus()
      return false
    }
    onJoin()
    return true
  }

  return (
    <div className="boarding" onPointerDown={busy ? undefined : onDecline}>
      <div className="boarding__ticket" onPointerDown={(event) => event.stopPropagation()}>
        <LightCard
          build={(ui) => ticket(ui, () => info.current)}
          data={`${invite.code}/${invite.p2p}/${name}`}
          onPress={(at) => {
            // Le bouton du premier écran embarque ; celui du second attend la connexion.
            if (at !== 0 || busy) return true
            if (!join()) return true
            return false
          }}
          onScreen={setScreen}
          onReady={(api) => setPanel(api.panel)}
          handleRef={card}
        />

        {panel &&
          screen === 0 &&
          createPortal(
            <input
              ref={input}
              className="boarding__name"
              value={name}
              maxLength={24}
              autoFocus
              placeholder="Votre nom"
              aria-label="Votre nom"
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                event.stopPropagation()
                if (event.key === 'Enter' && !busy && join()) card.current?.press()
                if (event.key === 'Escape' && !busy) onDecline()
              }}
            />,
            panel,
          )}

        <button className="boarding__later" disabled={busy} onClick={onDecline}>
          Plus tard
        </button>

        {error && <p className="boarding__error">{error}</p>}
      </div>
    </div>
  )
}
