# Moodboard

Base React (Vite) : un grand tableau blanc infini où l'on dessine, dépose des images
et colle du code — le tout persisté localement.

## Démarrer

```bash
npm install
npm run dev
```

## Mise en ligne (GitHub Pages)

Le dépôt vit sur un **Forgejo** auto-hébergé, répliqué automatiquement vers GitHub — c'est
GitHub qui publie le site.

Le site est publié automatiquement à chaque `push` sur `main` par le workflow
[.github/workflows/deploy.yml](.github/workflows/deploy.yml) : `npm ci`, `npm run build`, puis
envoi de `dist/` à GitHub Pages.

À faire une seule fois dans le dépôt : **Settings → Pages → Source : GitHub Actions**.

Le site vit sous un sous-chemin (`/WebMood/`), c'est pourquoi
[vite.config.js](vite.config.js) fixe `base` à `/WebMood/` **au build uniquement** — en
développement on reste à la racine. Si le dépôt est renommé, c'est la seule ligne à changer.
`public/.nojekyll` évite que GitHub passe la sortie dans Jekyll.

Tout est local au navigateur (IndexedDB) : aucun serveur, aucune donnée qui sort de la machine.

## Premier passage

À la première visite, une **visite guidée** se lance toute seule
([Tour.jsx](src/components/Tour.jsx)) : huit étapes qui éclairent tour à tour la barre
d'outils, la barre de réglages, les boutons d'insertion, la navigation, le rail des tableaux
et le partage. Chaque étape peut préparer le décor — celle des réglages sélectionne le crayon
pour que la barre soit visible.

Flèches ou `Entrée` pour avancer, `Échap` ou « Passer » pour sortir. Elle ne revient plus
ensuite, et se rejoue quand on veut depuis **Découvrir le tableau**, dans le rail de gauche.

## Barre d'outils

La barre principale ne fait qu'une chose : **choisir un outil ou insérer un bloc**. Aucun de
ses boutons n'ouvre de menu, et sa taille ne change jamais.

Tout le reste vit sur une **seconde barre flottante, juste au-dessus**
([ContextBar.jsx](src/components/ContextBar.jsx)), qui s'adapte à la sélection ou, à défaut, à
l'outil actif :

| Contexte | Réglages proposés |
| --- | --- |
| Crayon | couleur, **les six pinceaux**, épaisseur, **type de trait** |
| Gomme | gomme classique ou trait entier, épaisseur |
| Outil forme ou forme sélectionnée | couleur, **les six formes**, remplissage, épaisseur |
| Connexion ou fil sélectionné | couleur, les quatre styles de flèche |
| Bloc visuel sélectionné | **2D / Vecteur / 3D** |
| Nœud de carte mentale | couleur, les quatre dispositions |
| Note ou texte | couleur, note/texte simple, taille |
| Zone de groupe | couleur, tri auto, ranger |
| Deux blocs ou plus | les six alignements |

La **palette** s'ouvre depuis cette barre (le bouton rond), et le choix de la forme, du moteur
d'un bloc visuel ou de la disposition d'une carte mentale s'y fait aussi — les boutons de la
barre principale créent simplement un bloc avec le réglage par défaut.

Elle apparaît et disparaît en fondu, et sa **largeur s'anime** d'un contexte à l'autre — sa
taille est mesurée par un `ResizeObserver`, seule façon d'animer une largeur qui dépend du
contenu.

Aucun raccourci n'est affiché sur le tableau — **survolez un outil** et une petite étiquette
suit la souris avec son nom et sa touche.

Le bouton rond ouvre la **palette** : 91 teintes (16 nuanciers × 5 valeurs, plus une rampe de
gris), une ligne d'accès rapide et un sélecteur système pour une couleur libre. La couleur
choisie sert au crayon, et au fil sélectionné le cas échéant.

## Dessiner et sélectionner

- Outil par défaut : la **sélection** — on arrive sur le tableau sans risquer d'y dessiner
- Outils : **sélection** (`V`), **crayon** (`P`), **gomme** (`E`), **forme** (`S`), **connexion**
  (`L`), **groupe** (`G`), **main** (`H`), **note** (`T`)
- Épaisseurs : quatre valeurs courantes plus un réglage libre au curseur ; même principe pour
  la taille d'un texte
- **Types de trait** : plein, tirets, pointillés, tiret-point et **double** — les mêmes cinq
  que les formes et les connexions. Les alternances ne valent que pour le pinceau *Stylo* :
  ailleurs, la matière est posée segment par segment et le motif redémarrerait à chaque fois.
  Le **trait double**, lui, marche avec tous les pinceaux : ce n'est pas un motif, c'est le
  même tracé posé deux fois de part et d'autre — deux rails écartés d'une épaisseur, comme
  le trait double d'une forme ([dashes.js](src/lib/dashes.js)). Changer pour un pinceau qui
  ne sait pas tenir une alternance ramène au trait plein, plutôt que de laisser un réglage
  actif mais sans effet.
- Icônes SVG dessinées dans [Icons.jsx](src/components/Icons.jsx) : pas d'emoji, pas de police
  d'icônes
- **Annuler / rétablir** : `⌘Z` / `⇧⌘Z`
- **Naviguer** : barre d'espace + glisser, clic milieu, molette / deux doigts
- **Zoomer** : `⌘` + molette (ou pincement), boutons en bas à droite ; clic sur le pourcentage
  pour réinitialiser la vue

## Tablette et stylet

Tout se pilote au doigt comme à la souris :

- **un doigt** utilise l'outil courant (dessiner, sélectionner, tracer une forme…) ;
- **deux doigts** déplacent et **zooment au pincement**, ancrés sur le point milieu — poser le
  second doigt **annule** ce que le premier venait de commencer, donc pas de trait parasite ;
- le **stylet est prioritaire** : tant qu'il touche la surface, doigts et paume sont ignorés
  (rejet de paume), et un doigt écarté ne peut plus rien déclencher jusqu'à ce qu'il se lève ;
- les **rails s'ouvrent au toucher** (le survol n'existe pas sur tablette), et se referment en
  touchant ailleurs.

## Sélection multiple

En mode sélection, **glisser sur le vide attrape** ce qui est dedans ; `⇧`-clic ajoute ou
retire un bloc, `⌘A` prend tout. Une sélection multiple se déplace, se supprime et s'aligne
d'un bloc : six boutons d'alignement (gauche, centre, droite, haut, milieu, bas) apparaissent
dans la barre dès que deux blocs sont pris. Le panoramique reste sur `espace`, clic
milieu/droit ou trackpad.

Deux façons d'attraper, au choix dans la barre de réglages :

- le **rectangle**, qui prend tout ce qui croise sa boîte ;
- le **lasso**, qui suit le tracé et ne retient qu'un bloc dont le **centre** tombe dedans
  ([lasso.js](src/lib/lasso.js)) — sur un tableau dense, c'est la seule façon de prendre trois
  blocs au milieu de vingt autres. Le tracé est allégé à un point tous les six pixels avant le
  test d'appartenance, qui est un lancer de rayon classique.

- `⌘C` / `⌘V` copient et collent les blocs (le presse-papiers système transporte le JSON, donc
  ça marche aussi d'un tableau à l'autre), `⌘D` duplique sur place.
- **`⌥` + glisser un bloc laisse une copie derrière soi.** La copie n'est posée qu'au premier
  vrai mouvement : un `⌥`-clic sec ne laisse pas de doublon, et continue de pointer un endroit
  pour les autres. L'écart de ce glisser devient le **pas d'une série** : `⌘D` ensuite répète
  la copie dans la même direction et au même intervalle, autant de fois qu'on appuie.
- `⌘]` / `⌘[` passent au premier plan ou à l'arrière-plan.
- **Clic droit** sur un bloc ouvre son menu : dupliquer, plans, supprimer — plus les entrées
  propres aux nœuds de carte mentale.
- **Aimantation** : en déplaçant un bloc seul, ses bords et son centre s'alignent sur ceux des
  voisins, avec un repère rouge le temps du glisser ([snap.js](src/lib/snap.js)).

## Notes et texte

Deux boutons : la **note** (fond coloré, texte lisible calculé selon la luminance du fond) et
le **texte simple** (sans fond). Double-clic pour éditer, la palette donne la couleur, et quatre
tailles de police sont proposées quand un texte est sélectionné ; un bouton bascule entre note
et texte simple.

## Formes

L'outil **forme** (`S`) trace des vecteurs au glisser, avec aperçu en direct ; un simple clic
pose la forme à une taille par défaut. Huit formes se choisissent dans la barre de réglages —
**rectangle, ellipse, triangle, losange, ligne, flèche, main levée, arc** — et changer de forme
avec une forme sélectionnée **transforme celle-ci**.

**Main levée** : on dessine d'un geste continu et le tracé devient une forme vectorielle, pas
un trait de crayon — elle se déplace, se redimensionne et se recolore comme les autres. Les
points sont rangés en proportions du cadre, donc le dessin suit fidèlement le
redimensionnement ; un tracé qui revient près de son point de départ **se referme** tout seul
et devient remplissable.

**Arc** : une vraie courbe de Bézier cubique. Sélectionné, il montre ses **deux extrémités**
(ronds) et leurs **tangentes** (losanges), reliées par un fin trait bleu — on façonne la
courbe en tirant les losanges.

- Une extrémité lâchée près d'un **bloc** s'accroche à l'un de ses cinq points d'ancrage
  (quatre côtés et centre) et le suit ensuite quand on le déplace.
- Une extrémité lâchée sur **l'extrémité d'un autre arc** les **raccorde** : le point devient
  commun, les deux tangentes s'alignent dans le prolongement l'une de l'autre, et le passage
  d'un arc à l'autre se fait sans cassure. Déplacer une tangente du raccord entraîne celle
  d'en face — la jonction reste lisse.
- Sélectionner un arc affiche aussi les poignées de **ceux qui lui sont raccordés**, pour
  travailler la ligne entière d'un seul coup d'œil.

Les arcs acceptent les mêmes styles de pointe que les connexions.

- La **palette** donne la couleur, quatre pastilles les **épaisseurs courantes** et un
  cinquième bouton une **épaisseur libre** (curseur de 1 à 60 px, valeur affichée sur le
  bouton) ; celui de remplissage colore l'intérieur des formes fermées.
- Ces réglages s'appliquent à la forme sélectionnée, et servent de valeurs par défaut pour la
  suivante.
- Les formes se déplacent et se redimensionnent comme les autres blocs, et le trait garde son
  épaisseur (le SVG est redessiné à la taille réelle du bloc, pas étiré).

## Images et code

Trois façons d'ajouter du contenu :

- **Glisser-déposer** un ou plusieurs fichiers sur le tableau (déposés à l'endroit du curseur)
- **Coller** (`⌘V`) une image ou du texte depuis le presse-papiers
- Les boutons **image** et **code** de la barre d'outils

Les images sont rééchantillonnées au-delà de 1800 px pour garder un document léger et
conservent leur rapport d'aspect au redimensionnement. Les fichiers texte/code deviennent des
blocs colorés : le langage vient de l'extension, ou est deviné d'après le contenu pour un
extrait collé.

En mode **Sélection** : cliquer pour sélectionner, glisser pour déplacer, poignée en bas à
droite pour redimensionner, **double-clic** sur un bloc de code pour l'éditer, `Suppr` ou le
bouton ✕ pour supprimer. Les traits se dessinent toujours **au-dessus** des éléments, ce qui
permet d'annoter une image.

### Recadrer, masquer, prélever

**Double-clic sur une image** (ou le bouton de la barre de réglages) ouvre le recadrage. Le
temps du réglage, l'image est montrée **entière et assombrie hors de la fenêtre retenue** : on
voit ce qu'on récupère, pas seulement ce qu'on garde. Huit poignées, un repère aux tiers, et
la fenêtre se déplace d'un glisser. `Échap` referme sans rien appliquer.

Le recadrage est une **fenêtre normalisée** (0 → 1) sur la source, jamais une découpe des
pixels ([images.js](src/lib/images.js)) : il ne coûte rien à enregistrer, ne dégrade rien, et
reste réversible — le bouton **Tout** rend l'image entière. À la validation, la hauteur du
bloc suit le rapport de la part retenue, sinon l'image s'étirerait pour remplir l'ancienne
boîte ; le rapport de la source est retenu à part, pour que deux recadrages successifs ne
composent pas leurs déformations.

Sept **masques** (aucun, ellipse, coins arrondis, losange, triangle, hexagone, arche) découpent
la silhouette du bloc. Ce sont des `clip-path` en pourcentages : ils suivent le bloc quand on
le redimensionne.

Enfin, **extraire les couleurs dominantes** pose sous l'image un **nuancier** de quelques
teintes, cliquables — un clic prend la couleur pour l'outil courant, et le code hexadécimal
est écrit sur chaque bande. L'image est réduite à une vignette, ses pixels rangés dans une
grille de 6³ cases, et on garde les cases les plus peuplées en écartant celles qui se
ressemblent trop, à teinte franche préférée sur le gris ([swatch.js](src/lib/swatch.js)). Une
image qui n'a que trois teintes rend trois teintes, pas cinq dont deux doublons.

### Médias, formats et liens

**Rien n'est refusé en silence.** L'import essaie du plus spécifique au plus général, et
se termine par une pièce jointe : un fichier qu'on ne sait pas montrer garde quand même sa
place sur la planche, et se retélécharge d'un clic. Le sélecteur de fichiers n'a d'ailleurs
plus de filtre.

| Ce qu'on dépose | Ce que ça devient |
| --- | --- |
| image (`png`, `jpg`, `webp`, `gif`, `svg`…) | bloc image, rééchantillonné au-delà de 1800 px |
| vidéo (`mp4`, `webm`, `mov`…) | bloc vidéo, à ses vraies proportions |
| son (`mp3`, `wav`, `m4a`…) | bloc son avec ses commandes |
| `pdf` | bloc feuilletable |
| `csv`, `tsv` | **tableau** modifiable, prêt à porter un graphique |
| `md`, `markdown`, `mdx` | **bloc markdown** rendu |
| `ttf`, `otf`, `woff`, `woff2` | **spécimen de police**, écrit dans la fonte elle-même |
| code et texte (une quarantaine d'extensions) | bloc de code coloré |
| tout le reste | **pièce jointe** : nom, poids, extension, téléchargement |

Le **spécimen de police** charge la fonte déposée dans la page avec `FontFace` et l'écrit
vraiment — sur une planche de direction artistique, un nom de fichier ne dit rien du dessin
d'un caractère.

Une **vidéo est interrogée avant d'être posée** : ses vraies dimensions (au lieu d'un 16/9
imposé), sa durée, et une image prise juste après le début — le tout premier cadre est
souvent noir. Au repos, le bloc montre cette vignette, la durée et un bouton de lecture ;
hors de l'écran, elle se met en pause toute seule.

C'est aussi le seul test honnête de lisibilité : `canPlayType` ne connaît que le conteneur
et répond « peut-être » à un `.mkv` ou à un `.mov` dont le codec n'est en fait pas décodé,
ce qui donnait un rectangle noir. Ici le fichier est réellement ouvert ; s'il ne s'ouvre
pas, il devient une pièce jointe qui **dit pourquoi** (« codec non lu par le navigateur »).
Même chose pour une image annoncée mais non décodée, le HEIC des iPhone par exemple.

Concrètement : **`.mkv` et `.m4a` passent**, comme le reste de ce que le navigateur décode
— H.264, H.265, VP9, AV1 côté image, AAC, MP3, AC-3, Opus, Vorbis côté son, quel que soit
le conteneur. Ce qui ne passe pas, ce sont les codecs qu'aucun navigateur ne décode
(FFV1, HuffYUV) ou qu'un seul décode (ALAC, lu par Safari mais pas par Chrome) : ceux-là
deviennent une pièce jointe, avec la raison écrite dessus.

### Où vivent les gros fichiers

Un média est rangé selon son poids, et c'est la seule façon d'accueillir un film :

- **jusqu'à 8 Mo**, il voyage **dans** le document, en `data:` — il part avec l'export, le
  partage et la synchronisation, sans rien de plus à gérer ;
- **au-delà**, il est rangé **à part** dans IndexedDB, en `Blob`, et le document n'en garde
  que la clé ([assets.js](src/lib/assets.js)). Un fichier de 376 Mo s'importe en moins de
  trois secondes et laisse le document à **24 ko** — l'aperçu, et rien d'autre. Passer par
  le document l'aurait gonflé de 33 % en base64, relu en entier à chaque enregistrement, et
  renvoyé à chaque battement de synchronisation. Le plafond devient celui du navigateur,
  pas le nôtre.

Le prix est assumé et affiché : un média rangé à part **ne quitte pas cet appareil**. Les
blocs concernés portent une étiquette **local**, et l'export JSON prévient qu'il ne les
emporte pas. Avec un compte, ils montent dans le Storage (jusqu'à 45 Mo, la limite de
l'envoi simple) et redeviennent des adresses qui voyagent.

Les adresses d'objet sont **partagées et comptées** par clé : deux blocs qui citent le même
fichier n'en font qu'une, et le démontage de l'un ne révoque pas l'adresse que l'autre est
en train de lire. Un fichier auquel plus aucun tableau ni modèle ne renvoie est effacé au
démarrage suivant.

- un **PDF** s'affiche page à page dans le bloc. Le navigateur refuse une adresse `data:`
  dans un cadre : le fichier est donc reconverti en objet local le temps de la vue, et
  libéré en partant — le document, lui, garde la version portable ;
- **coller une adresse** pose un lien vivant plutôt qu'un bloc de texte. YouTube, Vimeo,
  Figma, Spotify, CodePen et Google Maps s'intègrent dans un cadre ; tout le reste devient
  une **carte** (favicon, domaine, adresse) qui s'ouvre d'un clic
  ([embed.js](src/lib/embed.js)). Ce n'est pas un renoncement : la quasi-totalité des sites
  refusent d'être encadrés (`X-Frame-Options`), et un cadre vide ne rend service à personne.

Un cadre intégré n'écoute le pointeur **que si son bloc est sélectionné** — sinon la page
intégrée avalerait tout et le bloc ne serait plus ni déplaçable ni sélectionnable.

Deux limites assumées : un média voyage en `data:` dans le document et **plafonne à 40 Mo**
(au-delà, l'import est refusé plutôt que d'alourdir l'enregistrement, la synchronisation et
l'envoi en ligne — avec un compte, il part dans le Storage comme les images) ; et **un cadre
intégré ne sort pas dans l'export PNG** : il y laisse sa place et son nom. Une vidéo, elle,
sort avec l'image affichée à cet instant.

## Blocs visuels (code exécuté)

Le bouton **étincelles** crée un bloc coupé en deux : **le code à gauche, le rendu à droite**,
recalculé pendant la frappe. Le séparateur central se glisse pour donner plus de place à
l'un ou à l'autre, et la taille minimale du bloc (460 × 240) le garde toujours en format
rectangulaire horizontal.

Le **type d'affichage est déclaré dans le code**, sur une directive en tête de fichier —
`// @mode 2d`, `// @mode svg`, `// @mode 3d` (`@type` et les formes courtes `@2d`, `@svg`,
`@3d`, `@vecteur` marchent aussi). Changez la directive et le bloc bascule de moteur ; la
pastille de la barre du bloc affiche le mode reconnu.

Bloc sélectionné, les trois moteurs sont **à un clic dans la barre de réglages**
(2D / Vecteur / 3D). Le bouton ne fait qu'**éditer la directive** — le code reste la source de
vérité et n'est pas perdu. Seule exception : si le code est encore le modèle de départ intact,
il est remplacé par celui du nouveau moteur. Sur du code personnel, changer de moteur peut
évidemment le casser : l'erreur s'affiche en bandeau et le rendu précédent reste à l'écran.

| Directive | Le code reçoit | Ce qu'il fait |
| --- | --- | --- |
| `@mode 2d` | `ctx`, `canvas`, `width`, `height`, `loop(t => …)`, `TAU` | dessine sur un canvas 2D |
| `@mode svg` | `width`, `height`, `h(tag, attrs)`, `TAU` | **renvoie** une chaîne SVG |
| `@mode 3d` | `THREE`, `scene`, `camera`, `renderer`, `width`, `height`, `loop(t => …)` | compose une scène three.js |

`loop(callback)` enregistre une animation : le callback reçoit le temps écoulé en secondes et
le bloc affiche alors un bouton pause. Sans `loop`, le rendu est calculé une seule fois.
Une erreur de syntaxe ou d'exécution s'affiche en bandeau rouge dans le bloc, sans casser le
reste du tableau.

Le rendu affiché n'est remplacé qu'une fois le nouveau **exécuté sans erreur** : pendant la
frappe, où le code est forcément invalide par moments, l'image précédente reste à l'écran
(plus d'écran noir), et l'erreur s'affiche par-dessus.

Le bouton **image** du bloc rasterise l'aperçu courant (×2) et dépose une **image** à côté du bloc, à la
taille de l'aperçu : le visuel devient un élément ordinaire du tableau. three.js n'est chargé
qu'au premier bloc 3D (morceau séparé de ~190 ko gzip).

Le code des blocs est exécuté tel quel dans la page, y compris au rechargement du tableau :
c'est un outil local et personnel, pas un bac à sable — n'y collez que du code que vous
acceptez d'exécuter.

## Graphiques

Le bouton **graphique** de la barre pose une paire : un **tableau** et le graphique qui le
lit. Avec un tableau déjà sélectionné, le bouton de la barre de réglages en fait un
graphique directement. Un fichier **CSV déposé devient un tableau** (le séparateur est
deviné, point-virgule ou virgule), donc prêt à porter un graphique.

Le graphique **ne détient pas ses données** : il pointe un tableau du board. Modifier une
cellule met la courbe à jour — c'est le même document, il n'y a rien à resynchroniser, et
les chiffres restent lisibles à côté. Première ligne : les noms de séries. Première
colonne : les étiquettes. Sept formes : colonnes, barres, courbes, aire, camembert, et
deux en pixels — des **colonnes en cases** (la case du haut, incomplète, à demi allumée) et
une **aire en points**, une trame de pastilles de plus en plus pâles vers le bas, où la série
la plus basse passe devant. Elles montent rangée par rangée à l'apparition.

Le rendu est du **SVG écrit à la main**, sans bibliothèque ([chart.js](src/lib/chart.js),
[ChartBlock.jsx](src/components/ChartBlock.jsx)) : rien à charger, et le graphique sort
intact dans l'export PNG, qui sérialise le DOM.

Les partis pris de lisibilité valent d'être dits, parce qu'ils ne sont pas décoratifs :

- **une palette catégorielle fixe de six teintes, dans cet ordre.** L'ordre *est* le
  mécanisme de sécurité pour les daltonismes, pas une préférence : il a été passé au
  validateur (bande de clarté, plancher de chroma, séparation ΔE 9.1 sur la pire paire
  voisine en protanopie, plancher vision normale 19.6). Au-delà de six séries, la queue est
  repliée dans « Autre » — jamais une septième teinte, qui serait indiscernable ;
- **une légende dès deux séries**, toujours, plus le tableau juste à côté : l'identité ne
  tient jamais à la couleur seule, ce qui compte d'autant plus que trois teintes de la
  palette passent sous 3:1 face au fond blanc ;
- **le texte ne porte jamais la couleur d'une série** — graduations, étiquettes et légende
  sont en encre ; c'est la pastille à côté qui porte l'identité ;
- **des marques fines** : barres plafonnées à 24 px avec un bout arrondi côté donnée et
  l'angle droit sur la ligne de base (la barre doit visiblement partir de zéro), traits de
  2 px, aires en lavis à 10 %, grille en filet plein d'un cran au-dessus du fond — jamais
  pointillée ;
- **c'est du blanc qui sépare**, pas un contour : 2 px de fond entre deux parts de
  camembert, 2 px d'anneau autour des points d'une courbe ;
- **des graduations rondes** (0, 500, 1 000…) et une infobulle au survol, parce qu'une
  valeur écrite sur chaque point ne se lit pas.

En thème sombre, le fond, la grille et les anneaux de séparation suivent le thème ; les six
teintes ne changent pas. Les couleurs sont regroupées en haut de [chart.js](src/lib/chart.js).

## Cartes mentales

Le bouton **carte mentale** pose un arbre bilatéral ; les quatre dispositions se choisissent
ensuite dans la barre de réglages, un nœud étant sélectionné (le changement vaut pour tout
l'arbre) :

| Disposition | Forme | Liaisons |
| --- | --- | --- |
| **Carte mentale** | racine au centre, branches à gauche et à droite | courbes |
| **Organigramme** | de haut en bas, chaque génération sur une ligne | équerres arrondies |
| **Arborescence** | liste indentée, une ligne par nœud | équerres en L |
| **Radial** | anneaux concentriques autour de la racine | rayons droits |

Tout se fait ensuite au **clic droit sur un nœud** :

- **Créer un enfant** — sous la racine d'une carte mentale, le côté est choisi tout seul pour
  équilibrer l'arbre (gauche, droite, gauche…) ; ailleurs l'enfant pousse du côté de son parent ;
- **Créer un frère** — c'est-à-dire un enfant de plus sur le parent (absent sur la racine, qui
  n'en a pas) ;
- **Renommer** (ou double-clic), **Supprimer la branche** (le nœud et toute sa descendance).

Chaque ajout, suppression ou changement de disposition **redispose tout l'arbre** : les frères
sont espacés selon la place que réclame leur propre descendance, rien ne se chevauche.
Déplacer un nœud emporte sa branche ; déplacer la racine déplace tout l'arbre. Les fils
parent → enfant sont dérivés de la hiérarchie, il n'y a aucune connexion à créer à la main.

**Progression** : les feuilles portent une case à cocher, les nœuds qui ont des enfants
affichent un pourcentage et une jauge. Cocher une feuille fait remonter la progression de
proche en proche jusqu'au nœud principal — chaque nœud vaut la moyenne de ses enfants (une
racine à `72 %` = moyenne de `50 %`, `67 %` et `100 %`). La palette recolore la branche
sélectionnée.

## Zones de groupe

L'outil **groupe** (`G`, cadre pointillé) pose une zone colorée là où l'on clique : une
**bande de couleur sans aucun contrôle** en haut à gauche, et la zone elle-même.

- **Tout bloc lâché dans la zone en devient membre**, où qu'il soit posé dedans — au milieu,
  en bas à droite, un peu à gauche : seule la zone compte (le centre du bloc doit s'y
  trouver). Aucune cible à viser.
- Le ressortir de la zone l'en retire.
- Déplacer la bande de couleur déplace le groupe **et tous ses membres**.
- Groupe sélectionné, la barre d'outils propose **tri auto** (les membres sont rangés en
  grille à chaque ajout, la hauteur du groupe s'ajuste) et **Ranger** (tri ponctuel). La
  palette recolore la zone.
- `Suppr` efface la zone sans toucher aux blocs qu'elle contenait.
- Zones imbriquées : la plus petite l'emporte.

## Connexions

L'outil **connexion** (`L`) relie deux blocs : cliquez le bloc de départ, puis le bloc d'arrivée
(`Échap` annule). Le fil est une courbe de Bézier qui s'accroche au côté le plus proche et
suit les blocs quand on les déplace.

Quatre styles de pointe, choisis dans la barre d'outils (aperçu dessiné sur chaque bouton) :
sans flèche, à droite, à gauche, des deux côtés. Le style et la couleur sélectionnés s'appliquent au fil
sélectionné, et deviennent le réglage par défaut des suivants. Un clic sur un fil le
sélectionne, `Suppr` l'efface ; supprimer un bloc emporte ses connexions.

## Tableaux, export et import

Une **barre flottante à gauche** ([BoardRail.jsx](src/components/BoardRail.jsx)) tient lieu de
menu « fichier ». Repliée, elle affiche des **vignettes carrées** — une par tableau, dessinées
depuis son contenu réel — et les icônes d'action ; **au survol elle s'ouvre** sur les noms et
les libellés. Elle propose :

- **plusieurs tableaux** : créer, renommer, dupliquer, supprimer, basculer — chacun garde son
  contenu et sa position de vue ;
- des **favoris** : l'étoile en pixels au bout de chaque ligne fait remonter le tableau en
  tête de liste ; rail replié, une petite étoile au coin de la vignette les signale ;
- **Image PNG** de tout le tableau ou de la seule sélection, avec un **aperçu** avant de
  télécharger ou de copier ;
- **Exporter / importer un JSON** (l'import crée un nouveau tableau, il n'écrase rien).

Les vignettes ne sont pas des images : chaque sauvegarde recalcule une poignée de rectangles
normalisés (position, taille, type, couleur) rangés dans l'index — quelques centaines d'octets
par tableau, toujours à jour, sans rendu coûteux ([preview.js](src/lib/preview.js)).

L'export PNG réunit ce qui vient de trois rendus différents : les traits sont repeints par le
**même peintre qu'à l'écran** — la matière des pinceaux et le trait double sortent donc
intacts, là où une simple polyligne les aurait aplatis —, les fils et branches sont reconstruits depuis leur géométrie, et les blocs (qui sont du
DOM) passent par un `foreignObject` SVG — avec les canvas remplacés par leur bitmap et les
champs de saisie réinjectés, sans quoi ils sortiraient vides ([export.js](src/lib/export.js)).
Les images hébergées en ligne sont rapatriées en `data:` avant la sérialisation, sinon elles
manqueraient à l'appel. La sélection (contour, poignées) est retirée de la copie, et les
animations y sont coupées : une image est un instant figé, et ce qui apparaît en fondu
sortirait sinon invisible.

L'aperçu ([ExportDialog.jsx](src/components/ExportDialog.jsx)) reprend le modèle « Generate » :
des étoiles en pixels scintillent pendant le rendu, puis l'image se dévoile, avec sa taille,
**Copier** (dans le presse-papier) et **Télécharger**.

## Compte et tableaux en ligne

Le rail propose **Se connecter**, qui ouvre la fenêtre du compte
([AccountDialog.jsx](src/components/AccountDialog.jsx)) : adresse et mot de passe, création de
compte. Elle tient aussi l'**apparence** (thème clair ou sombre), et s'ouvre donc même quand
le site n'a pas de serveur de comptes. Le serveur n'envoie aucun courriel : pas de lien de connexion, et un compte créé est
**utilisable tout de suite**, sans confirmation. Les messages d'erreur du serveur sont traduits
en français.

Une fois connecté :

- les tableaux du compte **rejoignent le rail** ; ceux d'ici prennent leur place en ligne, sans
  doublon (chaque entrée de l'index retient son `cloudId`) ;
- chaque enregistrement local est **répercuté en base** (table `boards`, colonne `doc` en
  `jsonb`) avec sa vignette, et les images collées **partent dans le Storage** : le document
  ne transporte plus des mégaoctets de base64 mais des adresses, dédoublonnées par empreinte
  SHA-256 du contenu ;
- ouvrir un tableau connu du compte mais absent de la machine **va chercher son contenu** ;
- **Publier un lien** ouvre l'onglet « Lien public » du partage : il publie le tableau
  courant, copie un lien `…/#b=<identifiant>` et l'affiche en QR code ; qui l'ouvre en
  récupère une copie dans ses propres tableaux.

Connecté, la fenêtre montre une carte du moteur d'origine (modèle « Deploy », voir
[Langage pixel](#langage-pixel-ux-pilot)) : l'adresse, le **nombre de tableaux en ligne** en
chiffres de points, le nombre de tableaux de l'appareil, puis une grande pilule d'action. Elle
offre les deux forçages, quand l'aller-retour automatique ne suffit pas (long moment hors
ligne, machine qui découvre le compte). La vague de lumière repasse sur la carte tant que
l'opération dure :

- **Envoyer N tableaux en ligne** : chaque tableau d'ici part en base, images comprises —
  ce qui est sur cet ordinateur écrase la base ; une vague fait passer la carte à l'écran
  « En ligne », avec le nombre de tableaux envoyés et la durée ;
- **Récupérer les tableaux du compte** : tous les tableaux du compte sont réécrits en local,
  le tableau ouvert se rafraîchit à l'écran — ce qui est en ligne écrase les copies locales.

Une **zone dangereuse**, repliée par défaut, tient les deux gestes sans retour :

- **Effacer mes données en ligne** : les tableaux en base et les images du Storage
  disparaissent, le compte reste, et les tableaux de ce navigateur ne sont pas touchés ;
- **Supprimer mon compte** : le compte et tout ce qu'il contient. Il faut **retaper son
  adresse** pour débloquer le bouton.

Un navigateur n'a pas le droit d'écrire dans `auth.users` : la suppression passe par une
fonction en base (`public.moodboard_delete_account`, en `security definer`) qui ne sait
supprimer que son appelant — `auth.uid()`, jamais un identifiant reçu de l'extérieur. Elle
n'est exécutable que par un utilisateur connecté ; le rôle anonyme n'y a pas accès. Les
images sont retirées juste avant par l'API du Storage, la base refusant qu'on efface ses
objets directement. Après coup, les `cloudId` de l'index local sont oubliés, sans quoi ils
désigneraient des lignes disparues.

Le tout demande les deux clés publiques du projet, dans un `.env` local (voir
[.env.example](.env.example)) et, pour la mise en ligne, dans les secrets du dépôt
(`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) — sans elles, la fenêtre se réduit à
l'apparence et l'application fonctionne en local comme avant.

Le serveur est un Supabase auto-hébergé, **database.stroka.cloud**, dont la base est
partagée avec d'autres projets : tout ce que celui-ci y crée porte le préfixe `moodboard_`
— la table `moodboard_boards`, le seau `moodboard_board_images`, les fonctions, les
politiques, et les canaux Realtime (`moodboard_board_<code>`). Le schéma complet est dans
[supabase/moodboard.sql](supabase/moodboard.sql), à rejouer dans l'éditeur SQL du Studio ; il
se relance sans casse.

Tout passe par [cloud.js](src/lib/cloud.js), qui charge le client Supabase à la demande. La
sécurité repose sur le **RLS** de Postgres : on ne lit et n'écrit que ses propres tableaux, à
l'exception des tableaux marqués publics, lisibles par tout le monde. Le Storage suit la même
règle (lecture ouverte, écriture et suppression dans son propre dossier).

Hors connexion, rien ne change : les tableaux restent dans IndexedDB et le compte est
facultatif.

## Bibliothèque de modèles

Sélectionner un ou plusieurs blocs puis **Enregistrer comme modèle** (barre de réglages) met
le morceau de côté ; **Bibliothèque de modèles** dans le rail le repose au centre de la vue,
sur n'importe quel tableau. Quand on refait dix fois le même schéma, c'est ce qui change une
journée de travail.

Le modèle est enregistré **normalisé à l'origine** — les positions sont ramenées au coin haut
gauche du groupe — ce qui permet de le reposer n'importe où sans traîner ses anciennes
coordonnées. Il vit à côté des tableaux dans IndexedDB, sous sa propre clé, donc il traverse
les tableaux et les sessions ([storage.js](src/lib/storage.js)). Chaque entrée se renomme d'un
clic sur son nom, et se retire de la corbeille en bout de ligne.

## Partage et collaboration

Le rail propose **Partager ce tableau**, qui ouvre trois façons de faire
([ShareDialog.jsx](src/components/ShareDialog.jsx)), choisies par le sélecteur « Mode » du
moteur d'origine, à pastille glissante et traînée de pixels : **Code**, **Collaboration** et
**Lien public**. Ce dernier, réservé aux comptes, publie le tableau d'un bouton fusée qui
décolle puis atterrit en coche (modèle « Shipping ») ; le lien est copié et affiché en QR
code.

### Code de partage (hors ligne)

Le tableau entier est sérialisé, compressé (`CompressionStream`, deflate brut) puis encodé en
base64url ([share.js](src/lib/share.js)) : un tableau avec une note et un trait de 200 points
tient dans **~1 ko** de texte. On le transmet comme on veut ; la personne qui le colle obtient
une **copie indépendante** dans un nouveau tableau.

### Session pair-à-pair (temps réel)

L'hôte ouvre une session et obtient un **code à six caractères** ; chaque personne qui le
saisit rejoint le tableau. Pendant la session, la fenêtre montre une carte « Join Call » —
les visages des participants en initiales, « Vous et Mia en ligne », **Quitter** —, sur
laquelle la vague passe quand quelqu'un arrive ou s'en va, et une invitation : le code en matrice de points, et un **QR code** du lien
`…/#s=<code>`. Ce lien ouvre une **carte d'embarquement** (modèle « Boarding Pass »,
[BoardingPass.jsx](src/components/BoardingPass.jsx)) : le code, la liaison, son nom, et
**Rejoindre la session**. La session arrive dans un tableau neuf, pour ne rien écraser de ce
qu'on avait ouvert.

Le QR code est celui du moteur d'origine : calculé sur place, dessiné en pixels qui
apparaissent en vague, et enregistrable en image (bouton **Image**). Comme dans le modèle, il
suit le thème : sombre sur clair, ou clair sur sombre. Le décodeur intégré au navigateur
(`BarcodeDetector`) le lit dans les deux cas ; certains vieux lecteurs ne savent pas lire un
QR inversé. Les navigateurs se parlent **directement en WebRTC**
([session.js](src/lib/session.js), PeerJS chargé à la demande) — un annuaire public sert
uniquement à la mise en relation, aucune donnée du tableau n'y transite.

Ce qui circule, et à quel rythme :

| Ce qui circule | Cadence | Pourquoi |
| --- | --- | --- |
| **Curseurs** | une fois par image | c'est ce qui donne la présence des autres |
| **Tchat** (bulles comprises) | immédiat | un message ne se fait pas attendre |
| Tout le reste — blocs, textes, traits, connexions | un **résumé dès qu'il y a du neuf**, au plus tous les 70 ms | on suit le geste, sans envoyer dans le vide |

L'envoi est **déclenché par le changement**, pas par une horloge : chaque écriture locale
incrémente un compteur, et la boucle d'envoi ne parcourt le document que si ce compteur a
bougé. À l'arrêt, pas un message ; pendant un déplacement, une quinzaine par seconde. Le
battement fixe de trois fois par seconde qui précédait était une précaution du temps du
pair-à-pair, où un envoi de trop suffisait à engorger la liaison — Supabase Realtime n'a pas
ce problème. Mesuré entre deux navigateurs : **87 ms de latence médiane** pour voir bouger un
bloc chez l'autre, contre 155 ms avec le battement fixe.

Le résumé ne contient **que ce qui a changé depuis le précédent**, et pour un bloc modifié,
**seuls les champs concernés** : déplacer une image n'en renvoie pas les données, seulement
ses coordonnées. Le trait en cours de tracé n'envoie que ses **nouveaux points**. C'est une
réécriture volontaire d'une première version qui diffusait le document entier — images
comprises — toutes les 220 ms : impeccable au début, saturée au bout de quelques minutes.

À la réception, un mouvement reçu **glisse** vers sa nouvelle place en 0,15 s au lieu d'y
sauter — juste de quoi lisser l'arrivée, là où il fallait 0,42 s pour masquer les anciens
trous. La transition est désactivée si l'on est soi-même en train de manipuler un bloc, pour
ne pas le faire traîner.

Les curseurs reçus alimentent une cible, et une boucle d'animation les en rapproche image par
image ([RemoteCursors.jsx](src/components/RemoteCursors.jsx)) : le mouvement reste fluide même
si le réseau livre les positions irrégulièrement. Chaque curseur affiche le nom de la personne
**et l'outil qu'elle tient** (crayon, gomme, forme, main…), mis à jour au moment où elle en
change.

Quand quelqu'un **écrit dans un bloc**, son curseur devient un **stylo** posé **sur la lettre
en cours**, et suit la frappe, les flèches et les clics dans le texte. Le navigateur n'expose pas la position
du curseur de saisie : elle est mesurée en recopiant le champ dans un calque invisible
([caret.js](src/lib/caret.js)), en tenant compte du zoom du tableau.

Pendant la session, un **rail apparaît à droite**, symétrique de celui des tableaux
([ChatRail.jsx](src/components/ChatRail.jsx)) : replié il montre les **participants** (pastille
colorée avec leurs initiales) et une pastille rouge en cas de messages non lus ; au survol il
s'ouvre sur les noms et le **tchat** de la session.

### Pointer un endroit

En **mode sélection**, un clic sec dans le vide envoie une **onde** à l'endroit cliqué, chez
tout le monde ([Pings.jsx](src/components/Pings.jsx)) : deux cercles qui s'ouvrent, à la
couleur de la personne, avec son nom. **Alt (Option) + clic** fait la même chose **quel que
soit l'outil** et sans rien perturber : pas de trait au crayon, pas de bloc déplacé ni
sélectionné. L'onde s'efface au bout d'une seconde.

### Secouer pour se faire voir

Comme sur macOS : **secouer sa souris** fait grossir son curseur chez tout le monde pendant une
seconde, puis il reprend sa taille. La détection est locale
([shake.js](src/lib/shake.js)) — au moins cinq changements de sens dans une fenêtre de 450 ms,
à plus de 900 px/s — et seul un petit message `shake` circule, au plus toutes les 400 ms. Un
déplacement rectiligne ou une hésitation lente ne déclenchent rien.

### Message rapide

Une touche **Entrée** ouvre une saisie à l'endroit du curseur
([QuickChat.jsx](src/components/QuickChat.jsx)), comme un menu contextuel — pas besoin d'aller
chercher le rail. `Entrée` envoie, `Échap` annule.

- Pendant qu'une personne écrit (saisie rapide **ou** champ du rail), les autres voient **trois
  points animés à la place de son nom**, sur son curseur.
- Le message envoyé apparaît **dans le tchat** et dans une **bulle sous le curseur** de son
  auteur, qui s'efface au bout de six secondes.

La topologie est en étoile : l'hôte relaie les messages entre les invités. Un invité n'émet
son document qu'après avoir reçu celui de l'hôte, sinon un arrivant au tableau vide effacerait
le travail de tout le monde. **Qui a le code peut rejoindre** : ne le diffusez qu'aux personnes
concernées.

### Tenir la connexion

Le réseau réel coupe, ralentit, change d'adresse. Plusieurs garde-fous s'empilent
([session.js](src/lib/session.js)) :

- **Relais TURN** en plus du STUN (ports 80, 443 et 443 en TCP) : quand la liaison directe
  est impossible — NAT strict, réseau d'entreprise, partage de connexion mobile — le flux
  passe par le relais au lieu d'échouer. C'était la cause principale des coupures.
- L'annuaire est maintenu au chaud (`pingInterval`), et s'il lâche, la liaison est
  **rétablie automatiquement** sans perdre la session ni le code.
- Une coupure entre deux personnes déclenche **trois tentatives de reconnexion au même
  hôte** avant d'envisager quoi que ce soit d'autre : une microcoupure ne provoque plus de
  changement d'hôte.
- « Pair introuvable » est écouté sur l'objet peer, là où PeerJS l'émet : un hôte vraiment
  absent est constaté tout de suite au lieu d'attendre le délai.
- **Onglet en arrière-plan** ou retour de connexion : les minuteurs sont remis à zéro
  (`visibilitychange`, `online`), sinon un onglet ralenti par le navigateur passait pour une
  déconnexion.
- Les erreurs sans gravité (pair parti, hoquet réseau) ne coupent plus la session.

Pendant une reconnexion, un bandeau « Connexion instable » s'affiche ; il disparaît dès que
la liaison est rétablie.

### Si l'hôte disparaît

Un **battement de cœur** circule dans les deux sens (toutes les 2,5 s). Après 8 s de silence,
on tente de se rebrancher ; ce n'est qu'après l'échec de ces tentatives — une quinzaine de
secondes en tout — que l'hôte est déclaré perdu :

- l'hôte tombe et il reste **au moins deux personnes** → le survivant au plus petit
  identifiant **reprend le même code**, les autres s'y rebranchent tout seuls (~6 s), et le
  tableau continue de se synchroniser ; un message le signale dans le tchat ;
- l'hôte tombe et il ne reste **qu'une personne** → la session se ferme proprement, avec un
  avis en haut de l'écran. Le tableau, lui, reste intact en local ;
- un invité disparaît sans prévenir → il sort de la liste des participants au bout de ~9 s.

Reprendre le **même code** est la clé : c'est ce qui permet aux autres de retrouver la session
sans rien se redire, et à quelqu'un d'arriver plus tard avec le code initial.

## Vue d'ensemble

Une **minimap** en bas à gauche montre les blocs en miniature et le cadre de la vue courante ;
un clic ou un glisser dedans déplace la vue ([Minimap.jsx](src/components/Minimap.jsx)).

## Persistance

Le document (traits, éléments, connexions, position de la vue) est enregistré automatiquement ~500 ms
après chaque modification dans **IndexedDB** (`moodboard` › `boards`), un enregistrement par
tableau plus un index, avec repli sur `localStorage` — et, si un compte est connecté, une
copie en base (voir plus haut). L'indicateur en haut à droite est le voyant « Status » du
moteur d'origine : une grille de diodes dont le motif change avec l'état. Il s'anime pendant
l'enregistrement, devient une coche verte une fois fait, et prend un autre motif en cas
d'erreur. Tout est rechargé au
démarrage ; le bouton 🗑 vide le tableau (annulable avec `⌘Z`).

## Thème clair et sombre

L'interrupteur est dans la fenêtre du compte, ligne **Apparence**. C'est le « Day Night » du
moteur d'origine : une pastille qui glisse, un **soleil** ou une **lune en pixel-art**. Au
basculement, une **vague de lumière** (WebGL) traverse tout l'écran : le moteur photographie
la page avant et après le changement, puis passe de l'une à l'autre. La photo reprend les
feuilles de style, les images et les vidéos visibles, pour que rien ne disparaisse le temps de
la vague.
Le choix est retenu ; sans choix, le thème suit celui du système. Un petit script dans
`index.html` le pose avant le premier affichage, pour éviter un éclair blanc.

Les composants n'écrivent plus de gris en dur : ils piochent dans une vingtaine de variables
définies dans [index.css](src/index.css) (`--surface`, `--text`, `--text-2`…), et le thème
sombre ne fait que les redéfinir sous `:root[data-theme='dark']`. Les transparences passent par
des triplets RGB — `rgb(var(--ink) / 0.06)` assombrit en clair et éclaircit en sombre.

Le **contenu** garde ses couleurs, à une exception près : l'**encre noire** par défaut, qui
disparaîtrait sur fond sombre, s'y affiche claire — traits, textes, formes et fils
([theme.js](src/lib/theme.js)). Le surligneur, qui multiplie en clair, éclaire en sombre.
Le document, lui, ne change pas : l'**export PNG reste sur fond blanc**, encre noire.

## Présentation et note vocale

Dès qu'un **cadre** existe, la barre d'outils propose **Présenter**. La barre du bas porte le
lecteur « Step Player » du moteur d'origine ([Present.jsx](src/components/Present.jsx)) : une
marche par scène, la
scène en cours allongée en rangée de cases, un clic sur une marche pour y sauter, et une
**lecture automatique** qui remplit la barre case après case et passe à la scène suivante
toutes les six secondes.

Le micro de la barre d'outils enregistre une **note vocale** (modèle « Record »,
[Recorder.jsx](src/components/Recorder.jsx)) : une pilule en bas de l'écran, un voyant rouge
qui clignote, le chrono en chiffres roulants, l'onde du micro en colonnes de pixels. Le carré rouge (ou Entrée) garde
la note, qui devient un bloc audio au centre de la vue ; Échap l'abandonne. Le glisser de
fichiers sur le tableau affiche, lui, une zone de dépôt avec une flèche en pixels qui monte
(modèle « File Upload »).

## Langage pixel (UX Pilot)

Les éléments repris des modèles UX Pilot ne sont pas des imitations : l'appli embarque le
**moteur PixelUI d'origine** ([src/vendor/pixel-ui](src/vendor/pixel-ui/README.md)), chargé à
la demande dans un morceau à part, et ce sont ses propres composants qui s'affichent :
interrupteur jour / nuit, sélecteur, QR, fusée, voyant, lecteur d'étapes, et les cartes à
vague de lumière, dont l'appli fournit les écrans
([PixelUi.jsx](src/components/PixelUi.jsx)). Le moteur suit le thème de l'appli.

Le reste du pixel-art passe par le peintre du moteur
([Pixels.jsx](src/components/Pixels.jsx)), sur la même grille de 3 px et avec le même éclat :
les **dessins** décrits en lignes de caractères ([pixels.js](src/lib/pixels.js)), les
**textes** en glyphes 5 × 7 (codes de session) et les **chiffres roulants**. Tout s'arrête si
le système demande moins de mouvement.

| Modèle | Où |
| --- | --- |
| Day Night | interrupteur de thème, fenêtre du compte |
| Deploy | carte du compte, envoi des tableaux |
| Status | indicateur d'enregistrement |
| Mode | onglets du partage |
| Shipping | publication d'un lien public |
| QR Code | liens public et d'invitation |
| Join Call | carte de la session en cours |
| Boarding Pass | invitation `#s=<code>` |
| Step Player | barre de présentation |
| Generate | aperçu de l'export PNG |
| File Upload | zone de dépôt de fichiers |
| Record | note vocale |
| Star | tableaux favoris |
| Bars, Chart | graphiques en cases et en points |

## Animations

Durées et courbes sont trois variables partagées (`--fast`, `--base`, `--slow`, plus deux
courbes) définies dans [index.css](src/index.css), pour que tout bouge de la même façon :

- les blocs **apparaissent** avec un léger ressort, les poignées de sélection aussi ;
- une **remise en page automatique** (changement de disposition d'une carte mentale, tri d'un
  groupe, alignement d'une sélection) fait **glisser les blocs** vers leur nouvelle place au
  lieu de les téléporter — et uniquement dans ce cas : pendant un glisser à la souris, aucune
  transition, sinon le bloc traînerait derrière le curseur ;
- menus, palette, menu contextuel, infobulle, fenêtre de partage et messages du tchat entrent
  en fondu-glissé ; les boutons s'enfoncent légèrement au clic ;
- les rails, la barre de réglages et les curseurs distants ont leurs propres animations,
  décrites plus haut.

Tout est neutralisé d'un bloc si le système demande **moins de mouvement**
(`prefers-reduced-motion`).

## Performance

Le tableau reste à 120 fps en déplacement, même dézoomé et chargé :

- la grille est un **motif mis en cache** (un `fillRect` par image) avec un pas qui double
  quand on dézoome, au lieu d'un `arc()` par point — c'était des dizaines de milliers
  d'appels par image ;
- les traits hors écran sont **ignorés** grâce à une boîte englobante mémorisée par trait ;
- souris, trackpad et molette sont **regroupés à une mise à jour par image** (`requestAnimationFrame`) ;
- les blocs et les fils sont **mémoïsés** : un panoramique ne re-rend aucun bloc, et la couche
  des éléments est promue en texture (`will-change`) ;
- les fils sont dessinés en **coordonnées écran** (SVG de la taille de la fenêtre) ;
- une animation de bloc visuel **se met en pause hors écran** (`IntersectionObserver`), ce qui
  compte quand on dézoome sur beaucoup de blocs animés.

## Structure

```
src/
  main.jsx                  point d'entrée
  App.jsx
  index.css
  components/
    Whiteboard.jsx          document, historique, canvas, pan/zoom, sélection, connexions
    Whiteboard.css
    Toolbar.jsx             barre d'outils flottante (taille fixe)
    ContextBar.jsx          barre des réglages du moment, largeur animée
    BoardRail.jsx           barre latérale : tableaux, vignettes, export PNG/JSON, import
    Minimap.jsx             vue d'ensemble et navigation
    ShareDialog.jsx         partage : code, session, lien public
    BoardingPass.jsx        invitation à une session (lien #s=)
    AccountDialog.jsx       compte, envoi / récupération, apparence
    ExportDialog.jsx        aperçu de l'export PNG
    Recorder.jsx            note vocale : chrono, onde, enregistrement
    Present.jsx             barre de présentation (marches, lecture automatique)
    PixelUi.jsx             composants du moteur PixelUI (jour / nuit, QR, cartes…)
    Pixels.jsx              pixel-art, textes et chiffres peints par le moteur
    ChatRail.jsx            rail droit : participants repliés, tchat déployé
    QuickChat.jsx           saisie rapide ouverte à la position du curseur
    Pings.jsx               ondes visuelles pour pointer un endroit
    RemoteCursors.jsx       curseurs des participants, interpolés
    Icons.jsx               jeu d'icônes SVG inline (aucune dépendance)
    BoardItem.jsx           élément image / code / visuel / groupe : déplacer, redimensionner
    BoardItem.css
    ImageCrop.jsx           recadrage d'une image : volets d'ombre, poignées, validation
    Library.jsx             bibliothèque de modèles : parcourir, renommer, reposer
    ChartBlock.jsx          graphique SVG lu depuis un tableau du board
    MediaBlock.jsx          vidéo, son et PDF lus sur place
    FontBlock.jsx           spécimen d'une police déposée
    FileBlock.jsx           pièce jointe : ce qu'on ne sait pas afficher
    EmbedBlock.jsx          cadre intégré ou carte de lien
    Thumb.jsx               vignette partagée (rail des tableaux, bibliothèque)
    PaletteBlock.jsx        nuancier tiré d'une image, cliquable
    GroupBlock.jsx          zone de groupe : bande de couleur + zone colorée
    MindNode.jsx            nœud de carte mentale : case à cocher, jauge, édition
    ShapeBlock.jsx          rendu SVG des formes (rect, ellipse, triangle, losange, ligne, flèche)
    TextBlock.jsx           note colorée ou texte simple
    GroupBlock.css
    SketchBlock.jsx         bloc visuel : aperçu live, modes, pause, export image
    SketchBlock.css
    Links.jsx               calque SVG des connexions
    Links.css
  lib/
    storage.js              IndexedDB (documents, modèles, gros médias) + repli localStorage
    assets.js               d'où vient le contenu d'un bloc : document ou rangement à part
    files.js                fichiers → éléments (image, vidéo, son, PDF, police, pièce jointe…)
    embed.js                liens : intégration chez les services connus, carte ailleurs
    chart.js                graphiques : lecture d'un tableau, échelles, géométrie SVG
    highlight.js            coloration syntaxique minimale + détection de langage
    sketch.js               exécution des blocs visuels (2D / SVG / three.js) + capture
    links.js                géométrie des fils : ancrage, courbe, pointes de flèche
    groups.js               zones de groupe : appartenance par zone, tri automatique
    mindmap.js              arbre : disposition automatique, branches, progression
    shapes.js               formes : liste, normalisation du tracé, fabrique
    align.js                alignement d'une sélection multiple
    snap.js                 aimantation aux bords et centres voisins
    export.js               export PNG (canvas + foreignObject) et JSON
    share.js                code de partage : compression et encodage
    session.js              session WebRTC : connexions, relais, messages
    cloud.js                Supabase : compte, tableaux en base, images dans le Storage
    shake.js                détection du secouage de souris
    caret.js                position à l'écran du curseur de saisie
    preview.js              vignette d'un tableau : rectangles normalisés stockés dans l'index
    theme.js                thème clair / sombre : choix, encre par défaut adaptée
    pixels.js               dessins pixel-art, glyphes 5 × 7
    pixelui.js              chargement du moteur PixelUI, thème partagé
    palette.js              palette générée (16 teintes × 5 valeurs + gris)
    images.js               recadrage normalisé et masques d'image
    swatch.js               teintes dominantes d'une image
    lasso.js                appartenance à un tracé de sélection
  vendor/
    pixel-ui/               moteur PixelUI d'UX Pilot, copié avec ses correctifs
scripts/
  vendor-pixel-ui.mjs       recopie le moteur et applique les correctifs
```

Le document est `{ strokes, items, links }` — un `item` est une image, un bloc de code, un
bloc visuel, une note, une forme, une zone de groupe ou un nœud de carte mentale : les traits sont rasterisés sur un `<canvas>`, les
éléments sont des nœuds DOM dans un calque transformé — texte net à tous les niveaux de zoom.
L'historique conserve des instantanés complets du document, d'où un `⌘Z` uniforme sur le
dessin comme sur les éléments.
