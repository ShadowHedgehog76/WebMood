/**
 * Jeu d'icônes en SVG inline : pas de dépendance, elles héritent de `currentColor`
 * et restent nettes à toutes les tailles.
 */

function Icon({ size = 19, children, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const IconCursor = (props) => (
  <Icon {...props}>
    <path d="M5 3.5 5 18l3.9-3.7 2.5 5.6 2.3-1-2.5-5.5 5.4-.2Z" fill="currentColor" strokeWidth="1.4" />
  </Icon>
)

export const IconPen = (props) => (
  <Icon {...props}>
    <path d="M12 20h8" />
    <path d="M16.2 3.8a2 2 0 0 1 2.8 2.8L8.4 17.2 4 18.5l1.3-4.4Z" />
  </Icon>
)

export const IconMarker = (props) => (
  <Icon {...props}>
    <path d="M8.5 16.5 4 18l1.5-4.5 8.6-8.6a2.4 2.4 0 0 1 3.4 3.4Z" />
    <path d="M13 6.6 17.4 11" />
    <path d="M3.5 21h9" strokeWidth="2.4" />
  </Icon>
)

export const IconPicker = (props) => (
  <Icon {...props}>
    <path d="m15.5 4.5 4 4" />
    <path d="M17.8 6.8 9 15.6l-.6 3 3-.6 8.8-8.8a1.9 1.9 0 0 0 0-2.7l-.7-.7a1.9 1.9 0 0 0-2.7 0Z" />
    <path d="m7.5 17-3.2 3.2" />
  </Icon>
)

export const IconStrokeEraser = (props) => (
  <Icon {...props}>
    <path d="M4 18.5c4-9 8-11 11-8s-3 6.5-5 3.5 3-7.5 7-3.5" />
    <path d="M14 20.5h7" strokeWidth="2.4" />
  </Icon>
)

export const IconEraser = (props) => (
  <Icon {...props}>
    <path d="M11 20h9" />
    <path d="M3.9 14.6 10 8.4a2 2 0 0 1 2.8 0l4.3 4.3a2 2 0 0 1 0 2.8l-4.6 4.6H8.4l-4.5-4.5a2 2 0 0 1 0-1Z" />
  </Icon>
)

export const IconLink = (props) => (
  <Icon {...props}>
    <path d="M4 18c4.5 0 5.5-2.5 6-6s1.5-6 6-6" />
    <path d="m13.5 3.5 2.8 2.5-2.8 2.5" />
    <circle cx="4" cy="18" r="1.6" fill="currentColor" stroke="none" />
  </Icon>
)

export const IconGroup = (props) => (
  <Icon {...props}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" strokeDasharray="4 3" />
    <path d="M7 8.5h5" />
  </Icon>
)

export const IconHand = (props) => (
  <Icon {...props}>
    <path d="M8 12.5V5.6a1.4 1.4 0 0 1 2.8 0v5.6" />
    <path d="M10.8 11.2V4.4a1.4 1.4 0 0 1 2.8 0v6.8" />
    <path d="M13.6 11.2V6.4a1.4 1.4 0 0 1 2.8 0V15a5.5 5.5 0 0 1-5.5 5.5h-.6A5.3 5.3 0 0 1 5 15.2l-.4-2.4a1.3 1.3 0 0 1 2.4-.9l1 2.1" />
  </Icon>
)

export const IconImage = (props) => (
  <Icon {...props}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
    <circle cx="8.6" cy="9.6" r="1.5" />
    <path d="m4.5 17.5 4.4-4.4 3 3 3.4-3.4 4.2 4.2" />
  </Icon>
)

export const IconCode = (props) => (
  <Icon {...props}>
    <path d="m9 8-4.5 4L9 16" />
    <path d="m15 8 4.5 4L15 16" />
  </Icon>
)

export const IconSketch = (props) => (
  <Icon {...props}>
    <path d="m11 3.5 1.7 4.3 4.3 1.7-4.3 1.7L11 15.5 9.3 11.2 5 9.5l4.3-1.7Z" />
    <path d="m18 15.5.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8Z" />
  </Icon>
)

export const IconUndo = (props) => (
  <Icon {...props}>
    <path d="M9.5 14.5 5 10l4.5-4.5" />
    <path d="M5 10h9a5 5 0 0 1 0 10h-3.5" />
  </Icon>
)

export const IconRedo = (props) => (
  <Icon {...props}>
    <path d="M14.5 14.5 19 10l-4.5-4.5" />
    <path d="M19 10h-9a5 5 0 0 0 0 10h3.5" />
  </Icon>
)

export const IconTrash = (props) => (
  <Icon {...props}>
    <path d="M4.5 7h15" />
    <path d="M9.5 7V5.4A1.4 1.4 0 0 1 11 4h2a1.4 1.4 0 0 1 1.5 1.4V7" />
    <path d="m6.8 7 .9 12.1A1.9 1.9 0 0 0 9.6 21h4.8a1.9 1.9 0 0 0 1.9-1.9L17.2 7" />
    <path d="M10.5 11v6M13.5 11v6" />
  </Icon>
)

export const IconMinus = (props) => (
  <Icon {...props}>
    <path d="M5.5 12h13" />
  </Icon>
)

export const IconPlus = (props) => (
  <Icon {...props}>
    <path d="M12 5.5v13M5.5 12h13" />
  </Icon>
)

export const IconDownload = (props) => (
  <Icon {...props}>
    <path d="M12 4v10" />
    <path d="m8 10.5 4 4 4-4" />
    <path d="M5 19.5h14" />
  </Icon>
)

export const IconPause = (props) => (
  <Icon {...props}>
    <path d="M9.5 5v14M14.5 5v14" />
  </Icon>
)

export const IconPlay = (props) => (
  <Icon {...props}>
    <path d="M7.5 4.8 19 12 7.5 19.2Z" fill="currentColor" strokeWidth="1.4" />
  </Icon>
)

export const IconSquare = (props) => (
  <Icon {...props}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
  </Icon>
)

export const IconCircle = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="8.5" />
  </Icon>
)

export const IconTriangle = (props) => (
  <Icon {...props}>
    <path d="M12 4.5 20.5 19.5H3.5Z" />
  </Icon>
)

export const IconDiamond = (props) => (
  <Icon {...props}>
    <path d="M12 3.5 20.5 12 12 20.5 3.5 12Z" />
  </Icon>
)

export const IconFreeform = (props) => (
  <Icon {...props}>
    <path d="M3.5 15.5c2.5-8 5-8 6.5-3.5s3 6 5 3 3.5-6 5.5-6.5" />
  </Icon>
)

export const IconArc = (props) => (
  <Icon {...props}>
    <path d="M4 19c0-8 6-14 15-14" />
    <circle cx="4" cy="19" r="2" fill="currentColor" stroke="none" />
    <circle cx="19" cy="5" r="2" fill="currentColor" stroke="none" />
  </Icon>
)

export const IconLine = (props) => (
  <Icon {...props}>
    <path d="M4.5 19.5 19.5 4.5" />
  </Icon>
)

export const IconArrow = (props) => (
  <Icon {...props}>
    <path d="M4.5 19.5 19.5 4.5" />
    <path d="M12.5 4.5h7v7" />
  </Icon>
)

export const IconFill = (props) => (
  <Icon {...props}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
    <path d="M3.5 14 14 3.5M3.5 19.5 19.5 3.5M8.5 20.5 20.5 8.5M14 20.5l6.5-6.5" strokeWidth="1.1" opacity="0.8" />
  </Icon>
)

export const IconBoardPlus = (props) => (
  <Icon {...props}>
    <path d="M20.5 12.5v-6a2 2 0 0 0-2-2h-13a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h7" />
    <path d="M17.5 15.5v6M14.5 18.5h6" />
  </Icon>
)

export const IconBraces = (props) => (
  <Icon {...props}>
    <path d="M9 3.5c-2 0-2.5 1-2.5 3s0 3.5-2.5 3.5c2.5 0 2.5 1.5 2.5 3.5s.5 3 2.5 3" />
    <path d="M15 3.5c2 0 2.5 1 2.5 3s0 3.5 2.5 3.5c-2.5 0-2.5 1.5-2.5 3.5s-.5 3-2.5 3" />
  </Icon>
)

export const IconUpload = (props) => (
  <Icon {...props}>
    <path d="M12 15.5v-11" />
    <path d="m8 8.5 4-4 4 4" />
    <path d="M5 15.5v3a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-3" />
  </Icon>
)

export const IconExportSelection = (props) => (
  <Icon {...props}>
    <rect x="3.5" y="3.5" width="12" height="12" rx="2" strokeDasharray="3.5 2.6" />
    <path d="M17 12.5v7" />
    <path d="m14 16.5 3 3 3-3" />
  </Icon>
)

export const IconLibrary = (props) => (
  <Icon {...props}>
    <rect x="3.2" y="4.4" width="4.6" height="15.2" rx="1.1" />
    <rect x="9.6" y="4.4" width="4.6" height="15.2" rx="1.1" />
    <path d="m16.4 6.2 3.4-.9 3.1 13.5-3.4.9z" transform="translate(-2.2 0)" />
  </Icon>
)

export const IconSwatch = (props) => (
  <Icon {...props}>
    <rect x="3.4" y="5" width="4.4" height="14" rx="1" />
    <rect x="9.8" y="5" width="4.4" height="14" rx="1" />
    <rect x="16.2" y="5" width="4.4" height="14" rx="1" />
  </Icon>
)

const CHART_GLYPHS = {
  column: (
    <>
      <path d="M5 19V11" />
      <path d="M12 19V5.5" />
      <path d="M19 19v-5" />
    </>
  ),
  bar: (
    <>
      <path d="M5 6h9" />
      <path d="M5 12h13.5" />
      <path d="M5 18h6" />
    </>
  ),
  line: <path d="m4 16 4.6-5.4 3.8 3L20 7" />,
  area: (
    <>
      <path d="m4 16 4.6-5.4 3.8 3L20 7" />
      <path d="M4 16v3h16V7" opacity="0.45" />
    </>
  ),
  pie: (
    <>
      <circle cx="12" cy="12" r="7.6" />
      <path d="M12 4.4V12h7.6" />
    </>
  ),
  // Colonnes faites de cases : le modèle « Bars ».
  pixels: (
    <g fill="currentColor" stroke="none">
      <rect x="4" y="15.5" width="3.5" height="3.5" rx="0.6" />
      <rect x="4" y="11" width="3.5" height="3.5" rx="0.6" />
      <rect x="10.25" y="15.5" width="3.5" height="3.5" rx="0.6" />
      <rect x="10.25" y="11" width="3.5" height="3.5" rx="0.6" />
      <rect x="10.25" y="6.5" width="3.5" height="3.5" rx="0.6" />
      <rect x="16.5" y="15.5" width="3.5" height="3.5" rx="0.6" opacity="0.45" />
    </g>
  ),
  // Une aire en matrice de points : le modèle « Chart ».
  dots: (
    <g fill="currentColor" stroke="none">
      {[
        [5, 18], [5, 14.5], [9, 18], [9, 14.5], [9, 11], [13, 18], [13, 14.5],
        [17, 18], [17, 14.5], [17, 11], [17, 7.5],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.35" />
      ))}
    </g>
  ),
}

export const IconChart = ({ kind = 'column', ...props }) => (
  <Icon {...props}>{CHART_GLYPHS[kind] ?? CHART_GLYPHS.column}</Icon>
)

export const IconCrop = (props) => (
  <Icon {...props}>
    <path d="M6.5 2.6v14.9h14.9" />
    <path d="M2.6 6.5h14.9v14.9" />
  </Icon>
)

/** Les masques se reconnaissent à leur silhouette : on dessine la découpe elle-même. */
const MASK_SHAPES = {
  none: <rect x="4" y="5.5" width="16" height="13" rx="1.6" strokeDasharray="3 2.4" />,
  circle: <ellipse cx="12" cy="12" rx="8" ry="6.5" />,
  rounded: <rect x="4" y="5.5" width="16" height="13" rx="4.2" />,
  diamond: <path d="M12 4.4 19.6 12 12 19.6 4.4 12Z" />,
  triangle: <path d="M12 4.6 20 19.4H4Z" />,
  hexagon: <path d="M8 5.2h8l4 6.8-4 6.8H8l-4-6.8Z" />,
  arch: <path d="M5 19.4v-6.6A7 7 0 0 1 19 12.8v6.6Z" />,
}

export const IconMask = ({ kind = 'none', ...props }) => (
  <Icon {...props}>{MASK_SHAPES[kind] ?? MASK_SHAPES.none}</Icon>
)

export const IconLasso = (props) => (
  <Icon {...props}>
    <path d="M12 4.2c4.4 0 8 2.2 8 5s-3.6 5-8 5-8-2.2-8-5 3.6-5 8-5Z" strokeDasharray="3 2.6" />
    <path d="M8.4 13.8c-.5 1.5-.2 2.6.6 3.3" />
    <circle cx="9.6" cy="18.4" r="1.7" />
  </Icon>
)

export const IconUser = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="8.5" r="3.8" />
    <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
  </Icon>
)

export const IconHelp = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M9.6 9.4a2.5 2.5 0 1 1 3.2 2.5c-.6.2-.8.7-.8 1.3v.4" />
    <circle cx="12" cy="16.4" r="1" fill="currentColor" stroke="none" />
  </Icon>
)

export const IconShare = (props) => (
  <Icon {...props}>
    <circle cx="17.5" cy="5.5" r="2.8" />
    <circle cx="6" cy="12" r="2.8" />
    <circle cx="17.5" cy="18.5" r="2.8" />
    <path d="m8.5 10.6 6.6-3.7M8.5 13.4l6.6 3.7" />
  </Icon>
)

export const IconCopy = (props) => (
  <Icon {...props}>
    <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
    <path d="M15.5 5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" />
  </Icon>
)

export const IconText = (props) => (
  <Icon {...props}>
    <path d="M5 6.5V4.5h14v2M12 4.5v15M9 19.5h6" />
  </Icon>
)

export const IconNote = (props) => (
  <Icon {...props}>
    <path d="M4.5 5.5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v9l-5 5h-9a1 1 0 0 1-1-1Z" />
    <path d="M19.5 14.5h-4a1 1 0 0 0-1 1v4" />
  </Icon>
)

/** Icône d'alignement : le repère et deux blocs qui s'y collent. */
export const IconAlign = ({ mode = 'left', ...props }) => {
  const vertical = mode === 'top' || mode === 'centerY' || mode === 'bottom'
  const axis = vertical ? mode.replace('top', 'left').replace('bottom', 'right').replace('centerY', 'centerX') : mode
  const guide = axis === 'left' ? 4 : axis === 'right' ? 20 : 12
  const bar = (y, width) => {
    const x = axis === 'left' ? 5.5 : axis === 'right' ? 18.5 - width : 12 - width / 2
    return <rect x={x} y={y} width={width} height="5" rx="1.6" />
  }
  return (
    <Icon {...props}>
      <g transform={vertical ? 'rotate(90 12 12)' : undefined}>
        <path d={`M${guide} 3.5v17`} strokeWidth="1.9" />
        {bar(5.2, 13)}
        {bar(13.8, 8)}
      </g>
    </Icon>
  )
}

export const IconCheck = (props) => (
  <Icon {...props}>
    <path d="m5 12.5 4.5 4.5L19 7" strokeWidth="2.4" />
  </Icon>
)

export const IconTree = (props) => (
  <Icon {...props}>
    <rect x="8.5" y="2.5" width="7" height="4.5" rx="1.4" />
    <rect x="2.5" y="16.5" width="7" height="4.5" rx="1.4" />
    <rect x="14.5" y="16.5" width="7" height="4.5" rx="1.4" />
    <path d="M12 7v3.5M6 16.5V12h12v4.5" />
  </Icon>
)

export const IconOutline = (props) => (
  <Icon {...props}>
    <path d="M3.5 5h17M7.5 10.5h13M11.5 16h9M11.5 21h9" />
  </Icon>
)

export const IconRadial = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="2.6" />
    <circle cx="12" cy="3.8" r="1.8" />
    <circle cx="19.4" cy="16" r="1.8" />
    <circle cx="4.6" cy="16" r="1.8" />
    <path d="M12 9.4V5.6M13.6 13.3l4.2 1.9M10.4 13.3l-4.2 1.9" />
  </Icon>
)

export const IconMindmap = (props) => (
  <Icon {...props}>
    <rect x="9" y="9.5" width="6" height="5" rx="1.5" />
    <rect x="17.5" y="3.5" width="5" height="4" rx="1.4" />
    <rect x="17.5" y="16.5" width="5" height="4" rx="1.4" />
    <rect x="1.5" y="10" width="5" height="4" rx="1.4" />
    <path d="M15 12c2.5 0 2.5-6.5 5-6.5M15 12c2.5 0 2.5 6.5 5 6.5M9 12H6.5" />
  </Icon>
)

/** Aperçu d'un style de fil : trait, avec ou sans pointe à chaque bout. */
export const IconArrowStyle = ({ start, end, ...props }) => (
  <Icon {...props}>
    <path d="M5 12h14" />
    {start && <path d="m9 8-4 4 4 4" />}
    {end && <path d="m15 8 4 4-4 4" />}
  </Icon>
)

export const IconLock = ({ open = false, ...props }) => (
  <Icon {...props}>
    <rect x="4.5" y="10.5" width="15" height="9.5" rx="2" />
    {open ? <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 6.8-1.2" /> : <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />}
    <path d="M12 14v2.5" />
  </Icon>
)

/** Aperçu du tracé d'une connexion : courbe, équerre ou droite. */
export const IconLinkStyle = ({ style = 'curve', ...props }) => (
  <Icon {...props}>
    {style === 'curve' && <path d="M4 18C4 9 20 15 20 6" />}
    {style === 'elbow' && <path d="M4 18h7V6h9" />}
    {style === 'straight' && <path d="M4 18 20 6" />}
    <circle cx="4" cy="18" r="1.8" fill="currentColor" stroke="none" />
    <circle cx="20" cy="6" r="1.8" fill="currentColor" stroke="none" />
  </Icon>
)

/** Redresser un tracé : la baguette qui transforme le gribouillis en forme nette. */
export const IconStraighten = (props) => (
  <Icon {...props}>
    <path d="M3 21 14.5 9.5" />
    <path d="m16.5 3.2 1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1Z" fill="currentColor" strokeWidth="1.2" />
    <path d="M6.5 4v3M5 5.5h3" />
  </Icon>
)

export const IconFrame = (props) => (
  <Icon {...props}>
    <rect x="3.5" y="6" width="17" height="12" rx="2" />
    <path d="M3.5 9.5h17" />
  </Icon>
)

export const IconSearch = (props) => (
  <Icon {...props}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </Icon>
)

export const IconLaser = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
    <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
    <path d="m5.9 5.9 2.1 2.1M16 16l2.1 2.1M18.1 5.9 16 8M8 16l-2.1 2.1" opacity="0.55" />
  </Icon>
)

export const IconVote = (props) => (
  <Icon {...props}>
    <circle cx="9" cy="9" r="4" fill="currentColor" stroke="none" />
    <circle cx="16" cy="15" r="4" />
  </Icon>
)

export const IconTimer = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="13.5" r="7.5" />
    <path d="M12 9.8v3.7l2.4 1.6" />
    <path d="M9.5 2.8h5" />
  </Icon>
)

export const IconMic = (props) => (
  <Icon {...props}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
    <path d="M12 17.5V21" />
  </Icon>
)

export const IconTable = (props) => (
  <Icon {...props}>
    <rect x="3.5" y="5" width="17" height="14" rx="2" />
    <path d="M3.5 9.5h17M9.5 9.5V19M15 9.5V19" />
  </Icon>
)

export const IconBrush = ({ paste = false, ...props }) => (
  <Icon {...props}>
    <path d="M8.5 14.5 15.8 4.9a2 2 0 0 1 3.2 2.4L11.6 17" />
    <path d="M8.5 14.5 11.6 17" />
    {paste ? (
      <path d="M4 21c1.6 0 2.6-.7 3.2-1.8.5-1-.2-2.2-1.3-2.2-1 0-1.9.8-1.9 1.9 0 .9-.6 1.6-1 2.1Z" fill="currentColor" strokeWidth="1.2" />
    ) : (
      <path d="M4 21c1.6 0 2.6-.7 3.2-1.8.5-1-.2-2.2-1.3-2.2-1 0-1.9.8-1.9 1.9 0 .9-.6 1.6-1 2.1Z" />
    )}
  </Icon>
)

export const IconRowPlus = ({ minus = false, column = false, ...props }) => (
  <Icon {...props}>
    {column ? (
      <>
        <rect x="3.5" y="5" width="17" height="14" rx="2" />
        <path d="M12 5v14" />
      </>
    ) : (
      <>
        <rect x="3.5" y="5" width="17" height="14" rx="2" />
        <path d="M3.5 12h17" />
      </>
    )}
    <path d={minus ? 'M15.5 21.5h5' : 'M18 19v5M15.5 21.5h5'} />
  </Icon>
)

export const IconMarkdown = (props) => (
  <Icon {...props}>
    <rect x="2.5" y="6" width="19" height="12" rx="2" />
    <path d="M6 15V9l2.4 3L10.8 9v6" />
    <path d="M14.6 9v6M14.6 15l-1.5-1.8M14.6 15l1.5-1.8" />
  </Icon>
)

/** Aperçu d'un type de trait : plein, tirets, pointillés, tiret-point, double. */
export const IconDash = ({ dash = 'solid', ...props }) => (
  <Icon {...props} strokeWidth="2.2">
    {dash === 'double' ? (
      <>
        <path d="M3 9.5h18" />
        <path d="M3 14.5h18" />
      </>
    ) : (
      <path
        d="M3 12h18"
        strokeDasharray={
          { dashed: '5 3.4', dotted: '0.1 3.6', dashdot: '5.5 3 0.1 3' }[dash] ?? undefined
        }
      />
    )}
  </Icon>
)

export const IconSettings = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="3.1" />
    <path d="M19.4 14.5a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.56-1.1 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.56V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1.03Z" />
  </Icon>
)

export const IconMagnet = (props) => (
  <Icon {...props}>
    <path d="M6 4.5v7a6 6 0 0 0 12 0v-7" />
    <path d="M6 10.5h4.5M13.5 10.5H18" />
    <path d="M6 4.5h4.5M13.5 4.5H18" />
  </Icon>
)

export const IconGrid = (props) => (
  <Icon {...props}>
    <circle cx="6" cy="6" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="6" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="18" cy="6" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="6" cy="12" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="18" cy="12" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="6" cy="18" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="18" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="18" cy="18" r="1.1" fill="currentColor" stroke="none" />
  </Icon>
)

/** Aperçu d'un pinceau : le même geste, posé de six façons. */
export const IconStrokeBrush = ({ kind = 'plain', ...props }) => (
  <Icon {...props}>
    {kind === 'plain' && <path d="M3.5 16.5c4-9 13-9 17 0" strokeWidth="2" />}

    {kind === 'brush' && (
      <path
        d="M3.5 16.5c4-9 13-9 17 0-4-6.4-13-6.4-17 0Z"
        fill="currentColor"
        stroke="none"
      />
    )}

    {kind === 'calligraphy' && (
      <path
        d="M3.5 16.5c4-9 13-9 17 0l-2.2 2.2c-3.4-7-10.6-7-14 0Z"
        fill="currentColor"
        stroke="none"
      />
    )}

    {kind === 'pencil' && (
      <>
        <path d="M3.5 16.5c4-9 13-9 17 0" strokeWidth="1.1" opacity="0.85" />
        <path d="M4.4 17.4c4-9 13-9 17 0" strokeWidth="0.9" opacity="0.5" />
        <path d="M3 15.6c4-9 13-9 17 0" strokeWidth="0.9" opacity="0.5" />
      </>
    )}

    {kind === 'spray' && (
      <g fill="currentColor" stroke="none">
        {[
          [4, 15.5, 1.1], [6.6, 12.6, 0.8], [9.4, 10.9, 1.2], [12.6, 10.6, 0.8],
          [15.6, 11.6, 1.1], [18, 13.6, 0.8], [20, 16.4, 1.1], [7.4, 15, 0.6],
          [11.4, 13.2, 0.6], [16.4, 14.6, 0.6],
        ].map(([x, y, r], index) => (
          <circle key={index} cx={x} cy={y} r={r} />
        ))}
      </g>
    )}

    {kind === 'neon' && (
      <>
        <path d="M3.5 16.5c4-9 13-9 17 0" strokeWidth="4.5" opacity="0.28" />
        <path d="M3.5 16.5c4-9 13-9 17 0" strokeWidth="1.2" />
      </>
    )}
  </Icon>
)

export const IconBucket = (props) => (
  <Icon {...props}>
    <path d="M5.5 10.2 12 3.7l7.2 7.2a1.2 1.2 0 0 1 0 1.7l-5.5 5.5a1.2 1.2 0 0 1-1.7 0l-6.5-6.5a1.2 1.2 0 0 1 0-1.4Z" />
    <path d="M8.8 6.9 6.4 4.5" />
    <path d="M20.5 15.5c1 1.4 1.5 2.4 1.5 3.1a1.6 1.6 0 0 1-3.2 0c0-.7.5-1.7 1.7-3.1Z" fill="currentColor" strokeWidth="1.2" />
  </Icon>
)

export const IconMap = (props) => (
  <Icon {...props}>
    <path d="M9 4.5 3.5 6.8v12.7L9 17.2l6 2.3 5.5-2.3V4.5L15 6.8Z" />
    <path d="M9 4.5v12.7M15 6.8v12.7" />
  </Icon>
)
