import { useEffect, useRef } from 'react'
import { loadPixelUi } from '../lib/pixelui.js'
import './PixelUi.css'

/**
 * Les composants d'origine des modèles UX Pilot, montés tels quels depuis le moteur
 * PixelUI (src/vendor/pixel-ui) : mêmes pixels, même halo, mêmes animations. React ne
 * fait que leur donner un hôte, leur passer l'état de l'appli et les démonter.
 */

/**
 * Monte `mount(ui, hôte)` une fois le moteur chargé, et appelle `dispose()` sur ce
 * qu'il rend au démontage. Le montage se refait quand une des `deps` change.
 */
export function usePixelUi(mount, deps) {
  const host = useRef(null)
  const handle = useRef(null)
  const latest = useRef(mount)
  latest.current = mount

  useEffect(() => {
    let dead = false
    loadPixelUi()
      .then((ui) => {
        if (dead || !host.current) return
        handle.current = latest.current(ui, host.current) ?? null
      })
      .catch((problem) => console.error('PixelUI', problem))
    return () => {
      dead = true
      handle.current?.dispose?.()
      handle.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- les deps sont celles de l'appelant
  }, deps)

  return [host, handle]
}

/** La dernière valeur d'une prop, lisible depuis les rappels du moteur. */
function useLatest(value) {
  const ref = useRef(value)
  ref.current = value
  return ref
}

/**
 * « Day Night » : la pastille soleil / lune, et la vague de pixels qui balaie toute la
 * page au changement de thème. Le moteur lit le thème courant lui-même ; `onChange`
 * reçoit le nouveau, une fois la page photographiée.
 */
export function DayNight({ onChange, label = 'Thème clair' }) {
  const change = useLatest(onChange)
  const [host] = usePixelUi(
    (ui, element) => ui.components.daynight(element, { label, change: (theme) => change.current?.(theme) }),
    [label],
  )
  return <span ref={host} className="pxui pxui-daynight" />
}

/** « Mode Switch » : la pastille qui glisse et sa traînée de pixels. */
export function ModeTabs({ options, value, onChange, label }) {
  const index = Math.max(0, options.findIndex((option) => option.key === value))
  const latest = useLatest({ options, index, onChange })
  const [host, handle] = usePixelUi(
    (ui, element) =>
      ui.components.mode(element, {
        options: latest.current.options.map((option) => option.label),
        value: latest.current.index,
        label,
        change: (at) => {
          const { options: list, onChange: change } = latest.current
          change?.(list[at].key)
        },
      }),
    [options.map((option) => `${option.key}:${option.label}`).join('|'), label],
  )

  useEffect(() => {
    handle.current?.set?.(index)
  }, [index, handle])

  return <div ref={host} className="pxui pxui-mode" />
}

/**
 * « QR Code » : le code monte colonne par colonne. Il reste en encre du thème (blanc
 * sur sombre, noir sur clair) ; l'image enregistrée est noire sur blanc.
 */
export function PixelQr({ value, name, saveLabel = 'Image' }) {
  const latest = useLatest({ value, name })
  const [host, handle] = usePixelUi((ui, element) => {
    const qr = ui.components.qr(element, { value: latest.current.value, label: 'Lien', save: false, file: latest.current.name })
    qr.make(latest.current.value)
    return qr
  }, [])

  useEffect(() => {
    handle.current?.make?.(value)
  }, [value, handle])

  return (
    <div className="pxqr">
      <div ref={host} className="pxui pxui-qr" role="img" aria-label={`QR code : ${value}`} />
      <button type="button" className="pxqr__save" onClick={() => handle.current?.save?.(latest.current.name)}>
        {saveLabel}
      </button>
    </div>
  )
}

/**
 * « Shipping » : la fusée qui décolle. `onLaunch` part au clic (le travail commence),
 * `onShipped` quand la fusée a quitté l'écran ; elle revient d'elle-même au sol.
 */
export function ShipButton({ label, going, done, onLaunch, onShipped }) {
  const latest = useLatest({ onLaunch, onShipped })
  const [host] = usePixelUi(
    (ui, element) => {
      const ship = ui.components.ship(element, { label, going, done, shipped: () => latest.current.onShipped?.() })
      // Avant le moteur : un clic sur une fusée déjà partie ne relance rien.
      const launch = (event) => {
        const button = event.target.closest('.dui-ship')
        if (button && button.getAttribute('aria-disabled') !== 'true') latest.current.onLaunch?.()
      }
      element.addEventListener('click', launch, true)
      return {
        dispose() {
          element.removeEventListener('click', launch, true)
          ship.dispose()
        },
      }
    },
    [label, going, done],
  )
  return <div ref={host} className="pxui pxui-ship" />
}

/**
 * « Status » (thinking lights) : la grille de diodes et son libellé qui brille. Chaque
 * état a son motif et sa couleur ; `words` traduit ceux qu'on utilise.
 */
export function Lights({ state, words, calm }) {
  const latest = useLatest(state)
  const [host, handle] = usePixelUi(
    (ui, element) => ui.components['thinking-lights'](element, { state: latest.current, words, calm }),
    [],
  )

  useEffect(() => {
    handle.current?.set?.(state)
  }, [state, handle])

  return <span ref={host} className="pxui pxui-lights" aria-hidden="true" />
}

/**
 * « Step Player » : une marche par étape, celle en cours s'allonge et se remplit
 * pendant la lecture. Le moteur tient le temps ; l'appli tient l'étape.
 */
export function StepPlayer({ steps, index, seconds = 6, onChange, onPlay }) {
  const latest = useLatest({ index, onChange, onPlay })
  const [host, handle] = usePixelUi(
    (ui, element) => {
      const player = ui.components.player(element, {
        steps,
        seconds,
        autoplay: false,
        loop: false,
        change: (at) => latest.current.onChange?.(at),
        play: (playing) => latest.current.onPlay?.(playing),
      })
      player.go(latest.current.index)
      return player
    },
    [steps, seconds],
  )

  useEffect(() => {
    handle.current?.go?.(index)
  }, [index, handle])

  return <div ref={host} className="pxui pxui-player" />
}

/**
 * Une carte « lightwave » (Boarding Pass, Deploy, Join Call) : le contenu est dessiné
 * sur un canvas par les écrans de `build`, et la vague de lumière passe d'un écran à
 * l'autre quand on appuie sur le bouton.
 *
 * - `build(ui, width, read)` rend la carte : { name, width, height, rounding, button,
 *   scale, colours, pattern, screens: [{ action, said, draw(t) }] }. Les écrans lisent
 *   leurs données par `read()`, toujours à jour ; `action` peut être un accesseur.
 * - `onPress(screen)` est appelé au clic, avant le moteur ; s'il rend `true`, le clic
 *   s'arrête là (l'appli fait son travail, puis appelle `handleRef.current.press()`).
 * - Quand `data` change, la carte se redessine ; `wave()` relance une vague sur place.
 *
 * Le moteur vide l'hôte au démontage : rien de React ne doit vivre dedans, sinon par un
 * portail vers `handleRef.current.panel`.
 */
export function LightCard({ build, data, onPress, onScreen, onReady, handleRef, className = '' }) {
  const latest = useLatest({ data, onPress, onScreen, onReady })
  const screen = useRef(0)
  const cards = useRef(null)
  const [host, handle] = usePixelUi((ui, element) => {
    const width = Math.round(element.clientWidth) || 340
    const card = build(ui, width, () => latest.current.data)
    cards.current = card
    screen.current = 0
    const lightwave = ui.lightwave(element, {
      cards: [card],
      pattern: 'own',
      change: (_, at) => {
        screen.current = at
        latest.current.onScreen?.(at)
      },
    })
    const press = (event) => {
      if (!event.target.closest('.dui-lws-go')) return
      if (latest.current.onPress?.(screen.current) === true) {
        event.stopPropagation()
        event.preventDefault()
      }
    }
    element.addEventListener('click', press, true)
    const api = {
      panel: element.querySelector('.dui-lws-panel'),
      button: element.querySelector('.dui-lws-go'),
      press: () => lightwave.press(),
      wave: () => lightwave.wave(),
      repaint: () => lightwave.repaint(),
      replay: () => {
        screen.current = 0
        lightwave.replay()
        latest.current.onScreen?.(0)
      },
      screen: () => screen.current,
      dispose() {
        element.removeEventListener('click', press, true)
        lightwave.dispose()
        if (handleRef?.current === api) handleRef.current = null
      },
    }
    if (handleRef) handleRef.current = api
    latest.current.onReady?.(api)
    return api
  }, [])

  // Nouvelles données : on redessine les écrans, et le bouton suit l'écran en cours.
  useEffect(() => {
    const api = handle.current
    const action = cards.current?.screens[screen.current]?.action
    if (api?.button && action && api.button.textContent !== action) api.button.textContent = action
  })

  useEffect(() => {
    handle.current?.repaint?.()
  }, [data, handle])

  return <div ref={host} className={`pxui pxui-card ${className}`} />
}
