import { StepPlayer } from './PixelUi.jsx'
import './Present.css'

/** Durée d'une scène en lecture automatique, en secondes. */
const SCENE = 6

/**
 * Barre de présentation autour du « Step Player » d'origine (moteur PixelUI) : une
 * marche par scène, la scène en cours s'allonge et se remplit pendant la lecture, et la
 * lecture s'arrête après la dernière. Le reste de l'interface s'efface, il ne reste que
 * le cadre en cours.
 */
export default function Present({ index, total, onGo, onPrevious, onNext, onExit }) {
  return (
    <div className="present">
      <button onClick={onPrevious} disabled={index === 0} aria-label="Scène précédente">
        ‹
      </button>

      <StepPlayer steps={total} index={index} seconds={SCENE} onChange={onGo} />

      <button onClick={onNext} disabled={index >= total - 1} aria-label="Scène suivante">
        ›
      </button>

      <span className="present__sep" />
      <button className="present__exit" onClick={onExit}>
        Quitter
      </button>
    </div>
  )
}
