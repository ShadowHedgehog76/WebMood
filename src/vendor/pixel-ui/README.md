# PixelUI (moteur des modèles UX Pilot)

`effect.js` est le moteur compilé d'un effet UX Pilot Labs, l'effet « PixelUI »
(`Bars/effect.js` dans le dossier des modèles). Son propre README prévoit qu'on l'importe
dans une page à soi. `THIRD-PARTY-NOTICES.txt` l'accompagne tel quel : il liste les
licences du code libre qu'il embarque (three.js, etc.).

Le fichier n'est pas modifié à la main. Il sort de `scripts/vendor-pixel-ui.mjs`, qui
recopie l'original, applique quelques correctifs et ajoute un export. Pour une nouvelle
version du moteur :

```sh
node scripts/vendor-pixel-ui.mjs ~/Desktop/Code/Assets/UXpilot/Bars
```

Chaque correctif vise un texte présent une seule fois dans l'original. S'il n'est plus là,
ou s'il apparaît deux fois, le script s'arrête au lieu de produire un moteur à moitié
corrigé.

## Ce que l'appli en utilise

Le moteur forme un morceau à part, chargé à la demande par `src/lib/pixelui.js`, qui
aligne aussi son thème sur celui de l'appli. Les composants React qui l'enveloppent se
trouvent dans `src/components/PixelUi.jsx` et `src/components/Pixels.jsx`.

| Dans l'appli | Composant d'origine |
| --- | --- |
| Interrupteur clair / sombre et sa vague (compte) | `daynight` |
| Carte du compte, envoi des tableaux | carte « lightwave », écrans fournis par l'appli |
| Carte de la session en direct (partage) | carte « lightwave » |
| Carte d'embarquement (lien d'invitation) | carte « lightwave » |
| Onglets du partage | `mode` |
| QR des liens | `qr` |
| Bouton « Publier ce tableau » | `ship` |
| Voyant de sauvegarde, en haut à droite | `thinking-lights` |
| Lecteur de la présentation | `player` |
| Note vocale (voyant, onde, chrono), dessins et textes en pixels | peintre `matrix`, `number` |

## Les correctifs

- **mode** : `set(index)` choisit l'onglet depuis l'appli.
- **qr** : `make(texte)` génère un lien donné ; `save(nom)` enregistre l'image sous ce nom.
- **ship** : les libellés du décollage et de l'arrivée (`going`, `done`) sont réglables.
- **thinking-lights** : libellés traduits (`words`), liste des états sans reflet (`calm`),
  `set(état)`. La largeur réservée se calcule sur les libellés traduits.
- **player** : `loop: false` s'arrête à la dernière étape ; `change(index)` et
  `play(lecture)` préviennent l'appli ; `go(index)` et `play(oui/non)` le pilotent.
- **lightwave** : les cartes peuvent venir de l'appli (`cards`) ; `repaint()` redessine la
  carte après un changement de données ; le dessin reçoit aussi le contexte 2D (`ctx`) et
  la densité (`ratio`).
- **daynight** : libellé accessible fourni par l'appli (`label`).
- **Vague du thème** : la photo de la page lit toutes les feuilles de style, y compris les
  fichiers liés du build de production, et pas seulement les balises `<style>`. Elle
  recopie aussi les images et les vidéos visibles (80 au plus), sinon elles
  disparaîtraient le temps de la vague.

## L'export ajouté

En plus de `definition` et `mount`, le fichier exporte les briques internes dont l'appli se
sert : `components`, `setTheme`, `getTheme`, `onTheme`, `matrix`, `number`, `icon`,
`icons`, `colors`, `palettes`, `fonts`, `hash`, `lightwave`, ainsi que quelques utilitaires
(`smooth`, `easeOut`, `clamp`, `bayer`, `cellsFor`, `span`, `scaled`, `lightInk`, `exact`,
`reducedMotion`, `ratio`, `resample`, `baseStyles`). Leurs noms d'origine, minifiés, sont
listés dans le script.
