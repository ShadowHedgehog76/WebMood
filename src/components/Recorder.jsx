import { useEffect, useRef, useState } from 'react'
import { PixelNumber } from './Pixels.jsx'
import { usePixelUi } from './PixelUi.jsx'
import './Recorder.css'

const BARS = 22
const MAX_SECONDS = 600

/** Le type que le navigateur sait enregistrer, et l'extension qui va avec. */
function pickFormat() {
  const formats = [
    ['audio/webm;codecs=opus', 'webm'],
    ['audio/mp4', 'm4a'],
    ['audio/ogg;codecs=opus', 'ogg'],
  ]
  for (const [type, ext] of formats) {
    if (window.MediaRecorder?.isTypeSupported?.(type)) return { type, ext }
  }
  return { type: '', ext: 'webm' }
}

/** Le chrono du modèle « Voice » : « 0:07 ». */
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, '0')}`

/** Le témoin d'enregistrement du modèle : une grille de diodes rouges qui bat. */
function RecLight() {
  const [host] = usePixelUi(
    (ui, element) =>
      ui.matrix(element, {
        cols: 3,
        rows: 3,
        alive: true,
        paint(pixels, time) {
          const on = (time * 1.4) % 1 < 0.6
          for (let cell = 0; cell < 9; cell++) pixels.put(cell % 3, Math.floor(cell / 3), ui.colors.red, on ? 1 : 0.3, on ? 0.6 : 0)
        },
      }),
    [],
  )
  return <span ref={host} className="recorder__light" aria-hidden="true" />
}

/**
 * L'onde du micro, comme celle du modèle : une colonne de pixels sur deux, symétrique
 * autour de la ligne du milieu, les plus récentes à droite et encore chaudes.
 */
function Wave({ levels }) {
  const [host] = usePixelUi(
    (ui, element) =>
      ui.matrix(element, {
        cols: BARS * 2 - 1,
        rows: 9,
        alive: true,
        paint(pixels) {
          const list = levels.current
          list.forEach((level, index) => {
            const x = index * 2
            if (level < 0) {
              pixels.put(x, 4, ui.colors.white, 0.25)
              return
            }
            const reach = Math.round(level * 4)
            const hot = index >= BARS - 2 ? 0.8 : 0
            for (let y = 4 - reach; y <= 4 + reach; y++) pixels.put(x, y, ui.colors.white, 1, hot)
          })
        },
      }),
    [],
  )
  return <span ref={host} className="recorder__wave" aria-hidden="true" />
}

/**
 * Note vocale, sur le modèle « Voice » et peinte par son moteur : une pilule en bas de
 * l'écran, les diodes rouges qui battent, le chrono dont les chiffres roulent, l'onde du
 * micro en colonnes de pixels, Échap pour annuler. À l'arrêt, le son devient un élément
 * audio posé au centre du tableau.
 */
export default function Recorder({ onDone, onClose }) {
  const [phase, setPhase] = useState('asking') // asking | recording | error
  const [error, setError] = useState(null)
  const [seconds, setSeconds] = useState(0)
  // L'historique du volume, lu par le peintre à chaque image (-1 : pas encore enregistré).
  const levels = useRef(new Array(BARS).fill(-1))
  const recorder = useRef(null)
  const chunks = useRef([])
  const keep = useRef(false)
  const done = useRef(onDone)
  done.current = onDone

  useEffect(() => {
    let stream = null
    let audio = null
    let frame = 0
    let timer = 0
    let cancelled = false

    navigator.mediaDevices
      ?.getUserMedia({ audio: true })
      .then((media) => {
        if (cancelled) {
          media.getTracks().forEach((track) => track.stop())
          return
        }
        stream = media
        const format = pickFormat()
        const rec = new MediaRecorder(stream, format.type ? { mimeType: format.type } : undefined)
        rec.ondataavailable = (event) => event.data.size && chunks.current.push(event.data)
        rec.onstop = () => {
          if (!keep.current || !chunks.current.length) return
          const type = rec.mimeType || format.type || 'audio/webm'
          const stamp = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', 'h')
          const file = new File(chunks.current, `Note vocale ${stamp}.${format.ext}`, { type: type.split(';')[0] })
          done.current(file)
        }
        rec.start(250)
        recorder.current = rec

        // L'onde : le volume du micro, échantillonné et poussé de droite à gauche.
        audio = new AudioContext()
        const analyser = audio.createAnalyser()
        analyser.fftSize = 512
        audio.createMediaStreamSource(stream).connect(analyser)
        const data = new Uint8Array(analyser.fftSize)
        let last = 0
        const tick = (now) => {
          frame = requestAnimationFrame(tick)
          if (now - last < 70) return
          last = now
          analyser.getByteTimeDomainData(data)
          let peak = 0
          for (const value of data) peak = Math.max(peak, Math.abs(value - 128))
          levels.current = [...levels.current.slice(1), Math.min(1, peak / 64)]
        }
        frame = requestAnimationFrame(tick)

        const started = performance.now()
        timer = setInterval(() => {
          const elapsed = (performance.now() - started) / 1000
          setSeconds(elapsed)
          if (elapsed >= MAX_SECONDS) {
            keep.current = true
            rec.state !== 'inactive' && rec.stop()
          }
        }, 200)
        setPhase('recording')
      })
      .catch((problem) => {
        if (cancelled) return
        setPhase('error')
        setError(
          problem?.name === 'NotAllowedError'
            ? 'Le micro est refusé : autorisez-le dans le navigateur.'
            : problem?.name === 'NotFoundError'
              ? 'Pas de micro disponible.'
              : 'Enregistrement impossible dans ce navigateur.',
        )
      })

    if (!navigator.mediaDevices) {
      setPhase('error')
      setError('Ce navigateur n’enregistre pas le son ici (il faut une page sécurisée).')
    }

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      clearInterval(timer)
      if (recorder.current && recorder.current.state !== 'inactive') recorder.current.stop()
      stream?.getTracks().forEach((track) => track.stop())
      audio?.close()
    }
  }, [])

  const stop = () => {
    keep.current = true
    if (recorder.current?.state !== 'inactive') recorder.current?.stop()
    onClose()
  }

  // Échap annule, Entrée garde : l'écoute passe avant celle du tableau.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        event.preventDefault()
        keep.current = false
        onClose()
      }
      if (event.key === 'Enter' && phase === 'recording') {
        event.stopPropagation()
        event.preventDefault()
        stop()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  return (
    <div className={`recorder recorder--${phase}`} role="status">
      <RecLight />
      {phase === 'error' ? (
        <span className="recorder__error">{error}</span>
      ) : (
        <>
          <PixelNumber value={Math.floor(seconds)} format={clock} font="small" className="recorder__clock" />
          <Wave levels={levels} />
          <span className="recorder__hint">
            {phase === 'asking' ? 'Autorisez le micro…' : 'Échap pour annuler'}
          </span>
        </>
      )}
      {phase === 'recording' ? (
        <button className="recorder__stop" onClick={stop} aria-label="Arrêter et garder la note">
          <span />
        </button>
      ) : (
        <button className="recorder__close" onClick={onClose} aria-label="Fermer">
          ✕
        </button>
      )}
    </div>
  )
}
