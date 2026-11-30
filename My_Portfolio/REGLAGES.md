# Les boutons de réglage

Tout ce qui suit se change à la main, sans rien installer. Tu ouvres le fichier,
tu changes un nombre, tu enregistres, tu recharges.

## Avant tout : voir tes changements

Le navigateur garde les fichiers en mémoire. Après une modification, un simple
rechargement peut te montrer l'ancienne version. Recharge en forçant :

**⌘ + ⇧ + R** (Cmd + Maj + R)

C'est le seul piège de la journée. Si ton changement « ne marche pas », c'est
neuf fois sur dix ça.

Ou ne t'en occupe plus : `python3 tools/apercu.py` sert le site sans cache et
le recharge tout seul à chaque enregistrement.

> Le `?v=84` qui traîne dans `index.html` sert pour la mise en ligne, pas pour
> toi. Tu n'as pas besoin d'y toucher pendant que tu bricoles.

## Si tu casses quelque chose

Les sauvegardes sont sur le bureau, à côté du dossier :
`My_Portfolio - sauvegarde avant formulaire 12-10-2026` est la plus récente.
Chacune a son `RESTAURER.txt`. Rien n'est jamais perdu — bricole tranquille.

---

## La courbe de vitesse du site

C'est le réglage le plus puissant du lot. Une seule ligne, en haut de
`css/styles.css` :

```css
--courbe: cubic-bezier(.16, 1, .3, 1);
```

Elle est employée **23 fois** dans le site — les titres, les blocs qui montent,
le menu, la carte du formulaire, le repère de section. La changer là les change
toutes d'un coup. C'est l'allure du site entier dans quatre nombres.

### L'atelier pour la dessiner

Double-clique sur **`tools/courbes.html`**.

C'est l'éditeur de graphe d'After Effects, pour le web. Tu tires les deux
poignées ; à gauche la courbe de progression, à droite **le graphe de vitesse**
— celui que tu lis dans AE. Un carré rejoue le mouvement en boucle pendant que
tu règles, et la durée est au curseur.

Les quatre nombres de `cubic-bezier(x1, y1, x2, y2)` sont exactement les deux
poignées de ta courbe dans AE : `x` le temps, `y` le chemin parcouru. Une
poignée tirée haut et à gauche donne un départ brutal qui s'éteint en glissant
— c'est ta courbe actuelle, avec une pointe à **6,25× la vitesse moyenne**.

Les courbes déjà employées ailleurs sur le site sont en bas de l'atelier, en
boutons : tu peux les comparer sans rien chercher.

Le cadre est plus haut que large : le carré du 0 à 100 % est au milieu, et les
bandes grisées au-dessus et en dessous sont le **dépassement**. Une poignée
montée là-dedans fait aller la chose au-delà de sa cible avant de revenir —
c'est l'« élan » de la liste. À manier avec parcimonie : une seule chose qui
rebondit sur une page, sinon ça devient du dessin animé.

> **Si tu te perds**, clique n'importe quel bouton du bas : chacun remet une
> courbe entière. « La courbe du site » te ramène à l'état d'origine.

## Le repère de section (« 01 — à propos »)

Chaque section porte son rang et son nom. Il **reste attaché à elle** : il monte
avec la section, s'accroche juste sous ton nom le temps qu'on la traverse, puis
repart vers le haut avec elle quand elle s'en va — et la suivante amène le sien.
C'est `position: sticky` qui le tient : le navigateur lui-même, aucun script au
défilement.

### Son allure — `css/styles.css`, chercher `.section-repere`

```css
.section-repere {
  top: var(--repere-haut);                   /* où il s'accroche */
  font-family: 'Poppins', 'Geist', sans-serif;   /* la police */
  font-size: .8125rem;                       /* 13 px */
  font-weight: 700;                          /* gras */
  letter-spacing: .2em;                      /* l'écartement des lettres */
  text-transform: uppercase;                 /* ou lowercase, ou none */
}
```

Poppins, la police de ta signature, n'est chargée qu'en gras : garde `700`
avec elle. Une autre graisse serait fabriquée par le navigateur, et ça se voit.
Les autres polices du site sont variables : toutes les graisses existent
vraiment, de `100` à `900` pour Geist, de `200` à `700` pour Clash Display.

C'est lui qui nomme les sections à l'écran : leur titre en grand est caché
(classe `titre-cache` dans `index.html`), sauf celui d'« à propos ». Retire
`titre-cache` d'un titre pour le faire reparaître.

Si tu le grossis encore, monte aussi `--repere-ligne`, en haut de
`css/styles.css` (`20px`) : c'est sa hauteur de ligne, et le fondu du haut la
compte pour savoir jusqu'où descendre.

Les trois polices déjà chargées, à essayer en changeant `font-family` :

| À écrire | L'effet |
|---|---|
| `'Geist', sans-serif` | neutre et net, celle du texte |
| `'Clash Display', sans-serif` | plus caractérielle, la police des gros titres |
| `'Geist Mono', monospace` | technique, celle des petites étiquettes |
| `'Poppins', sans-serif` | ronde, celle de ton nom et des repères — en gras (`700`) seulement |

### Où il s'accroche — en haut de `css/styles.css`

```css
--entete-pad:  clamp(16px, 2.4vw, 30px);                       /* la marge de l'en-tête */
--repere-haut: calc(var(--entete-pad) + 1.55 * .9375rem + 7px); /* sous le nom */
```

Le `7px` est l'écart entre ton nom et le repère. Le `1.55 * .9375rem` est la
hauteur de la ligne du nom : elle est fixée sur `.entete-nom` pour que ce calcul
tienne quelle que soit la police chargée — si tu changes l'un, change l'autre.

### Les trois pièces qui le font tenir

- **Il est posé directement dans sa section**, en tête (`repereDeSection()`,
  [js/app.js](js/app.js)). Un élément collant ne tient que dans son parent :
  posé plus profond, il ne tiendrait que le temps de ce parent-là.
- **Il passe devant le fondu du haut.** Le fondu (`.voile-haut`) vit dans la
  page, sous les repères ; dans l'en-tête, il les aurait recouverts.
- **Il repart sous une plaque.** Derrière ton nom seul, une plaque de la
  teinte du fond (`.entete-gauche::before`) : un repère qui s'en va glisse
  dessous au lieu de croiser ton nom.

### Le fondu du haut

Un seul ruban, qui efface la page juste sous ton nom et le repère de section.
`css/styles.css`, chercher `.voile-haut` :

- `--voile-haut`, en haut de la feuille — où le fondu finit (≈ 130 px). Plus
  grand, il efface plus de page.
- `calc(var(--repere-haut) + var(--repere-ligne))` — jusqu'où il est plein : juste
  sous le repère, pour que la page ne croise ni ses lettres ni celles de ton nom.
  Il a la même hauteur sur toute la largeur de l'écran.
- Sa teinte est celle de la page à chaque instant, même pendant un fondu
  (`--teinte-page`, voir « La couleur de la page » dans `css/styles.css`). C'est
  ce qui évite une bande ou un rectangle d'une autre teinte en haut de l'écran.

Il s'aligne sur ton nom tout seul, même dans « à propos », section plus étroite
que les autres. Celui d'« à propos » ne prend aucune place (`height: 0`) — la
vue de la section doit coller pile à son bord — et paraît au rythme de la
découverte du bloc.

> **Le piège.** Ne mets pas `overflow: hidden` (ni `auto`) sur une section ou
> sur `main` : un élément collant ne colle plus dans un parent qui coupe ce qui
> dépasse.

---

## Les blocs qui montent au défilement

`css/styles.css`, chercher `[data-monte]` :

```css
[data-monte] {
  opacity: 0; transform: translateY(8px);           /* d'où ils partent */
  transition: opacity .75s ease calc(var(--rang, 0) * 85ms),
              transform .95s cubic-bezier(.16, 1, .3, 1) calc(var(--rang, 0) * 85ms);
}
```

- `translateY(8px)` — de combien ils montent. Juste un soupçon : `0` pour
  qu'ils apparaissent sur place, `24px` pour le geste ample d'avant.
- `.95s` — leur durée.
- `85ms` — le décalage entre deux blocs qui se suivent. Plus grand, ils
  arrivent en file ; plus petit, ils arrivent ensemble.
- `var(--courbe)` — la courbe, qui vient de la variable d'en haut. Ne la
  remplace pas par des nombres ici : tu couperais ce bloc du reste du site.

---

## « Ce que je fais » : le titre et la pile de cartes

À gauche, le titre à la manière du « What I do » de Moncy et le texte du
métier en cours ; à droite, la pile de cartes d'aquidev.com. La page se retient
sur la section et le défilement fait passer les cartes ; un geste ou une flèche
fait défiler la page jusqu'au métier visé.

### Le geste — en tête de `js/pratique.js`

```js
const JETE = 0.28;          // la part de la largeur d'une carte au-delà de laquelle elle est jetée
const ELAN = 0.7;           // la vitesse (px/ms) qui la jette quelle que soit la distance
const ENVOL = 360;          // combien de temps une carte jetée file avant de se ranger, en ms
const INVITE = 900;         // le délai avant que la carte esquisse le geste, en ms
const INVITE_ENTRE = 7000;  // puis entre deux esquisses, tant qu'on n'a pas touché la pile
```

- `PAS = 0.7` — le défilement que prend une carte, en hauteur d'écran. `1` pour
  un passage plus lent, `0.4` pour une série vive.
- `POSE = 0.15` — où la page s'arrête dans ce pas après un geste ou une flèche.
- `MARGE = 0.06` — de combien il faut dépasser un bord pour changer de carte.
- `BALANCE_*` — la pile qui penche avec le scroll : `BALANCE_VITESSE` plus petit, elle
  penche plus vite ; `BALANCE_X`, `_Y`, `_R` à `0` pour qu'elle reste droite.
- `ARRIVEE_*` — comme la pile est défaite quand la section entre par le bas.
- `JETE` et `ELAN` — plus petits, la carte part plus facilement.
- `ENVOL` — une carte jetée file d'abord hors de la pile, puis revient se
  ranger derrière. `600` la laisse filer plus loin avant son retour.
- `JET_MIN` et `JET_MAX` (240 et 620 ms) — lancée d'un geste, la carte part à
  la vitesse du doigt : la durée du jet en découle, bornée par ces deux-là.

### L'allure — `css/styles.css`, chercher `Ce que je fais`

- **Le titre**, `.pratique-entete` : `font-size: min(calc(4vw + 25px), 19cqi)`,
  la taille du titre de Moncy. Le mot penché est un `em`, le mot en couleur un
  `strong` ; sa couleur est celle de la carte du dessus, `--pile-teinte`.
- **Le texte**, `.pratique-texte` : `[data-etat="attend"]` est d'où monte le
  nouveau (`26px` plus bas), l'état de base celui où part l'ancien (`-16px`).
  Les durées sont celles de `.pratique-texte.allume` (`1s` comme la carte).
- **La taille des cartes**, `.pratique` dans `@media (min-width: 1000px)` :
  `--carte-l: min(800px, 55vw, …)` et `--carte-forme: 6 / 5` (paysage). Au
  téléphone, `min(100%, 420px)` et `5 / 6`.
- **La pile**, `[data-place="1"]` et `[data-place="2"]` : de combien les cartes
  du dessous remontent, rétrécissent et penchent (`-4%`, `.95`, `-2deg`…), et
  `--ombre`, de combien elles s'assombrissent.
- **L'éventail du survol**, juste en dessous dans `@media (hover: hover)` : la
  carte de gauche part de `-10%` en penchant de `-6deg`, celle de droite de
  `10%` et `6deg`, et celle du dessus rétrécit à `.96` pour les laisser voir.
  Plus que `12%`, celle de droite sort de l'écran sur un portable.
- **Le jet**, `[data-place="parti"]` : `112%` la distance, `16deg` l'inclinaison ;
  `[data-place="arrive"]`, d'où revient la carte ramenée par la gauche.
- **Le rebond**, `.pratique-carte.revient` : la courbe
  `cubic-bezier(.34, 1.56, .64, 1)` dépasse puis revient.
- **L'invitation**, `@keyframes pratique-invite` : les `-28px` et `20px` du
  geste esquissé.

### Les logos des outils (cartes et travaux)

`css/styles.css`, chercher `Les outils d'un projet ou d'un métier`.

- `--glyphe: clamp(2rem, 4vw, 3rem)` — la taille d'un logo, celle de Siméon.
  Dans les cartes de « ce que je fais », un peu plus petit :
  `.pratique-carte .outils-logos { --glyphe: … }`.
- `85%` — leur force au repos, dans `color-mix` ; `100%` les met à pleine encre.
- `scale(1.1)` — de combien ils grossissent au survol.
- `* .62` sur `.outil-glyphe-texte` — la taille des initiales par rapport au
  logo.

---

## Le parcours

`css/styles.css`, chercher `Parcours` :

- `--allee` — la largeur du milieu, où passe la ligne.
- `gap` de `.parcours` (`clamp(76px, 14vh, 150px)`) — l'écart entre deux
  étapes.
- `.section-parcours > .section-repere` : `margin-bottom` — l'air entre
  « 04 — parcours » et le contenu.
- `.section-parcours` : `padding-bottom` — l'air après la dernière étape,
  avant « 05 — outils » ; il laisse aussi la place au glissement.
- `20%` dans `.parcours-cadre` — jusqu'où le contenu glisse vers le bas
  pendant qu'on défile (celui de Moncy). Plus, la section reste plus
  longtemps à l'écran ; `0%`, elle défile normalement.
- `.1` dans l'opacité de `.parcours-etape` — une étape que le point n'a pas
  encore atteinte (`0`, invisible ; `.3`, déjà bien lisible).
- `--lueur-pleine` sur `.parcours-point` — la lueur du point ; `110px` est la
  taille du grand halo, `24%` son intensité.
- `@keyframes parcours-pouls` et `.8s` — sa pulsation pendant le trajet (celle
  de Moncy). Il cesse de pulser une fois arrivé.

`js/app.js`, en tête de `parcours()` :

- `POINTE = 0.5` — la hauteur de l'écran où se tient la pointe de la ligne
  pendant qu'elle se trace (`0.4`, plus haut, elle arrive plus tard ; `0.62`,
  plus bas, plus tôt).
- `ALLUME = 180` — sur combien de pixels une étape passe d'éteinte à
  allumée.
- `ALLUME_LIGNE = 90` — sur combien de pixels la ligne et son point
  apparaissent quand on arrive sur la section.
- `GLISSE_DEBUT = 0.29` — à quel moment du passage le glissement commence.

---

## Le verre

Une seule recette pour tout le verre du site — la jauge de retour, les
pastilles des outils, le bouton « GitHub », le curseur. `css/styles.css`,
chercher `Le verre` :

```css
.verre {
  border: 1px solid var(--carte-cadre);            /* le cadre d'un pixel */
  background: var(--carte-fond);                   /* le fond pâle */
  backdrop-filter: blur(var(--verre-flou, 14px)) saturate(160%);
}
```

- `--verre-flou` — le flou de ce qui passe derrière : `14px` par défaut. Le
  curseur a le sien, plus léger (`3px`, chercher `.curseur`).
- `saturate(160%)` — la vivacité des couleurs vues à travers. `100%` les
  laisse telles quelles.
- Les teintes viennent des variables de la carte du formulaire, en haut de la
  feuille, une fois pour le clair et une fois pour le sombre :
  `--carte-fond`, `--carte-cadre`, `--carte-arete-a/b/c` (l'arête lumineuse),
  `--carte-eclat` (l'éclat en haut à gauche). Les changer change aussi la
  carte du formulaire.

Pour mettre du verre ailleurs, ajoute la classe `verre` à l'élément, et
`position: relative` s'il n'est pas déjà positionné : l'arête et l'éclat s'y
accrochent.

---

## Le bandeau

Les mots : `bandeau`, dans `content/contenu.js`.

Leur allure, `css/styles.css`, chercher `Le bandeau` :

- `font-size: clamp(3.4rem, 11.5vw, 11rem)` — leur taille.
- `font-weight: 600` — leur graisse, de `200` très fin à `700` très gras.
- `-webkit-text-stroke: 1.5px` — l'épaisseur du contour de la seconde ligne.
- les `padding` de `.bandeau` — l'air au-dessus et au-dessous.

Leur glissement, `js/app.js`, chercher `function bandeau` : `COURSE = 0.5`.
Plus grand, les lignes filent plus vite au défilement ; `0.2`, elles dérivent à
peine. Si tu montes beaucoup `COURSE`, monte aussi `REPETITIONS`, sinon le bout
de la ligne finit par entrer dans l'écran.

---

---

## Le curseur

`js/curseur.js`, tout en haut :

```js
const TAILLE = 26;        // le diamètre du cercle, en pixels
const SUITE = 0.4;        // 1 : collé à la souris ; plus petit, il traîne
const ECART = [14, 8];    // le jeu laissé autour d'un lien (largeur, hauteur)
const AIMANT = 0.14;      // de combien la plaque suit le geste sur un lien
const GROSSI = 1.7;       // sur un grand lien (un visuel), le cercle grossit
```

- `CIBLES`, juste en dessous, liste ce qu'il vient entourer : les liens et
  boutons de l'en-tête, la jauge, les boutons pilules, les pastilles des
  outils, les liens du contact. Ajoute un sélecteur pour qu'il entoure autre
  chose.
- Le flou sous le cercle, dans `css/styles.css`, chercher `.curseur` :
  `--verre-flou: 3px`. Sur ce qui se clique, il passe à `0px` (`.sur-cible`,
  `.sur-lien`) pour qu'on voie ce qu'on vise.

---

## La vitrine des outils

Le rythme, en tête de `js/outils.js` :

```js
const PAS = 0.34;      // l'écart vertical entre deux cartes, en hauteur d'écran
const ENTREE = 0.55;   // le vide avant la première carte : le titre arrive seul
```

- Le mouvement sous le curseur et le balancement au repos sont ceux du formulaire :
  `js/vivant.js`, en tête (`PENCHE_X`, `PENCHE_Y`, `ELEVE`, `BALANCE`, `TANGUE`).
- `PAS` plus petit : les cartes se suivent de plus près, et il y en a plus à
  l'écran en même temps. `0.5` : une à la fois, ou presque.
- `VOIES`, juste dessous : où tombe chaque carte (`x`, en % de la largeur), sa
  largeur relative (`l`), sa vitesse en plus du défilement (`v`, de `0` à `3`)
  et son inclinaison au passage (`r`, en degrés). Elles sont reprises dans
  l'ordre ; `VOIES_ETROIT` sert sous 760 px.

Le mouvement, `css/styles.css`, chercher `.vitrine-carte` :

- `5px` dans `filter: blur(…)` — le flou à l'entrée et à la sortie (le même que
  chez Pratham). `0px` : toujours nettes.
- `.3` et `.7` — la bande du milieu de l'écran où la carte est nette.
- `90px` — la course ajoutée par cran de vitesse `v`.
- `-18deg` — l'inclinaison en profondeur quand elle passe. `0deg` : à plat,
  comme chez Pratham.
- `--largeur: clamp(150px, 17vw, 260px)` — la largeur d'une carte ordinaire.

Le grand titre, chercher `.vitrine-titre` : `9%` dans `color-mix(…)`, c'est sa
pâleur. `20%` le rend franchement lisible.

---

## Le paragraphe d'« à propos »

Les mots s'allument presque ensemble et la dernière ligne, étirée au départ,
revient à sa place (d'après le paragraphe sous l'accueil de prathamfolio.com).
Tout suit l'apparition de la section. `css/styles.css`, chercher
`.apropos-texte .mot` :

- `2.1` et `.01` — la durée d'allumage d'un mot et l'écart entre deux mots
  (les valeurs de Pratham). `.05` donne une vraie vague, mot après mot.
- `/ .8` — la part de l'apparition pendant laquelle la dernière ligne se
  resserre. `/ .5` : elle a fini à mi-chemin.
- `.94` (dans `.apropos-texte.en-mots`) — la taille du paragraphe au départ ;
  `1` : il ne grandit pas.

---

## Le ruban du menu

`css/styles.css`, chercher `Le ruban du menu`, dans `@media (min-width: 761px)` :

- `.entete.hors-accueil .ruban` : `transform .7s var(--courbe) .2s` — la
  descente des trois traits et son retard (les valeurs de Siméon). `0s` de
  retard : ils arrivent dès que l'accueil est quitté.
- `.ruban-pilule` : `.15s` — le temps avant que la pilule se referme quand le
  pointeur s'en va. Plus long, elle pardonne un geste maladroit ; `0s`, elle
  se ferme aussitôt.
- `.ruban:hover .ruban-pilule` : `.45s` — son ouverture ; `translateX(18px)
  scale(.96)`, d'où elle part.
- `.ruban-bouton` : `54px` — la taille du rond des trois traits.
- Les traits et la pilule sont en **verre**, la recette du site (classe
  `verre`, voir « Le verre ») : `--verre-flou: 22px` sur `.ruban-bouton,
  .ruban-pilule` règle le flou de la page vue à travers. Seuls les traits
  ouvrent la pilule : le reste du coin laisse passer le pointeur.
- `--ruban-haut: max(8px, calc(var(--entete-pad) - 12px))` — sa hauteur
  depuis le haut de l'écran.
- `.ruban-pilule .entete-nav a.actuel` — l'encadré de la section traversée :
  `22%` son trait, `7%` son fond.

Le seuil, en tête de `function ruban` dans `js/app.js` :

```js
const RUBAN_SEUIL = 40;   // px : l'accueil est quitté quand son bas passe à 40 px du haut
```

---

## La gerbe du contact

`css/styles.css`, chercher `La gerbe` ; `js/reseaux.js`, en tête.

- `--bulle` — le diamètre des bulles ; `clamp(170px, 15vw, 240px)` — la largeur de
  leur colonne ; `--gerbe-h` — la hauteur de leur rangée, sous 1200 px.
- `.95s` et `cubic-bezier(.18, 1.55, .4, 1)` — le jaillissement : `1.55` le fait
  dépasser puis revenir. `90ms` — l'écart entre deux bulles.
- `4.4s` et `4.5px` — la durée et l'amplitude du flottement.
- `scale(1.16) rotate(-8deg)` — la bulle au survol ; `.55` et `scale(.9)` — ses voisines.
- `.38` — l'opacité d'un compte sans adresse.
- `TRAVERS`, `PENCHE`, `SEUIL` — la place et l'inclinaison de chaque bulle, et la
  part visible à l'écran pour qu'elle jaillisse.

## Les réseaux

`css/styles.css`, chercher `Les réseaux` :

- `50px` / `28px` — la case de chaque icône, et l'icône (celles de Moncy).
- `gap: 20px` et `bottom: 20px` — l'écart entre deux icônes, et le bas de la
  rangée.
- `flex-direction: row` — couchée ; `column` la remet debout, comme chez
  Moncy.
- `left: … calc(var(--marge) - 20px)` — sa place : 20 px avant le bord du
  contenu, comme chez Moncy.
- `.reseaux-bulle` : `.5s` — l'arrivée de la bulle ; `--verre-flou: 18px` —
  son givre ; `scale(.82)` — d'où elle part.
- `.curseur.sur-bloc` — le petit point du curseur sur la colonne ; sa taille,
  `POINT = 9`, en tête de `js/curseur.js`.

`js/reseaux.js`, en tête :

- `MARGE = 0.2` — le bord de chaque case où l'icône cesse de suivre et
  revient au centre (chez Moncy, 10 px sur 50).
- `SUITE = 0.1` — la vitesse à laquelle l'icône rattrape le pointeur (celle
  de Moncy). `0.25` : plus vive ; `0.05` : plus molle.

---

## Le menu du téléphone

`css/styles.css`, dans `@media (max-width: 760px)` :

- `760px` — à partir de quelle largeur le menu se range derrière trois traits.
  Il est écrit **à deux endroits** qui doivent rester d'accord : ici, et dans
  le `matchMedia` de `menu()`, dans `js/app.js`.
- `.55s` sur `.entete-actions` — la vitesse d'ouverture du panneau.
- `width: min(78vw, 330px)` — sa largeur.
- Les `transition-delay` de `.10s` à `.42s` — l'ordre d'arrivée des mots.

---

## La composition de l'accueil

L'accueil tient dans **un écran et un seul** (`min-height: 100svh`), en grand
écran comme au téléphone. Deux blocs encadrent la sphère à mi-hauteur : le
**nom à gauche**, le **métier à droite**. La phrase reste en bas, discrète.

Les deux blocs sont volontairement petits — c'est l'objet qui porte l'écran,
pas la typographie.

### Les mots — `css/styles.css`, chercher `.accueil`

```css
.accueil-bande {
  display: grid; grid-template-columns: auto auto;
  justify-content: space-between; align-items: center;
}
```

`space-between` colle un bloc à chaque bord, `align-items: center` les met à la
même hauteur. Pour les descendre ou les monter, joue sur les deux `padding`
de `.accueil`.

La taille des deux blocs :

```css
font-size: clamp(1.7rem, 2.9vw, 3.1rem);
```

Le `2.9vw` est le nombre de la référence que tu m'as montrée. À `4vw` ils
deviennent imposants et mordront sur la sphère.

Le petit « I'm » a sa propre règle, `.accueil-salut`.

### Le voyage de la sphère au défilement

La sphère fait **un seul geste de toute la page**, et il dure tout le chemin :
de sa pose d'accueil jusqu'à la place que l'image d'« à propos » occupera. Il
ne s'arrête jamais en route pour attendre.

Ce chemin n'est pas réglable directement : c'est la distance entre le haut de
la page et le collage d'« à propos ». Dans `js/app.js`, chercher `const chemin` :

```js
const chemin = aproposEl.offsetTop || 1;
const arrivee = lisse(1 - reste / chemin);
```

`lisse` est la courbe de vitesse du geste — un « easy ease » : il démarre
doucement, prend de la vitesse au milieu, et se pose en douceur. Chercher
`const lisse` :

```js
const lisse = (v) => { const t = ...; return t * t * (3 - 2 * t); };
```

Remplace le retour par `t` pour une vitesse constante, par `t * t` pour un
départ lent et une arrivée sèche, par `1 - (1 - t) * (1 - t)` pour l'inverse.
L'atelier des courbes (`tools/courbes.html`) sert à les dessiner.

> Rien de tout ça n'est joué sur une minuterie : la position de la sphère se
> calcule à chaque image depuis ta position de scroll. Elle avance quand tu
> avances, elle recule quand tu remontes.

### Le collage de l'accueil et ses mots

L'accueil est **plus haut qu'un écran**. Sa vue reste collée en haut pendant
qu'on scrolle, et ses mots s'effacent sur la fin de ce collage — la sphère
leur passe devant en descendant. Dans `css/styles.css`, chercher `.accueil` :

```css
--voyage: 90svh;     /* 70svh en portrait */
```

Ça ne règle plus la course de la sphère, seulement la durée pendant laquelle
l'accueil se tient en place avant de s'en aller.

Le moment où les mots commencent à partir, dans `js/app.js`, chercher
`const sortie` :

```js
const sortie = Math.max(0, Math.min(1, (tenu - 0.45) / 0.45));
```

Le premier `0.45` est le départ du fondu (45 % du collage), le second sa durée.

> **Le piège.** Le fondu est porté par `.accueil-vue` elle-même, pas par ses
> enfants. En portrait, `.accueil-bande` passe en `display: contents` pour
> laisser ses deux blocs se replacer seuls — et un élément en
> `display: contents` n'a pas de boîte, donc ni opacité ni transformation. Posé
> sur les enfants, le fondu était simplement ignoré et les mots de l'accueil se
> retrouvaient par-dessus « à propos ».

### L'apparition d'« à propos »

« À propos » n'arrive pas en montant : le bloc est **tenu à sa place** pendant
que le défilement le découvre. L'image s'ouvre de la gauche vers la droite, les
mots paraissent sur place l'un derrière l'autre, et tout est en place juste
avant que la sphère ne s'immobilise.

La longueur de l'apparition, dans `css/styles.css`, chercher `.section-apropos` :

```css
--apparition: 82svh;    /* un peu moins d'un écran */
```

Plus grand : l'apparition commence plus tôt et traîne. Plus petit : elle est
sèche. La réserve gardée à la fin, dans `js/app.js`, chercher
`RÉGLAGES de l'apparition` :

```js
const FIN_APPARITION = 0.12;
```

C'est la part de la fenêtre qu'on garde pour que tout soit posé **avant**
l'arrêt de la sphère — monte-la si tu veux davantage d'avance.

**Comment le bloc tient.** La section est remontée de `--apparition`
(`margin-top` négatif) : sa vue, collante, se colle donc en haut dès le début de
la découverte, et c'est **le navigateur** qui la tient. La cale du dessous rend
la même longueur, si bien que rien ne bouge dans la suite de la page, et
l'ancre `#apropos` est ramenée à sa place d'avant par `scroll-margin-top`.

> **Le piège.** Ne reviens pas à un bloc retenu par le script (un `transform`
> recalculé au défilement). Sur Mac, le défilement à inertie avance sans
> attendre la page : le script compensait toujours une image trop tard, et le
> texte tremblait. Tout ce qui doit rester immobile pendant qu'on scrolle passe
> par `position: sticky`, jamais par du JavaScript.

Le voile de l'image, chercher `.plan-image-place` : un dégradé qui balaie de la
gauche vers la droite. Le `16%` est la largeur du bord doux — `0%` donne une
coupe nette comme un store, `40%` un fondu très étalé.

Les mots, chercher `.apropos-mots` : ils ne bougent pas. Ils montaient de
`18px` en se découvrant, et ce glissement suivait le doigt — il se lisait comme
un texte qui flotte. Seule l'opacité est décalée, d'une ligne à l'autre :

```css
.apropos-mots > * { opacity: clamp(0, calc((var(--revele,1) - var(--retard,0)) / .7), 1); }
```

`.7` est la part de la fenêtre que chaque ligne met à venir — plus petit, c'est
plus vif. Les `--retard` des `:nth-child()` décalent les départs ; mets-les
tous à `0` et tout apparaît d'un coup. Évite d'y remettre une transformation :
c'est exactement ce qui rendait le mouvement bizarre.

> **Attention.** Ne remets pas `monte()` sur les blocs d'« à propos » dans
> `js/app.js`. C'est l'autre mécanisme d'apparition, celui qui se déclenche une
> fois à l'entrée dans l'écran (`[data-monte].en-place`), et il l'emporte par
> spécificité : les blocs resteraient affichés d'un bloc pendant que le reste
> se découvre.

### Le maintien d'« à propos »

Une fois tout en place, la section se **tient tranquille** : l'image et les mots
ne bougent pas d'un pixel pendant qu'on continue de scroller.

La durée du maintien, dans `css/styles.css`, chercher `.section-apropos` :

```css
--voyage: 95svh;
```

`0` supprime le maintien, `200svh` le fait durer deux écrans.

> **Le piège.** Cette distance est posée par une cale sous la vue
> (`.section-apropos::after`), et surtout pas en `padding` ni en `min-height`.
> Un élément collant ne peut glisser que dans la **boîte de contenu** de son
> parent : en `padding`, il n'a aucune course et ne tient pas du tout ; en
> `min-height`, la course diminue de la hauteur de la vue, et sur un écran
> court l'image repartait avant la fin. La cale, elle, donne toujours
> exactement `--voyage`.

Où la sphère se pose dans l'image, un peu avant son milieu, dans `js/app.js`,
chercher `const milieu` :

```js
const milieu = gauche + (r.right - gauche) * 0.46;
```

`0.46` le met légèrement à gauche du centre. `0.5` le centre exactement.

### Comment la sphère bouge

Dans `js/piece.js`, dans `NUEE_S` :

```glsl
mat3 versObjet = rotY(0.30 + uDescente * 1.5 + t * 0.06) * rotX(-0.22);
```

- `1.5` — de combien elle tourne pendant le voyage, en radians (environ un
  quart de tour) ; `0` ne la fait plus tourner au scroll.
- `0.06` — sa rotation lente, en radians par seconde ; `0` l'arrête.

Juste au-dessus, le **`0.05`** de `local += aDerive * …` est l'amplitude de la
respiration des points. Plus bas, **`portee`** est le rayon autour de la souris
dans lequel les points s'écartent, et le **`0.09`** de `ecran += …` est de
combien ils s'écartent. Le **`13.0`** de `taille` est la taille des points.

### Le sol qui efface la sphère

La sphère quitte l'écran **avec l'image d'« à propos »**. Une fois le maintien
terminé, la vue s'en va vers le haut et la sphère part avec elle : on
ne la retrouve donc pas posée sur le texte des catégories suivantes. C'est la
dernière ligne de sa visée, dans `js/app.js`, chercher `cibleHaut` :

```js
const cibleHaut = Math.min(hautFige, r.top);
```

Tant que l'image n'est pas partie, `r.top` vaut `hautFige` et le minimum ne
change rien ; ensuite c'est l'image qui mène.

Le sol, lui, ne sert plus qu'à rendre la page opaque pour la suite. À partir
des **travaux**, il monte par-dessus et la sphère — déjà sortie — n'est même
plus dessinée : c'est autant de travail en moins pour la carte graphique.

Le sol est `.plan-sol` dans `css/styles.css`. Son bord haut se fond sur
`clamp(110px, 20vh, 260px)` : agrandis-le pour un raccord plus long, réduis-le
pour une arrivée plus franche.

Pour le faire commencer à une **autre section**, change l'identifiant dans
`js/app.js`, chercher `solDepart` :

```js
const solDepart = $('travaux');
```

### Les deux métiers qui se relaient

Le titre de l'accueil de Moncy (moncy.dev), refait sans bibliothèque, dans
sa fonte (**Clash Display**, graisse 600). Deux couches, l'une sous l'autre :

- **derrière, en haut** : le métier qui vient, plus grand, qui s'efface vers le
  bas ;
- **devant, en dessous** : le métier net, qui remonte d'une demi-ligne sur
  l'autre et se décale un peu vers la droite. Il reste entier et net (chez
  Moncy, l'effacement mord aussi sur son haut — on l'a retiré, il ne se lisait
  plus).

À chaque bascule, les lettres du mot en place montent et sortent par le haut
**une à une**, pendant que celles du suivant montent du bas en apparaissant.
Les deux couches basculent ensemble.

Les mots, dans `content/contenu.js` :

```js
titre: ['designer 3d', 'developer'],
```

Tu peux en mettre trois ou quatre, ils défileront à la suite. **Deux termes de
longueur voisine se relaient le mieux** — avec des longueurs très différentes,
le plus long dépasse largement du plus court.

Les mesures, dans `css/styles.css`, chercher `.metiers-couche.derriere`. Elles
sont celles de Moncy, rapportées à la taille du mot de devant :

- `font-size: 1.222em` (derrière) — sa taille par rapport au mot de devant.
  `1em` : les deux de la même taille.
- `margin: -.444em 0 0 .556em` (devant) — de combien il remonte sur le mot de
  derrière, et son décalage vers la droite.
- `color: var(--encre-2)` (derrière) — le gris du site. Chez Moncy, c'est sa
  couleur d'accent (le rouge, `--accent`).

L'effacement du mot de derrière, chercher `mask-image` dans
`.metiers-couche.derriere` :

```css
mask-image: linear-gradient(to bottom, rgb(0 0 0 / .86) 0, transparent .55em);
```

- `.86` — à quel point son haut est net (`1` : tout à fait).
- `.55em` — l'endroit où il a complètement disparu. Plus grand, il reste
  visible plus bas ; `.4em`, il ne reste qu'une frange.

Sur téléphone, la taille du titre se règle avec `7.4vw` (chercher « 8.6
fois ») : le mot de derrière, plus grand, doit tenir dans l'écran
(« designer 3d » y prend 8,6 fois la taille du titre). Avec un mot plus long,
baisse cette valeur.

La petite ligne au-dessus, dans `content/contenu.js` :

```js
titreAvant: 'Creative',
```

Elle a le style de « Hello! I'm ». Laisse `''` pour la retirer — mais alors
remets « creative » dans le métier (`'creative developer'`).

Le mouvement des lettres, chercher `--bascule` (les valeurs sont celles de Moncy) :

```css
--bascule: 1.2s cubic-bezier(.65, 0, .35, 1) calc(var(--i, 0) * .1s);
```

- `1.2s` — le temps que met une lettre à passer.
- `.1s` — le retard de chaque lettre sur la précédente. `.05s` donne une vague
  plus serrée, `0s` fait bouger le mot d'un bloc.
- la courbe démarre et s'arrête en douceur ; c'est elle qui donne la fluidité.
- juste dessous, `80px` — la course des lettres, vers le bas (`attend`) et vers
  le haut (`parti`).

La cadence, en tête de `function metiers` dans `js/app.js` :

```js
const METIERS_PREMIER = 4000;   // ms avant la première bascule
const METIERS_CADENCE = 6000;   // ms entre deux bascules ensuite
```

Garde la cadence au-dessus de la durée d'une bascule entière (1,2 s + 0,1 s
par lettre du mot le plus long, soit 2,9 s pour « creative developer »), sinon
les mots n'ont jamais le temps de se poser.

> Mouvement réduit activé sur la machine du visiteur : le relais ne démarre
> pas, seul le premier métier s'affiche.

### La sphère — `js/piece.js`, chercher `vec2 ancrage`

```glsl
float x = format * mix(0.0, mix(0.24, 0.66, k), d) * uCote;
float y = mix(mix(0.10, 0.05, k), 0.08, d);
```

`k` vaut 0 en portrait, 1 en paysage. `d` vaut 0 à l'accueil, 1 quand on
descend.

- Le **`0.0`** : centré à l'accueil. `0.3` le décale à droite, `-0.3` à gauche.
- Le **`0.05`** : sa hauteur en grand écran — presque au milieu de l'écran.
- Le **`0.10`** : la même chose en portrait, entre le nom et les métiers.

Et juste en dessous, dans `echelleDe`, le **`0.88`** est sa taille à l'accueil.
Au-delà il recouvrira les deux blocs de texte.

> Ce ne sont pas des pixels mais des unités de scène. Un pas de `0.1` déplace
> la sphère d'environ 5 % de la hauteur de l'écran.

## La règle qui tient le site

Une seule idée de mouvement, partout : **les choses montent de sous la ligne**.
Les lettres des titres, les blocs au défilement, les mots du menu, le repère de
section. Si tu ajoutes quelque chose, fais-le monter aussi — c'est ce qui donne
au site l'air d'avoir été fait d'une seule main.

---

## Les boutons : le remplissage au survol

`css/styles.css`, chercher `Les boutons`. Au survol, un bouton se remplit
d'encre (`var(--encre)`) et ses traits prennent la couleur du fond
(`var(--cyclo-bas)`) ; `.5s` et `--courbe` sont la durée et l'allure.

- Les boutons pleins changent de fond : le nom en haut à gauche, les liens du
  menu, fr / en, les flèches des métiers, les icônes des réseaux, l'adresse et
  les réseaux du contact, le bouton d'envoi. Ce bloc vient après toutes leurs
  allures, pour passer devant elles.
- La taille de la pastille est le `padding` de chacun, rendu par une marge
  négative pour que rien ne bouge (`.entete-nom`, `.contact-mail`,
  `.contact-reseaux a`) ; pour une icône de réseau, c'est le `9px` de son ombre.
- Les boutons de verre (les trois traits, la jauge de retour, la pilule
  « GitHub ») se remplissent par l'intérieur : une ombre tournée vers le
  dedans, `inset 0 0 0 var(--remplir) var(--encre)`, dont le survol porte
  `--remplir` à `40px`. Un fond dégradé changerait d'un coup ; l'ombre, elle,
  s'anime.
- Un nouveau bouton : ajoute-le à la liste des pleins, ou des verres, et à
  `CIBLES` dans `js/curseur.js` pour que le curseur l'entoure.

## La bulle du menu, sur l'accueil

`css/styles.css`, chercher `Sur l'accueil : les liens dans une bulle`.

- `top: calc(var(--entete-pad) - 14px)` — la hauteur de la bulle : alignée
  sur le nom, en haut à gauche.
- `padding: 9px clamp(10px, 1.25vw, 18px)` sur les liens — l'air autour de
  chacun ; la bulle s'élargit d'autant.
- `--verre-flou: 18px` — le flou du verre de la bulle.
- Le bouton de la langue, à droite : `height: 40px; padding: 0 16px` juste en
  dessous.

## La langue — `js/langue.js` et `content/contenu.js`

- L'anglais du contenu est dans `SITE_EN`, en bas de `content/contenu.js`.
- L'anglais des mots de la page est dans `PAGE`, en tête de `js/langue.js` ;
  la clé est celle de l'attribut `data-t` (ou `data-t-aria`, `data-t-place`…)
  dans `index.html`. Pour un nouveau texte de la page : donne-lui une clé
  dans `index.html`, et son anglais dans `PAGE`.
- Le français est la langue de départ. Le choix du visiteur est retenu dans
  son navigateur (`localStorage`, clé `langue`).
