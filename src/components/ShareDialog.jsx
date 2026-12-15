import { useEffect, useRef, useState } from 'react'
import { codeSize, encodeBoard } from '../lib/share.js'
import { IconCheck, IconCopy } from './Icons.jsx'
import { DotText } from './Pixels.jsx'
import { LightCard, ModeTabs, PixelQr, ShipButton } from './PixelUi.jsx'
import './ShareDialog.css'

const TABS = [
  { key: 'code', label: 'Code' },
  { key: 'live', label: 'Collaboration' },
  { key: 'public', label: 'Lien public' },
]
const NO_PUBLIC = TABS.filter((option) => option.key !== 'public')

/** Initiales d'un nom, pour les pastilles des participants. */
const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?'

/** « Vous, Mia et Leo » */
function listNames(names) {
  if (names.length <= 1) return names[0] ?? ''
  return `${names.slice(0, -1).join(', ')} et ${names.at(-1)}`
}

/** Les pastilles des participants, à la manière du modèle : chacune mord la précédente. */
function faces(t, people, x, y) {
  const { ctx, ratio } = t
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  people.forEach((person, index) => {
    const cx = x + 14 + index * 18
    if (index > 0) {
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.arc(cx, y, 16, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    ctx.fillStyle = person.color
    ctx.beginPath()
    ctx.arc(cx, y, 14, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.font = '600 11px -apple-system, BlinkMacSystemFont, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(initials(person.name), cx, y + 0.5)
  })
  return x + 28 + (people.length - 1) * 18
}

/** Raccourcit un texte de carte à `max` px, avec la police de la carte. */
function fit(t, text, max, style) {
  let out = text
  while (out.length > 1 && t.text(out, -999, -999, { ...style, alpha: 0 }) > max) out = `${out.slice(0, -2)}…`
  return out
}

/** Modèle « Join Call » : les visages, le nom de la salle, qui est là, et la sortie. */
function callCard(ui, width, read) {
  const W = width
  const note = { size: 12, weight: 400, alpha: 0.45 }
  return {
    name: `mb-call-${W}`,
    width: W,
    height: 56,
    rounding: 28,
    button: { right: 10, top: 10, width: 76, height: 36 },
    scale: 1,
    hop: 0.8,
    hopFrom: 'around',
    colours: ui.palettes.lagoon,
    pattern: 'lines',
    screens: [
      {
        action: 'Quitter',
        get said() {
          return read().line
        },
        draw(t) {
          const { code, people, line } = read()
          const end = faces(t, people, 14, 28)
          t.text(`Session ${code}`, end + 12, 21, { size: 13, weight: 500, alpha: 0.92 })
          t.text(fit(t, line, W - end - 12 - 100, note), end + 12, 37, note)
        },
      },
    ],
  }
}

/**
 * Partage d'un tableau : un code qui contient tout (hors ligne), une session pour
 * travailler à plusieurs, ou un lien public. Tout vient des modèles d'origine, par le
 * moteur PixelUI : les onglets sont le « Mode Switch », la session la carte « Join
 * Call », la publication la fusée de « Shipping » et les liens le « QR Code ».
 */
export default function ShareDialog({
  open,
  initialTab = 'code',
  onClose,
  settings,
  onSetting,
  supabaseReady,
  doc,
  boardName,
  session,
  peers,
  name,
  setName,
  status,
  error,
  onImportCode,
  onHost,
  onJoin,
  onLeave,
  joinLink,
  account,
  onAccount,
  onPublish,
}) {
  const [tab, setTab] = useState(initialTab)
  const [code, setCode] = useState('')
  const [received, setReceived] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [copied, setCopied] = useState('')
  const [ship, setShip] = useState({ state: 'idle' }) // idle | shipping | shipped | error
  const publishing = useRef(null)
  const call = useRef(null)
  const people = session
    ? [{ id: 'self', name: name || 'Vous', color: session.self.color }, ...peers].slice(0, 4)
    : []
  const room = useRef(null)
  room.current = {
    code: session?.code ?? '',
    people,
    line: peers.length
      ? `${listNames(['Vous', ...peers.map((peer) => peer.name)])} en ligne`
      : 'En attente des autres…',
  }

  // Quelqu'un arrive ou s'en va : la vague passe sur la carte. Seul, on attend : elle
  // repasse de temps en temps.
  const alone = Boolean(session) && peers.length === 0
  useEffect(() => {
    call.current?.wave()
  }, [peers.length])
  useEffect(() => {
    if (!alone || !open) return undefined
    const timer = setInterval(() => call.current?.wave(), 7000)
    return () => clearInterval(timer)
  }, [alone, open])

  // À l'ouverture : l'onglet demandé, sauf qu'une session en cours passe avant le code.
  useEffect(() => {
    if (open) setTab(session && initialTab === 'code' ? 'live' : initialTab)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seulement à l'ouverture
  }, [open, initialTab])

  useEffect(() => {
    if (!open) return
    let alive = true
    encodeBoard(doc, boardName)
      .then((value) => alive && setCode(value))
      .catch(() => alive && setCode(''))
    return () => {
      alive = false
    }
  }, [open, doc, boardName])

  useEffect(() => {
    if (session) setTab('live')
  }, [session])

  // Un autre tableau, un autre lien : la fusée revient au sol.
  useEffect(() => setShip({ state: 'idle' }), [boardName])

  if (!open) return null

  const copy = (value, which) => {
    navigator.clipboard?.writeText(value)
    setCopied(which)
    setTimeout(() => setCopied(''), 1600)
  }

  // La fusée décolle au clic : la publication part en même temps, et son résultat
  // s'affiche quand la fusée a quitté l'écran.
  const launch = () => {
    publishing.current = onPublish().then(
      (link) => ({ link }),
      (problem) => ({ error: problem.message }),
    )
    setShip({ state: 'shipping' })
  }

  const landed = async () => {
    const result = await publishing.current
    if (!result) return
    if (result.error) {
      setShip({ state: 'error', message: result.error })
      return
    }
    setShip({ state: 'shipped', link: result.link })
    navigator.clipboard?.writeText(result.link).catch(() => {})
  }

  const copyButton = (value, which, label) => (
    <button className="share__btn" disabled={!value} onClick={() => copy(value, which)}>
      {copied === which ? <IconCheck size={15} /> : <IconCopy size={15} />}
      {copied === which ? 'Copié' : label}
    </button>
  )

  return (
    <div className="share" onPointerDown={onClose}>
      <div className="share__panel" onPointerDown={(event) => event.stopPropagation()}>
        <div className="share__tabs">
          <ModeTabs
            options={onPublish ? TABS : NO_PUBLIC}
            value={tab}
            onChange={setTab}
            label="Façon de partager"
          />
          <button className="share__close" onClick={onClose} aria-label="Fermer">
            ✕
          </button>
        </div>

        {tab === 'code' && (
          <div className="share__body">
            <p className="share__hint">
              Ce code contient <strong>tout le tableau</strong>. Copiez-le, transmettez-le comme
              vous voulez : la personne qui le colle obtient une copie indépendante.
            </p>
            <textarea className="share__code" readOnly value={code} rows={4} />
            <div className="share__row">
              <span className="share__size">{code ? codeSize(code) : 'préparation…'}</span>
              {copyButton(code, 'code', 'Copier le code')}
            </div>

            <hr className="share__sep" />

            <p className="share__hint">Vous avez reçu un code ?</p>
            <textarea
              className="share__code"
              rows={3}
              placeholder="Collez le code ici…"
              value={received}
              onChange={(event) => setReceived(event.target.value)}
            />
            <div className="share__row">
              <span />
              <button
                className="share__btn share__btn--primary"
                disabled={!received.trim()}
                onClick={() => onImportCode(received.trim())}
              >
                Ouvrir ce tableau
              </button>
            </div>
          </div>
        )}

        {tab === 'live' && (
          <div className="share__body">
            <label className="share__field">
              <span>Votre nom</span>
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={24} />
            </label>

            {session ? (
              <>
                <LightCard
                  className="call"
                  build={(ui, width) => callCard(ui, width, () => room.current)}
                  data={`${session.code}/${room.current.line}/${people.map((person) => `${person.name}:${person.color}`).join(',')}`}
                  onPress={() => {
                    onLeave()
                    return true
                  }}
                  handleRef={call}
                />

                <div className="share__invite">
                  <PixelQr value={joinLink} name={`session-${session.code}`} />
                  <div className="share__invite-text">
                    <p className="share__hint">
                      Scannez ou envoyez le lien : il ouvre le tableau et propose de rejoindre la
                      session. Le code se saisit aussi à la main.
                    </p>
                    <DotText text={session.code} cell={3} className="share__pin" />
                    <div className="share__actions">
                      {copyButton(joinLink, 'link', 'Copier le lien')}
                      {copyButton(session.code, 'pin', 'Code')}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <p className="share__hint">
                  {settings.p2p
                    ? 'Une session met les navigateurs en relation directe, sans service au milieu. Il faut alors que le réseau le permette, et la session se réorganise quand celui qui l’a ouverte s’en va.'
                    : 'Une session passe par Supabase, qui tient le canal et la liste des participants. Une coupure se répare toute seule, et personne n’a de rôle particulier.'}
                </p>

                <label className="share__switch">
                  <input
                    type="checkbox"
                    checked={settings.p2p}
                    onChange={(event) => onSetting('p2p', event.target.checked)}
                  />
                  <span>
                    Passer en pair-à-pair
                    <em>
                      {supabaseReady
                        ? 'Sans service au milieu : utile sur un réseau local sans internet.'
                        : 'Supabase n’est pas configuré : le pair-à-pair est le seul transport disponible.'}
                    </em>
                  </span>
                </label>
                <div className="share__row">
                  <span />
                  <button
                    className="share__btn share__btn--primary"
                    disabled={status === 'connecting'}
                    onClick={onHost}
                  >
                    {status === 'connecting' ? 'Connexion…' : 'Ouvrir une session'}
                  </button>
                </div>

                <hr className="share__sep" />

                <label className="share__field">
                  <span>Rejoindre avec un code</span>
                  <input
                    value={joinCode}
                    placeholder="par ex. k7x2mq"
                    onChange={(event) => setJoinCode(event.target.value.trim().toLowerCase())}
                  />
                </label>
                <div className="share__row">
                  <span />
                  <button
                    className="share__btn"
                    disabled={!joinCode || status === 'connecting'}
                    onClick={() => onJoin(joinCode)}
                  >
                    Rejoindre
                  </button>
                </div>
              </>
            )}

            {error && <p className="share__error">{error}</p>}
          </div>
        )}

        {tab === 'public' && onPublish && (
          <div className="share__body">
            <p className="share__hint">
              Un lien que tout le monde peut ouvrir, sans compte : la personne obtient une copie
              du tableau tel qu’il est publié. Le tableau reste à vous.
            </p>

            {!account ? (
              <div className="share__row">
                <span className="share__size">Il faut un compte pour publier.</span>
                <button className="share__btn share__btn--primary" onClick={onAccount}>
                  Se connecter
                </button>
              </div>
            ) : (
              <>
                {/* Modèle « Shipping » : la fusée décolle, la publication part avec elle. */}
                <div className="ship-row">
                  <ShipButton
                    label="Publier ce tableau"
                    going="Publication"
                    done="Publié"
                    onLaunch={launch}
                    onShipped={landed}
                  />
                </div>

                {ship.state === 'error' && <p className="share__error">{ship.message}</p>}

                {ship.state === 'shipped' && (
                  <div className="share__invite">
                    <PixelQr value={ship.link} name={`${boardName}-lien`} />
                    <div className="share__invite-text">
                      <input className="share__link" readOnly value={ship.link} onFocus={(event) => event.target.select()} />
                      <div className="share__actions">{copyButton(ship.link, 'public', 'Copier le lien')}</div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
