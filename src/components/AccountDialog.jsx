import { useEffect, useRef, useState } from 'react'
import { PixelArt } from './Pixels.jsx'
import { DayNight, LightCard } from './PixelUi.jsx'
import './AccountDialog.css'

const plural = (count, word) => `${count} ${word}${count > 1 ? 'x' : ''}`

/** Raccourcit un texte de carte à `max` px, avec la police de la carte. */
function fit(t, text, max, style) {
  let out = text
  while (out.length > 1 && t.text(out, -999, -999, { ...style, alpha: 0 }) > max) out = `${out.slice(0, -2)}…`
  return out
}

/**
 * Modèle « Deploy », écran par écran : l'état du compte et le bouton d'envoi, puis le
 * compte rendu de l'envoi. Les écrans lisent `read()`, toujours à jour.
 */
function deployCard(ui, width, read) {
  const W = width
  const note = { size: 12, weight: 400, alpha: 0.45 }
  return {
    name: `mb-account-${W}`,
    width: W,
    height: 230,
    rounding: 22,
    button: { left: 16, right: 16, bottom: 16, height: 40 },
    scale: 0.9,
    colours: ui.palettes.orchid,
    pattern: 'rings',
    patterns: { lines: 'columns' },
    screens: [
      {
        get action() {
          const { busy, local } = read()
          if (busy === 'push') return 'Envoi en cours…'
          if (busy === 'pull') return 'Récupération…'
          return `Envoyer ${plural(local, 'tableau')} en ligne`
        },
        get said() {
          const { online, local } = read()
          return `${plural(online, 'tableau')} en ligne, ${plural(local, 'tableau')} sur cet appareil.`
        },
        draw(t) {
          const { email, online, local } = read()
          t.text('Votre compte', 18, 24, { size: 13, weight: 500, alpha: 0.92 })
          t.text(fit(t, email, W / 2 - 10, note), W - 18, 24, { ...note, align: 'right' })
          t.figureWithUnit(String(online), online > 1 ? 'tableaux en ligne' : 'tableau en ligne', 60, W / 2)
          t.panel(14, 88, W - 28, 72)
          t.rows(
            [
              ['Sur cet appareil', plural(local, 'tableau')],
              ['Synchronisation', 'automatique'],
            ],
            106,
            28,
            W - 28,
          )
        },
      },
      {
        action: 'Terminé',
        get said() {
          const { deployed } = read()
          return deployed ? `${plural(deployed.count, 'tableau')} envoyé${deployed.count > 1 ? 's' : ''}.` : ''
        },
        draw(t) {
          const { deployed, online, local } = read()
          const sent = deployed ?? { count: 0, seconds: 0 }
          t.art(['010', '111', '010'], 18, 20, { 1: ui.colors.green })
          t.text('En ligne', 32, 24, { size: 13, weight: 500, alpha: 0.92 })
          t.text(`En ${sent.seconds.toFixed(1).replace('.', ',')} s`, W - 18, 24, { ...note, align: 'right' })
          t.figureWithUnit(String(sent.count), sent.count > 1 ? 'tableaux envoyés' : 'tableau envoyé', 60, W / 2)
          t.panel(14, 88, W - 28, 72)
          t.rows(
            [
              ['En ligne', plural(online, 'tableau')],
              ['Sur cet appareil', plural(local, 'tableau')],
            ],
            106,
            28,
            W - 28,
          )
        },
      },
    ],
  }
}

/**
 * Compte : connexion par mot de passe et création de compte. Le serveur n'envoie pas de
 * courriel : pas de lien de connexion, et un compte créé est utilisable tout de suite.
 * Une fois connecté, les tableaux suivent d'un appareil à l'autre.
 *
 * Connecté, le compte est une carte « Deploy » du moteur d'origine : le chiffre en
 * pixels, les lignes d'infos, le bouton d'envoi, et la vague de lumière qui passe sur la
 * carte pendant l'envoi puis à l'arrivée. L'apparence (clair / sombre) est le « Day
 * Night » d'origine ; elle reste là même quand le site n'a pas de serveur de comptes.
 */
export default function AccountDialog({
  open,
  user,
  cloudReady,
  stats,
  theme,
  onTheme,
  onClose,
  onSignIn,
  onSignUp,
  onSignOut,
  onPushAll,
  onPullAll,
  onWipeCloud,
  onDeleteAccount,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(null) // 'push' | 'pull' | 'auth' | 'danger'
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [deployed, setDeployed] = useState(null) // { count, seconds } après un envoi
  const [danger, setDanger] = useState(null) // 'wipe' | 'delete' : confirmation en cours
  const [typed, setTyped] = useState('')
  const card = useRef(null)
  const info = useRef(null)
  info.current = { email: user?.email ?? '', online: stats.online, local: stats.local, deployed, busy }

  // Pendant un envoi ou une récupération, la vague repasse sur la carte.
  const working = busy === 'push' || busy === 'pull'
  useEffect(() => {
    if (!working) return undefined
    card.current?.wave()
    const timer = setInterval(() => card.current?.wave(), 2400)
    return () => clearInterval(timer)
  }, [working])

  if (!open) return null

  const run = async (action, message, kind = 'auth') => {
    setBusy(kind)
    setError(null)
    setNotice(null)
    try {
      const result = await action()
      if (message) setNotice(typeof message === 'function' ? message(result) : message)
      return result
    } catch (problem) {
      setError(problem.message)
      return undefined
    } finally {
      setBusy(null)
    }
  }

  const deploy = async () => {
    const started = performance.now()
    const count = await run(onPushAll, null, 'push')
    if (count === undefined) return
    const result = { count, seconds: (performance.now() - started) / 1000 }
    setDeployed(result)
    // L'écran d'arrivée se dessine avec le résultat, puis la vague y mène.
    info.current = { ...info.current, deployed: result, busy: null }
    card.current?.repaint()
    card.current?.press()
  }

  // Le bouton de la carte : sur le premier écran, c'est l'envoi ; sur le second,
  // « Terminé » ramène au premier, comme dans le modèle.
  const pressCard = (screen) => {
    if (screen !== 0) return false
    if (!busy) deploy()
    return true
  }

  const appearance = (
    <div className="account__appearance">
      <span>
        Apparence
        <small>{theme === 'dark' ? 'Thème sombre' : 'Thème clair'}</small>
      </span>
      <DayNight onChange={onTheme} label="Thème clair" />
    </div>
  )

  return (
    <div className="account" onPointerDown={onClose}>
      <div className="account__panel" onPointerDown={(event) => event.stopPropagation()}>
        <button className="account__close" onClick={onClose} aria-label="Fermer">
          ✕
        </button>

        {!cloudReady ? (
          <>
            <div className="account__card">
              <PixelArt name="globe" cell={3} className="account__icon" />
              <p className="account__eyebrow">Sans compte</p>
              <p className="account__hint account__hint--center">
                Ce site n’a pas de serveur de comptes : vos tableaux restent dans ce
                navigateur, et tout fonctionne quand même.
              </p>
            </div>
            {appearance}
          </>
        ) : user ? (
          <>
            <LightCard
              className="account__deploy"
              build={(ui, width) => deployCard(ui, width, () => info.current)}
              data={`${stats.online}/${stats.local}/${busy}/${deployed?.count}/${user.email}`}
              onPress={pressCard}
              handleRef={card}
            />
            <button
              className="account__pull"
              disabled={Boolean(busy)}
              onClick={() =>
                run(
                  onPullAll,
                  (count) =>
                    count
                      ? `${plural(count, 'tableau')} récupéré${count > 1 ? 's' : ''} : ce qui était en ligne a remplacé les copies locales.`
                      : 'Aucun tableau en ligne.',
                  'pull',
                )
              }
            >
              {busy === 'pull' ? <span className="pix-dots">Récupération</span> : 'Récupérer les tableaux du compte'}
            </button>

            {appearance}

            <div className="account__row account__row--end">
              <button className="account__btn" onClick={() => run(onSignOut)} disabled={Boolean(busy)}>
                Se déconnecter
              </button>
            </div>

            <hr className="account__sep" />

            {/* Deux gestes sans retour : chacun demande une confirmation explicite,
                et la seconde exige de retaper son adresse. */}
            <details
              className="account__danger"
              onToggle={(event) => {
                if (!event.currentTarget.open) {
                  setDanger(null)
                  setTyped('')
                }
              }}
            >
              <summary>Zone dangereuse</summary>

              {danger === 'wipe' ? (
                <div className="account__confirm">
                  <p>
                    Les tableaux et les images enregistrés en ligne seront effacés. Les
                    tableaux de <strong>ce navigateur</strong> ne sont pas touchés — mais ils
                    ne seront plus sauvegardés nulle part ailleurs.
                  </p>
                  <div className="account__row">
                    <button className="account__btn" onClick={() => setDanger(null)} disabled={Boolean(busy)}>
                      Annuler
                    </button>
                    <button
                      className="account__btn account__btn--danger"
                      disabled={Boolean(busy)}
                      onClick={() =>
                        run(
                          async () => {
                            const count = await onWipeCloud()
                            setDanger(null)
                            setDeployed(null)
                            return count
                          },
                          (count) =>
                            `${count} tableau${count > 1 ? 'x' : ''} effacé${count > 1 ? 's' : ''} en ligne.`,
                          'danger',
                        )
                      }
                    >
                      Effacer définitivement
                    </button>
                  </div>
                </div>
              ) : danger === 'delete' ? (
                <div className="account__confirm">
                  <p>
                    Le compte, ses tableaux et ses images disparaissent pour de bon. Rien ne
                    permettra de les retrouver. Retapez <strong>{user.email}</strong> pour
                    confirmer.
                  </p>
                  <input
                    className="account__type"
                    value={typed}
                    autoFocus
                    placeholder={user.email}
                    onChange={(event) => setTyped(event.target.value)}
                    onKeyDown={(event) => event.stopPropagation()}
                  />
                  <div className="account__row">
                    <button
                      className="account__btn"
                      onClick={() => {
                        setDanger(null)
                        setTyped('')
                      }}
                      disabled={Boolean(busy)}
                    >
                      Annuler
                    </button>
                    <button
                      className="account__btn account__btn--danger"
                      disabled={Boolean(busy) || typed.trim().toLowerCase() !== user.email.toLowerCase()}
                      onClick={() =>
                        run(
                          async () => {
                            await onDeleteAccount()
                            setDanger(null)
                            setTyped('')
                            onClose()
                          },
                          null,
                          'danger',
                        )
                      }
                    >
                      Supprimer le compte
                    </button>
                  </div>
                </div>
              ) : (
                <div className="account__stack">
                  <button
                    className="account__btn account__btn--wide account__btn--danger"
                    onClick={() => setDanger('wipe')}
                    disabled={Boolean(busy)}
                  >
                    <span>Effacer mes données en ligne</span>
                    <small>Tableaux et images du compte. Les copies locales restent.</small>
                  </button>
                  <button
                    className="account__btn account__btn--wide account__btn--danger"
                    onClick={() => setDanger('delete')}
                    disabled={Boolean(busy)}
                  >
                    <span>Supprimer mon compte</span>
                    <small>Le compte et tout ce qu'il contient, sans retour possible.</small>
                  </button>
                </div>
              )}
            </details>
          </>
        ) : (
          <>
            <div className="account__card account__card--form">
              <PixelArt name="user" cell={3} className="account__icon" />
              <p className="account__eyebrow">Se connecter</p>
              <p className="account__hint account__hint--center">
                Un compte garde vos tableaux en ligne et permet de les partager par lien. Sans
                compte, tout continue de fonctionner : le tableau reste dans ce navigateur.
              </p>

              <label className="account__field">
                <span>Adresse électronique</span>
                <input
                  type="email"
                  value={email}
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                  onKeyDown={(event) => event.stopPropagation()}
                />
              </label>

              <label className="account__field">
                <span>Mot de passe</span>
                <input
                  type="password"
                  value={password}
                  autoComplete="current-password"
                  onChange={(event) => setPassword(event.target.value)}
                  onKeyDown={(event) => {
                    event.stopPropagation()
                    if (event.key === 'Enter' && email && password) {
                      run(() => onSignIn(email, password))
                    }
                  }}
                />
              </label>

              <button
                className="account__deploy"
                disabled={Boolean(busy) || !email || !password}
                onClick={() => run(() => onSignIn(email, password))}
              >
                Se connecter
              </button>
              <button
                className="account__pull"
                disabled={Boolean(busy) || !email || password.length < 6}
                onClick={() =>
                  run(
                    () => onSignUp(email, password),
                    (result) =>
                      result?.confirmed ? 'Compte créé, vous êtes connecté.' : 'Compte créé : connectez-vous.',
                  )
                }
              >
                Créer un compte
              </button>
            </div>

            {appearance}
          </>
        )}

        {error && <p className="account__error">{error}</p>}
        {notice && <p className="account__notice">{notice}</p>}
      </div>
    </div>
  )
}
