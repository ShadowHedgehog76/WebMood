import { useEffect, useMemo, useState } from 'react'
import { PixelArt } from './Pixels.jsx'
import './ExportDialog.css'

/**
 * Aperçu de l'export PNG, sur le modèle « Generate » : pendant le rendu, des étoiles en
 * pixels scintillent autour d'une étincelle ; puis l'image se dévoile par trame, et on
 * décide de la télécharger ou de la copier.
 */
export default function ExportDialog({ job, onDownload, onCopy, onClose }) {
  const [copied, setCopied] = useState(false)
  const url = useMemo(() => (job?.result ? URL.createObjectURL(job.result.blob) : null), [job?.result])

  useEffect(() => () => url && URL.revokeObjectURL(url), [url])
  useEffect(() => setCopied(false), [job?.result])

  // Des étoiles posées au hasard, une fois pour toutes : elles ne font que scintiller.
  const stars = useMemo(
    () =>
      Array.from({ length: 26 }, (_, index) => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() < 0.25 ? 3 : 2,
        delay: Math.random() * -2.4,
        key: index,
      })),
    [],
  )

  if (!job) return null
  const ready = Boolean(job.result)
  const ratio = ready ? job.result.width / job.result.height : 4 / 3

  return (
    <div className="exporter" onPointerDown={onClose}>
      <div className="exporter__panel" onPointerDown={(event) => event.stopPropagation()}>
        <div className="exporter__stage" style={{ aspectRatio: Math.min(2.2, Math.max(0.6, ratio)) }}>
          {!ready && !job.error && (
            <>
              {stars.map((star) => (
                <span
                  key={star.key}
                  className="exporter__star"
                  style={{
                    left: `${star.x}%`,
                    top: `${star.y}%`,
                    width: star.size,
                    height: star.size,
                    animationDelay: `${star.delay}s`,
                  }}
                />
              ))}
              <span className="exporter__spark">
                <PixelArt name="sparkle" reveal={false} />
              </span>
            </>
          )}
          {ready && <img className="exporter__image" src={url} alt="Aperçu de l'export" />}
          {job.error && <p className="exporter__error">{job.error}</p>}

          <div className="exporter__bar">
            <span className="exporter__label">
              <PixelArt name="sparkleSmall" reveal={false} />
              {ready
                ? `${job.result.width} × ${job.result.height}`
                : job.error
                  ? 'Rendu impossible'
                  : 'Rendu en cours'}
            </span>
            {ready && (
              <>
                <button
                  className="exporter__btn"
                  onClick={async () => {
                    if (await onCopy(job.result.blob)) setCopied(true)
                  }}
                >
                  {copied ? 'Copiée' : 'Copier'}
                </button>
                <button className="exporter__btn exporter__btn--main" onClick={() => onDownload(job.result.blob)}>
                  Télécharger
                </button>
              </>
            )}
            {!ready && (
              <button className="exporter__btn" onClick={onClose}>
                {job.error ? 'Fermer' : 'Annuler'}
              </button>
            )}
          </div>
        </div>
        <p className="exporter__hint">
          {job.selection ? 'La sélection' : 'Tout le tableau'}, sur fond blanc, à deux fois la
          taille de l'écran.
        </p>
      </div>
    </div>
  )
}
