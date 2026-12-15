import { useMemo, useState } from 'react'
import {
  GRID,
  SERIES,
  SURFACE,
  barPath,
  formatValue,
  niceTicks,
  pieParts,
  readTable,
  slicePath,
} from '../lib/chart.js'
import './ChartBlock.css'

const PAD = { top: 34, right: 18, bottom: 26, left: 44 }
const BAR_MAX = 24 // une barre ne remplit jamais sa case : le reste, c'est de l'air
const GAP = 2 // le blanc qui sépare deux marques, jamais un contour

/**
 * Graphique lu depuis un tableau du board. Modifier le tableau met le graphique à jour :
 * c'est le même document, il n'y a pas de copie à resynchroniser.
 *
 * Le rendu est du SVG écrit à la main — c'est ce qui lui permet de sortir intact dans
 * l'export PNG, qui sérialise le DOM.
 */
export default function ChartBlock({ item, table, active }) {
  const [hover, setHover] = useState(null)
  const data = useMemo(() => readTable(table?.cells), [table?.cells])
  const kind = item.chart ?? 'column'

  const width = Math.max(120, item.w)
  const height = Math.max(90, item.h)

  if (!table) {
    return (
      <div className="chart chart--empty">
        Le tableau qui alimentait ce graphique a disparu.
      </div>
    )
  }
  if (!data.series.length) {
    return (
      <div className="chart chart--empty">
        Remplissez le tableau : première ligne les noms de séries, première colonne les
        étiquettes.
      </div>
    )
  }

  const many = data.series.length > 1
  const legend = many && (
    <ul className="chart__legend">
      {data.series.map((serie, index) => (
        <li key={serie.name}>
          <span className="chart__key" style={{ background: SERIES[index % SERIES.length] }} />
          {serie.name}
        </li>
      ))}
    </ul>
  )

  const tip = hover && (
    <div className="chart__tip" style={{ left: hover.x, top: hover.y }}>
      <strong>{hover.label}</strong>
      <span>
        {hover.serie ?? ''}
        {hover.serie && hover.value !== null && hover.value !== undefined ? ' · ' : ''}
        {hover.value !== null && hover.value !== undefined ? formatValue(hover.value) : ''}
      </span>
    </div>
  )

  if (kind === 'pie') {
    const parts = pieParts(data)
    const size = Math.min(width, height - (item.title ? 24 : 8)) - 16
    const cx = width / 2
    const cy = (height + (item.title ? 16 : 0)) / 2
    const outer = Math.max(20, size / 2)

    return (
      <div className="chart" onPointerLeave={() => setHover(null)}>
        {item.title && <span className="chart__title">{item.title}</span>}
        <svg width={width} height={height} role="img" aria-label={item.title || 'Camembert'}>
          {parts.map((part, index) => (
            <path
              key={part.label}
              d={slicePath(cx, cy, outer, outer * 0.52, part.from, part.to)}
              fill={SERIES[index % SERIES.length]}
              // Le blanc entre deux parts sépare mieux qu'un contour.
              stroke={SURFACE}
              strokeWidth={GAP}
              onPointerEnter={(event) =>
                active &&
                setHover({
                  label: part.label,
                  value: part.value,
                  serie: `${Math.round(part.share * 100)} %`,
                  x: event.nativeEvent.offsetX,
                  y: event.nativeEvent.offsetY,
                })
              }
            />
          ))}
        </svg>
        <ul className="chart__legend chart__legend--pie">
          {parts.map((part, index) => (
            <li key={part.label}>
              <span className="chart__key" style={{ background: SERIES[index % SERIES.length] }} />
              {part.label} <b>{Math.round(part.share * 100)} %</b>
            </li>
          ))}
        </ul>
        {tip}
      </div>
    )
  }

  const values = data.series.flatMap((serie) => serie.values)
  const scale = niceTicks(Math.min(...values), Math.max(...values))
  const horizontal = kind === 'bar'

  const top = PAD.top - (item.title ? 0 : 16)
  const plot = {
    x: PAD.left,
    y: top,
    w: Math.max(10, width - PAD.left - PAD.right),
    h: Math.max(10, height - top - PAD.bottom - (many ? 18 : 0)),
  }
  const span = scale.max - scale.min || 1
  const atValue = (value) => (value - scale.min) / span

  const band = (horizontal ? plot.h : plot.w) / Math.max(1, data.labels.length)
  const thickness = Math.min(BAR_MAX, Math.max(3, (band - GAP * 2) / data.series.length - GAP))

  return (
    <div className="chart" onPointerLeave={() => setHover(null)}>
      {item.title && <span className="chart__title">{item.title}</span>}

      <svg width={width} height={height} role="img" aria-label={item.title || 'Graphique'}>
        {/* Grille : filet plein d'un cran au-dessus du fond, jamais pointillé. */}
        {scale.ticks.map((tick) => {
          const ratio = atValue(tick)
          return horizontal ? (
            <line
              key={tick}
              x1={plot.x + ratio * plot.w}
              x2={plot.x + ratio * plot.w}
              y1={plot.y}
              y2={plot.y + plot.h}
              stroke={GRID}
              strokeWidth="1"
            />
          ) : (
            <line
              key={tick}
              x1={plot.x}
              x2={plot.x + plot.w}
              y1={plot.y + (1 - ratio) * plot.h}
              y2={plot.y + (1 - ratio) * plot.h}
              stroke={GRID}
              strokeWidth="1"
            />
          )
        })}

        {/* Graduations : elles portent les valeurs qu'on n'étiquette pas. */}
        {scale.ticks.map((tick) => {
          const ratio = atValue(tick)
          return horizontal ? (
            <text
              key={tick}
              className="chart__tick"
              x={plot.x + ratio * plot.w}
              y={plot.y + plot.h + 14}
              textAnchor="middle"
            >
              {formatValue(tick)}
            </text>
          ) : (
            <text
              key={tick}
              className="chart__tick"
              x={plot.x - 6}
              y={plot.y + (1 - ratio) * plot.h + 3}
              textAnchor="end"
            >
              {formatValue(tick)}
            </text>
          )
        })}

        {(kind === 'column' || kind === 'bar') &&
          data.series.map((serie, s) =>
            serie.values.map((value, index) => {
              const group = index * band
              const offset =
                group + (band - thickness * data.series.length) / 2 + s * (thickness + 0)
              const ratio = atValue(value)
              const zero = atValue(Math.max(scale.min, 0))

              const d = horizontal
                ? barPath(
                    plot.x + zero * plot.w,
                    plot.y + offset,
                    Math.max(1, (ratio - zero) * plot.w),
                    Math.max(1, thickness - GAP),
                    4,
                    'right',
                  )
                : barPath(
                    plot.x + offset,
                    plot.y + (1 - ratio) * plot.h,
                    Math.max(1, thickness - GAP),
                    Math.max(1, (ratio - zero) * plot.h),
                    4,
                    'up',
                  )

              return (
                <path
                  key={`${serie.name}-${index}`}
                  d={d}
                  fill={SERIES[s % SERIES.length]}
                  onPointerEnter={(event) =>
                    active &&
                    setHover({
                      label: data.labels[index],
                      serie: many ? serie.name : null,
                      value,
                      x: event.nativeEvent.offsetX,
                      y: event.nativeEvent.offsetY,
                    })
                  }
                />
              )
            }),
          )}

        {(kind === 'line' || kind === 'area') &&
          data.series.map((serie, s) => {
            const step = plot.w / Math.max(1, serie.values.length - 1 || 1)
            const points = serie.values.map((value, index) => ({
              x: plot.x + (serie.values.length === 1 ? plot.w / 2 : index * step),
              y: plot.y + (1 - atValue(value)) * plot.h,
              value,
              label: data.labels[index],
            }))
            const line = points.map((point) => `${point.x} ${point.y}`).join(' L ')
            const color = SERIES[s % SERIES.length]
            const base = plot.y + (1 - atValue(Math.max(scale.min, 0))) * plot.h

            return (
              <g key={serie.name}>
                {kind === 'area' && (
                  // Une aire est un lavis, jamais un aplat saturé.
                  <path
                    d={`M ${points[0].x} ${base} L ${line} L ${points[points.length - 1].x} ${base} Z`}
                    fill={color}
                    opacity="0.1"
                  />
                )}
                <path
                  d={`M ${line}`}
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {points.map((point) => (
                  <circle
                    key={point.x}
                    cx={point.x}
                    cy={point.y}
                    r="4"
                    fill={color}
                    // Anneau à la couleur du fond : le point reste lisible sur la ligne.
                    stroke={SURFACE}
                    strokeWidth={GAP}
                    onPointerEnter={(event) =>
                      active &&
                      setHover({
                        label: point.label,
                        serie: many ? serie.name : null,
                        value: point.value,
                        x: event.nativeEvent.offsetX,
                        y: event.nativeEvent.offsetY,
                      })
                    }
                  />
                ))}
              </g>
            )
          })}

        {kind === 'pixels' &&
          pixelColumns({ data, plot, band, thickness, atValue, scale }).map((cell) => (
            <rect
              key={cell.key}
              className="chart__cell"
              x={cell.x}
              y={cell.y}
              width={cell.size}
              height={cell.size}
              rx={cell.size > 5 ? 1 : 0}
              fill={SERIES[cell.serie % SERIES.length]}
              opacity={cell.partial ? 0.42 : 1}
              style={{ '--row': cell.row, '--col': cell.col }}
            />
          ))}

        {kind === 'dots' &&
          dotArea({ data, plot, band, atValue, scale }).map((dot) => (
            <circle
              key={dot.key}
              className="chart__cell"
              cx={dot.x}
              cy={dot.y}
              r={dot.r}
              fill={SERIES[dot.serie % SERIES.length]}
              opacity={dot.opacity}
              style={{ '--row': dot.row, '--col': dot.col }}
            />
          ))}

        {/* Survol des graphiques en pixels : une case invisible par étiquette. */}
        {(kind === 'pixels' || kind === 'dots') &&
          data.labels.map((label, index) => (
            <rect
              key={`hit-${index}`}
              x={plot.x + index * band}
              y={plot.y}
              width={band}
              height={plot.h}
              fill="transparent"
              onPointerEnter={(event) =>
                active &&
                setHover({
                  label,
                  serie: many ? data.series.map((serie) => `${serie.name} ${formatValue(serie.values[index])}`).join(' · ') : null,
                  value: many ? null : data.series[0].values[index],
                  x: event.nativeEvent.offsetX,
                  y: event.nativeEvent.offsetY,
                })
              }
            />
          ))}

        {/* Étiquettes de catégories, une sur n quand la place manque. */}
        {data.labels.map((label, index) => {
          const every = Math.ceil(data.labels.length / (horizontal ? 12 : 8))
          if (index % every) return null
          const center = index * band + band / 2
          return horizontal ? (
            <text
              key={label + index}
              className="chart__label"
              x={plot.x - 6}
              y={plot.y + center + 3}
              textAnchor="end"
            >
              {label}
            </text>
          ) : (
            <text
              key={label + index}
              className="chart__label"
              x={plot.x + center}
              y={plot.y + plot.h + 15}
              textAnchor="middle"
            >
              {label}
            </text>
          )
        })}
      </svg>

      {legend}
      {tip}
    </div>
  )
}

/**
 * Colonnes en cases, modèle « Bars » : chaque valeur devient une pile de carrés, et la
 * case du haut, incomplète, n'est qu'à moitié allumée. Les séries se rangent côte à côte
 * comme dans l'histogramme ordinaire.
 */
function pixelColumns({ data, plot, band, thickness, atValue, scale }) {
  const cells = []
  const width = Math.max(2, thickness - GAP)
  const unit = Math.max(3, Math.min(12, Math.round(plot.h / 16), width + 1))
  const across = Math.max(1, Math.floor((width + 1) / unit))
  const size = unit - 1
  const zero = atValue(Math.max(scale.min, 0))
  const base = plot.y + (1 - zero) * plot.h

  data.series.forEach((serie, s) => {
    serie.values.forEach((value, index) => {
      const offset = index * band + (band - thickness * data.series.length) / 2 + s * thickness
      const left = plot.x + offset + (width - (across * unit - 1)) / 2
      const height = Math.abs(atValue(value) - zero) * plot.h
      const count = height / unit
      const full = Math.floor(count)
      const rows = full + (count - full > 0.2 ? 1 : 0)
      const up = value >= 0
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < across; col++) {
          cells.push({
            key: `${s}-${index}-${row}-${col}`,
            x: left + col * unit,
            y: up ? base - (row + 1) * unit + 1 : base + row * unit,
            size,
            serie: s,
            partial: row >= full,
            row,
            col: index,
          })
        }
      }
    })
  })
  return cells
}

/**
 * Aire en matrice de points, modèle « Chart » : une trame régulière, allumée sous la
 * courbe et de plus en plus pâle vers le bas. À chaque hauteur, la série la plus basse
 * passe devant : les aires se lisent en couches.
 */
function dotArea({ data, plot, band, atValue, scale }) {
  const pitch = Math.max(6, Math.min(14, Math.round(plot.h / 14)))
  const columns = Math.max(2, Math.floor(plot.w / pitch))
  const rowsMax = Math.floor(plot.h / pitch)
  const zero = atValue(Math.max(scale.min, 0))
  const centers = data.labels.map((_, index) => plot.x + index * band + band / 2)

  // La valeur d'une série à l'abscisse x, par interpolation entre deux étiquettes.
  const valueAt = (values, x) => {
    if (x <= centers[0]) return values[0]
    if (x >= centers[centers.length - 1]) return values[values.length - 1]
    const index = centers.findIndex((center) => center >= x)
    const t = (x - centers[index - 1]) / (centers[index] - centers[index - 1])
    return values[index - 1] + (values[index] - values[index - 1]) * t
  }

  const dots = []
  for (let col = 0; col < columns; col++) {
    const x = plot.x + pitch / 2 + col * (plot.w - pitch) / Math.max(1, columns - 1)
    const heights = data.series.map((serie) => Math.max(0, atValue(valueAt(serie.values, x)) - zero) * plot.h)
    for (let row = 0; row < rowsMax; row++) {
      const level = (row + 0.5) * pitch
      // La série la plus basse qui couvre encore ce point.
      let owner = -1
      heights.forEach((height, s) => {
        if (height >= level && (owner === -1 || height < heights[owner])) owner = s
      })
      if (owner === -1) continue
      const depth = level / heights[owner]
      dots.push({
        key: `${col}-${row}`,
        x,
        y: plot.y + (1 - zero) * plot.h - level,
        r: pitch * 0.32,
        serie: owner,
        opacity: 0.25 + 0.75 * depth,
        row,
        col,
      })
    }
  }
  return dots
}
