# Portfolio — Jorys Agboton

Une page, un objet. Une sphère de quelques milliers de particules, qui respire,
s'écarte sous la souris et baigne dans sa propre lumière, posée sur un cyclo
de studio. Pas de cadre, pas de bibliothèque, pas
d'étape de compilation : quelques fichiers de code et quatre polices.

## Ouvrir

Double-clique sur `index.html`. C'est tout — aucun serveur n'est nécessaire.

**Pour travailler dessus**, lance plutôt l'aperçu en direct :

```bash
python3 tools/apercu.py
```

Le site s'ouvre sur `http://localhost:8000`, et chaque fichier enregistré
recharge la page tout seul, à l'endroit où tu étais. Le terminal note ce qui a
changé. Rien n'est écrit dans le site : la mise en ligne n'en sait rien.

## Bricoler soi-même

**L'allure du site tient dans une ligne** : `--courbe` en haut de
[css/styles.css](css/styles.css), employée 23 fois. Pour la dessiner à la main,
ouvre [tools/courbes.html](tools/courbes.html) — c'est l'éditeur de graphe
d'After Effects, courbe de progression et graphe de vitesse compris.

[REGLAGES.md](REGLAGES.md) rassemble les boutons de réglage : les polices, les
vitesses, les courbes, et la seule chose à savoir pour voir ses changements
(recharger avec ⌘⇧R).

Pour le voir depuis un téléphone sur le même réseau :

```bash
cd ~/Desktop/My_Portfolio && python3 -m http.server 8000
```

## Remplir

Tout le texte est dans **`content/contenu.js`**. C'est le seul fichier à ouvrir
pour remplir le site.

Les champs laissés vides ne disparaissent pas : ils s'affichent **en rouge** sur
la page, avec ce qu'il reste à écrire. Tant qu'il en reste, le site n'est
pas prêt à être mis en ligne.

À remplir en premier :

| Quoi | Où |
|---|---|
| Ton adresse e-mail | `identite.email` |
| Ta ville | `identite.lieu` |
| Tes réseaux | `identite.reseaux` — mets `''` pour masquer une ligne |
| Ce que tu fais | `pratique[].texte` |
| Tes projets | `travaux[]` |
| Ta présentation | `apropos` |
| La photo de « à propos » | `apropos.image` et `apropos.alt` |
| Ton parcours | `parcours[]` |
| Tes outils, leurs logos | `outils.liste[]` |

### La vitrine des outils

D'après « Visual Archive » de [prathamfolio.com](https://prathamfolio.com) :
un grand titre pâle (« boîte à outils ») reste au milieu de l'écran pendant
que **les cartes des outils montent devant lui**. Chacune a sa voie, sa taille
et sa vitesse ; elle est floue quand elle entre et quand elle sort, nette au
centre, et s'incline un peu en passant, comme si elle tournait autour du
titre. Pas de pourcentage : une carte, c'est le logo, le nom, la famille et
une ligne sur ce que tu en fais.

```js
{ nom: 'React', famille: 'bibliothèque', couleur: '#61DAFB',
  logo: './assets/outils/react.svg', symbole: './assets/outils/couleur/react.svg',
  texte: 'des interfaces en composants' }
```

La liste des outils sert aussi de **répertoire des logos** : un métier ou un
projet qui nomme un outil d'ici prend son logo et sa couleur. Un outil qui ne
doit servir qu'à ça, sans carte dans la vitrine, porte `vitrine: false`
(Blender, Substance Painter et GLSL, aujourd'hui).

**Ajouter un outil.** Il a deux logos :

- `symbole` : le vrai logo, en couleurs, sur sa carte de la boîte à outils. Dépose un
  SVG dans `assets/outils/couleur/`.
- `logo` : un SVG d'une seule couleur dans `assets/outils/`, pour les cartes des métiers
  et des projets. Le fichier sert de **masque** : sa propre couleur n'a aucune
  importance. Sans logo (`logo: null`), le `sigle` prend sa place dans un carré, à la
  manière d'Adobe (« VS ») ; sans sigle, les initiales.

Les couleurs livrées sont celles des marques. Le site les éclaircit ou les
assombrit juste assez pour qu'elles tiennent sur les deux fonds — tu peux en
mettre d'autres, elles passeront par le même réglage.

Le grand titre se change dans `outils.titre` ; un « / » passe à la ligne.

### Le bandeau

Entre « à propos » et « ce que je fais », **deux lignes de texte géant** — la
première pleine, la seconde en contour — glissent en sens contraires au fil du
défilement. Elles avancent quand tu descends, reculent quand tu remontes, et
s'arrêtent avec la page. Les mots sont dans `bandeau`, dans
`content/contenu.js` ; une liste vide le fait disparaître.

### Ce que je fais

**Deux moitiés.** À gauche, le titre à la manière du « What I do » de Moncy —
Clash Display, en capitales, `CE QUE` / `JE FAIS`, le deuxième mot penché et le
dernier de la couleur de la carte du dessus — et sous lui le texte du métier dont la carte est
dessus (`pratique[].texte`). À droite, **une carte par métier**, grandes et en
paysage comme sur l'accueil d'aquidev.com : on attrape celle du dessus et on la
jette d'un geste, à gauche ou à droite ; elle file, puis **revient se ranger
derrière la suivante** — la pile tourne sans fin. La flèche « suivant » la jette
à droite ; « précédent » ramène par la gauche la carte rangée au fond. Relâchée
trop tôt, une carte revient en rebondissant ; lancée, elle part à la vitesse
du geste. **Au survol, comme chez Aquilas**, la carte du dessus reste et les
deux du dessous s'ouvrent derrière elle, l'une à gauche, l'autre à droite ; tant qu'on n'a pas touché la pile, la carte du dessus
esquisse le geste de temps en temps.

**Le défilement fait passer les cartes.** La page se retient sur la section, et
chaque pas de scroll fait passer une carte ; remonter les ramène. La pile répond
au scroll : elle se rassemble quand on arrive, et penche selon la vitesse, puis
revient droite. Une carte se pose toujours à sa place, où que le scroll s'arrête.
Un geste ou une flèche fait défiler la page jusqu'au métier visé. Si la section ne tient pas
dans l'écran, ou si le système demande moins de mouvement, rien n'est retenu :
seuls les gestes et les flèches font passer les cartes.

**Le texte change au même instant que la carte** : l'ancien monte et s'efface,
le nouveau monte de dessous.

Chaque carte porte son rang, un visuel (`pratique[].visuel`, une image ou une
vidéo ; vide, c'est le rang géant en contour qui le remplace), le titre et les
outils (`pratique[].outils`, séparés par `·`). Le geste se règle dans
[REGLAGES.md](REGLAGES.md).

**Les outils sont leurs logos, tout simplement**, comme dans les projets de
simeonamoussou.com : pas de bulle, pas de cadre, le logo seul, de la couleur du
texte, et un peu plus gros au survol. Un outil sans logo s'écrit en initiales,
au même corps (« SP » pour Substance Painter). Le logo vient de la liste des
outils : écris le nom de la même façon et il le retrouve. C'est le même rendu
dans les cartes de « ce que je fais » et dans les travaux.

### Les travaux

**Une pièce par écran.** Au-delà de 1000 px, la page se retient sur la section
et les pièces **passent à l'horizontale** : chacune arrive par la droite, se
tient devant, puis sort par la gauche. Un filet en bas, avec le rang, dit ce qu'il
reste à voir. « Voir plus », au bout, ne prend qu'une moitié d'écran : il arrive à
côté de la dernière pièce. En dessous de 1000 px, les pièces s'empilent ; si le
système demande moins de mouvement, tout est simplement là.

**Chaque pièce entre en scène** au fil du défilement : la ligne du dessus glisse de
la gauche, le titre monte, le filet se trace, les logos surgissent un à un, puis le
rôle ; le cadre du visuel se redresse d'une légère inclinaison pendant que la
capture recule à sa taille. La première entre quand la section monte dans l'écran,
les suivantes en glissant de la droite. Tout suit le défilement : en revenant, tout
repart. Réglages : `ENTREE` dans `js/travaux.js`, « Une pièce qui entre en scène »
dans la feuille de style.

Chaque pièce porte **le visuel à gauche**, dans un cadre, et à droite, de haut en
bas : une ligne en capitales qui dit ce que c'est, le titre en grand (qui monte
lettre à lettre), un filet, **les logos des outils employés**, puis le rôle et
l'année. L'entrée est lissée (`SUITE` dans `js/travaux.js`) : elle glisse derrière
le défilement au lieu de le suivre au pixel près. Les logos paraissent en cascade
quand la pièce arrive devant ; ce sont les mêmes logos nus que dans les cartes
de « ce que je fais ».

La longueur du parcours se règle toute seule : elle vaut ce qui dépasse de
l'écran. Ajoute des projets, la section s'allonge d'autant. Une dernière pièce,
« voir plus », ferme la série et renvoie ailleurs par un bouton de verre
(`travauxSuite` dans `content/contenu.js` ; `url` vide, elle disparaît).

Pour l'instant, la liste porte **deux projets fictifs**, marqués comme tels sur
leur ligne du haut : ils montrent la mise en page, l'un avec son cadre simple,
l'autre avec sa barre de navigateur. Remplace-les par les tiens avant la mise
en ligne — eux ne se marquent pas en rouge.

**Ajouter un projet**, c'est coller un bloc en haut de la liste `travaux` de
`content/contenu.js` — le modèle est écrit juste au-dessus. Le premier de la
liste passe en premier : mets le plus récent en haut. Un bloc **sans titre est
ignoré**, tu peux donc en préparer un sans qu'il parte en ligne. Tant que la
liste est vide, une seule pièce marquée tient la place.

### Le parcours

**Retiré pour l'instant** : `parcours: []` efface la section et son lien du menu, et
les rangs des suivantes se recomptent. Remets des étapes dans la liste pour la
retrouver : tout ce qui suit reste vrai.

Trois colonnes, sur le modèle de « My career & experience » de moncy.dev : le
poste en grand et la structure à gauche, l'année (ou **NOW**) contre le
milieu, ce qui s'y est fait à droite. Au milieu, **une ligne se trace quand on
défile**, effacée vers le haut, avec un point lumineux à sa pointe ; chaque
étape s'allume quand le point l'atteint. Sur téléphone, la ligne passe à
gauche et tout s'empile à sa droite.

Les étapes sont dans `parcours`, dans `content/contenu.js`, du plus récent au
plus ancien. Les trois d'aujourd'hui sont **fictives**, pour voir la mise en
page : remplace-les avant la mise en ligne.

### Les outils d'un projet

Nomme-les tels qu'ils sont écrits dans la liste des outils, plus bas dans le
même fichier :

```js
outils: ['Blender', 'Substance Painter', 'After Effects']
```

Le logo et la couleur viennent de là : un outil se déclare une seule fois. Un nom
qui n'y figure pas prend ses initiales dans un rond.

### Les visuels des projets

Dépose les images ou les vidéos dans `assets/travaux/`, puis cite le fichier :

```js
{ titre: 'Nom du projet', annee: '2026', role: 'Modélisation & rendu',
  description: 'Une phrase qui dit ce que c’est.',
  outils: ['Blender'],
  visuel: './assets/travaux/mon-rendu.webp', url: '' }
```

Les `.mp4` et `.webm` sont lus en boucle, sans son. Les cadres sont en 4/3 :
prépare des visuels dans ce format — ils sont recadrés au centre et vont
jusqu'aux bords du cadre. Avec une `url`, le cadre devient une fenêtre de
navigateur (trois pastilles, le domaine du projet) et un clic y mène.

## Ajouter une section

Le site est fait pour qu'on lui en ajoute. Le minimum :

```html
<section class="section" id="atelier">
  <h2 class="section-titre titre-cache">atelier</h2>
  …
</section>
```

et un lien dans l'en-tête :

```html
<a href="#atelier">atelier</a>
```

**C'est tout.** Le titre donne son nom au repère numéroté (`07 — ATELIER`) et le
lien s'allume au passage : les deux sont branchés sur la classe `.section-titre`
et sur l'ancre du lien, pas sur une liste à tenir à jour. Le nouveau lien
paraîtra aussi dans le menu du téléphone, sans rien de plus.

`titre-cache` cache le titre à l'écran, comme pour toutes les sections sauf
« à propos » : le repère le porte déjà. Le titre reste pour les lecteurs
d'écran. Sans `titre-cache`, il s'affiche en grand, avec la signature du site
(les lettres qui montent de sous la ligne).

Si la section doit **retenir la page** comme les travaux ou les outils, ajoute
`data-pleine-page` sur son conteneur : la pièce s'écartera le temps
qu'on la traverse. Reprends le patron de `.travaux-scene` pour le reste (une
scène plus haute que l'écran, un panneau collé dedans).

Si elle a du contenu à remplir, ajoute son bloc dans `content/contenu.js` et
une petite fonction dans `js/app.js`, sur le modèle de `apropos()` — une
vingtaine de lignes, et les emplacements vides se marquent tout seuls avec
`marque()`.

## Régler l'allure

| Quoi | Où |
|---|---|
| Couleurs, marges, échelle typographique | `:root` en haut de `css/styles.css` |
| Couleurs de la sphère | `--sphere-*` dans `css/styles.css` |
| Nombre de points, taille de la sphère | `NUEE`, `NUEE_LEGERE` et `RAYON` dans `js/piece.js` |
| Les lumières autour de la sphère | `HALO_F` dans `js/piece.js` |
| Où la pièce se tient, comment elle tourne | `ancrage()` et `NUEE_S` dans `js/piece.js` |

La pièce suit le scroll : elle se pose au chargement, tourne pendant la descente
et s'écarte vers la droite. En dessous de 1000 px de large il n'y a plus de marge
où la ranger : elle reste à l'accueil et s'efface dès qu'on descend.

## À propos, et son image

L'image est **en paysage et part de près du bord gauche de l'écran** — assez
près pour n'avoir pas de début franc, assez loin pour ne pas sembler collée au
cadre (`--marge-image` dans la feuille de style) — et **son bord droit s'estompe** au lieu de se couper net — il en
reste une trace, elle ne disparaît pas tout à fait. **La pièce vient se
poser en son centre**, quelle que soit la taille de l'écran.

Les mots tiennent la colonne de droite, à bonne distance de l'image, avec le
même rythme que l'accueil : la phrase, le texte, un filet, puis les repères
étalés sous lui.

**Rien n'est là au départ.** L'image monte et se révèle quand on arrive dessus,
et chaque bloc de texte fait de même, en cascade. Une seule fois : repasser
dessus ne rejoue rien. Il suffit de poser `data-monte` sur un élément et un
`--rang` pour son tour de passage.

La photo se déclare dans `apropos.image`, avec `apropos.alt` pour ce qu'elle
dit à qui ne la voit pas :

```js
image: './assets/apropos/jorys.jpg',
alt: 'Jorys Agboton, bras croisés, au pied d’un grand arbre',
```

Elle se tient à gauche du texte, en portrait (3:4), dans un cadre arrondi à la
hauteur de l'écran ; au téléphone, en haut, recadrée autour de toi. Elle n'a pas
d'apparition à elle : elle se montre avec la section. Au survol de la souris,
elle glisse à peine dans son cadre (`photoVivante` dans `js/app.js`,
`PHOTO_GLISSE` pour l'amplitude). Vide : la case se marque « à remplir ».

La sphère ne vient pas dans « à propos » : elle reste à l'accueil et s'efface
avec ses mots.

## Savoir où l'on est

Chaque section porte son repère : `01 — À PROPOS`, `02 — CE QUE JE FAIS`…
C'est lui qui la nomme à l'écran : les titres en grand des sections sont
cachés, sauf celui d'« à propos ».

**Il reste attaché à sa section.** Il monte avec elle, s'accroche en haut à
gauche, juste sous ta signature, le temps qu'on la traverse, puis repart avec
elle quand elle s'en va ; la suivante amène le sien. C'est `position: sticky`,
tenu par le navigateur : rien ne se calcule au défilement, rien ne peut
trembler. Les réglages sont dans [REGLAGES.md](REGLAGES.md).

**Rien à tenir à jour.** Les repères se construisent sur les sections de la
page, dans leur ordre, et le nom vient du titre de chacune — pas du lien de
navigation : si tu appelles une section « ce que je fais », c'est ça qui
s'affiche. Une section ajoutée entre dans le compte toute seule, et les numéros
qui suivent se décalent. L'accueil compte pour `00` et n'en porte pas.

## Le ruban du menu

- **Sur l'accueil**, les liens sont posés dans **une bulle de verre, au centre
  de la page**, à la hauteur du nom ; tout à droite, le bouton **fr / en** (voir
  « Deux langues »). Ils restent tant que l'accueil est
  tenu à l'écran, puis partent avec lui.
- **Une fois l'accueil quitté** (son bas passé à 40 px du haut), **trois
  traits** descendent dans le coin, d'après
  [simeonamoussou.com](https://www.simeonamoussou.com) : 0,7 s après un temps
  de 0,2 s, sur la courbe du site.
- **Au survol des trois traits** — et d'eux seuls —, la pilule de verre s'ouvre à leur gauche : les six
  sections, la section traversée **encadrée**, et la langue. Elle
  reste ouverte tant que le pointeur est dessus. Au clavier ou au doigt, un
  appui sur les traits l'ouvre et la referme ; un lien choisi, un appui
  ailleurs ou Échap la referment.
- **En revenant vers l'accueil**, les traits remontent et les liens retrouvent
  leur place.

Au format téléphone, le bouton du menu suit la même idée : trois traits nus
sur l'accueil, un rond plein ensuite.

## Les réseaux

D'après [moncy.dev](https://www.moncy.dev), à ses mesures : une **rangée
d'icônes nues**, couchée en bas à gauche de l'accueil, de la couleur du texte (blanches
en sombre, noires en clair). Elle est posée dans la vue de l'accueil : **elle
s'efface avec lui**.

**Au survol**, une bulle de verre givré vient prendre les icônes, et le
curseur devient un **petit point** qui touche l'icône visée. Il s'inverse sur
ce qu'il touche, comme celui de Moncy, donc on le voit toujours. L'icône sous
le pointeur **le suit un peu**, comme aimantée, puis revient au centre.

Tes comptes se remplissent dans `content/contenu.js`, `identite.reseaux` :

```js
{ nom: 'LinkedIn', url: 'https://www.linkedin.com/in/…',
  logo: './assets/reseaux/linkedin.svg' }
```

Un compte sans `url` n'apparaît ni dans la colonne ni en texte au contact. Comme chez Moncy, la colonne ne paraît qu'à la souris, sur un
écran d'au moins 900 px.

### La gerbe, à côté du formulaire

Au contact, **les logos jaillissent de derrière le formulaire** quand la section
arrive à l'écran, et rejaillissent si on y revient. Ils flottent ensuite à peine.
**Au survol**, la bulle suit le pointeur, gonfle, se remplit de la couleur du réseau
(`couleur`), et ses voisines s'effacent un peu. Un appui ouvre le compte dans un
nouvel onglet. Un compte sans `url` reste éteint ici et n'apparaît pas à l'accueil.

## Le menu du téléphone

En dessous de **760 px**, la barre de liens se retire et trois traits prennent
sa place, en haut à droite. On les touche : un panneau vient de la droite, la
page s'assombrit derrière, et on y retrouve **les six sections et
l'éclairage** — rien n'est perdu en chemin.

Les mots y arrivent dans le vocabulaire du site : ils montent de sous la ligne,
chacun à son tour. Les trois
traits, eux, se nouent en croix.

Le panneau **se ferme de partout** : la croix, la page assombrie, la touche
d'échappement, et le lien qu'on vient de choisir. Un menu dont on ne sait pas
sortir est une impasse. Le défilement de la page est retenu tant qu'il est
ouvert, et le clavier revient sur le bouton quand il se referme.

Le seuil est écrit à deux endroits qui doivent rester d'accord : la requête
`@media (max-width: 760px)` dans [css/styles.css](css/styles.css) et le
`matchMedia` de `menu()` dans [js/app.js](js/app.js) — ce dernier ne sert qu'à
refermer le panneau si l'on repasse en grand écran.

## La signature du site

Une seule idée de mouvement, reprise partout : **les lettres remontent de sous
la ligne**, l'une après l'autre. Le nom à
l'écran de chargement, les titres de section à leur entrée dans l'écran, les
noms d'outils au survol. Rien d'autre ne bouge tout seul — c'est ce qui tient
le site ensemble au lieu d'empiler des effets.

Le lien de l'en-tête correspondant à la section traversée s'allume : avec deux
sections qui retiennent la page, c'est le seul repère de position.

## La jauge de retour

En bas à droite, une **pastille de verre** — le même verre que la carte du
formulaire : fond pâle, cadre d'un pixel, flou d'arrière-plan, arête lumineuse.
Ce verre est une seule recette, la classe `verre`, que partagent aussi les
pastilles des outils, le bouton « GitHub » et le curseur : ses réglages sont
dans [REGLAGES.md](REGLAGES.md).

- **Son anneau se remplit à mesure qu'on descend** : vide en haut, plein
  en bas de la page.
- **Un appui ramène à l'accueil**, d'où qu'on soit, sur une remontée menée
  image par image — lente au départ, lente à l'arrivée.
- Elle **n'apparaît qu'une fois l'accueil quitté** : tout en haut, elle
  n'aurait rien à faire.

Le compteur des travaux et le pied de page s'arrêtent avant elle
(`--jauge-degage`). Ses réglages — taille, distance aux bords, épaisseur de
l'anneau — sont en tête de son bloc dans `css/styles.css`, chercher
`.jauge-retour`. Le code est `jaugeRetour()` dans [js/app.js](js/app.js). Sans
JavaScript, c'est un simple lien vers le haut.

## Les liens

Les liens se remplissent au survol, comme les boutons (voir « Les boutons »).

Les titres des métiers et des travaux gardent leur taille au survol : un peu
en retrait au repos, ils **s'allument** — pleine encre — quand la souris passe
sur leur colonne ou leur projet. Leur force au repos (`72%`) se règle dans
`css/styles.css`, chercher `Les titres qui s'allument`.

## Le curseur

À la souris, **un petit cercle de verre remplace la flèche**. Ce qu'il survole
passe derrière le verre, légèrement flouté. Il suit le pointeur en glissant à
peine derrière lui.

- **Sur un lien de l'en-tête ou un bouton**, il fond sur lui et l'entoure d'une
  plaque de verre à sa mesure, qui suit un peu le geste, comme aimantée.
- **Sur un bouton déjà en verre** — la jauge, le bouton « GitHub », une
  pastille d'outil —, il s'y pose pile.
- Sur tout ce qui se clique, le verre devient clair : on voit ce qu'on vise.
- **Dans un champ du formulaire**, il s'efface devant la barre d'écriture.

Au doigt, au stylet, ou si le système demande moins de mouvement, rien ne
change : la flèche habituelle reste. Sans JavaScript aussi. Le code est
[js/curseur.js](js/curseur.js), ses réglages dans [REGLAGES.md](REGLAGES.md).

## Les couleurs

**La page change de couleur en fondu**, au défilement : sombre à l'accueil, à « à
propos », aux travaux et au contact ; **beige** à « ce que je fais » et aux outils ;
**bordeaux** au labo. Une section demande sa couleur avec `data-fond="clair"` ou
`data-fond="rouge"`. Le fond et le texte fondent ensemble, donc rien n'a de bord net.

Tout se règle en tête de `css/styles.css` : `--cyclo-*` pour le fond sombre, `--beige`
pour le fond clair, `--rouge-plein` pour le bordeaux et `--rouge` pour sa version
éclaircie, qui se lit sur le sombre. La sphère a ses couleurs `--sphere-*`, et les
cartes de « ce que je fais » les leurs (`pratique[].couleur`). Le moment du fondu se
règle dans `fondDeLaPage`, dans `js/app.js`.

**Le shader lit les mêmes variables** : changer une couleur là change le fond et la
sphère d'un coup. Rien à toucher dans le JavaScript.

## Le labo

À la place du parcours, quatre petites expériences à essayer sur place : une sphère
de points, des lettres qui fuient le pointeur, une lentille de verre et une pile de
cartes à lancer. Les mots sont dans `content/contenu.js` (`labo`), le code dans
`js/labo.js`, et ses réglages en tête de ce fichier.

## Le logo et l'intro

Le logo : « </> », dont la barre est devenue un J penché. Deux chevrons larges et
plats, le J seul au milieu, le tout dans un dégradé de bordeaux, sans cadre ni
fond (d'après l'esprit du logo d'aquidev.com, sans le copier). `assets/brand/logo.svg`
est le logo seul ; `favicon.svg`, `favicon-16.png`, `favicon-32.png` et
`favicon.ico` (à la racine) sont l'icône de l'onglet, aux traits plus épais (les
PNG servent Safari et les navigateurs qui ne lisent pas le SVG) ;
`apple-touch-icon.png` est l'icône d'écran d'accueil d'un iPhone. Dans la page, il
est écrit dans `index.html` (l'intro et l'en-tête), avec ses dégradés en tête du
fichier.

L'intro : le symbole seul, au centre, se charge. Sa silhouette pâle se remplit du
dégradé, trait après trait, au rythme du chargement ; une fois plein, il s'efface,
puis la coupe : les chevrons s'écartent, la barre du J s'allonge en un trait
qui fend l'écran à sa pente, et l'écran noir s'ouvre en deux le long de ce trait. Réglages en tête de `ouverture` dans `js/app.js`, style sous
« L'intro » dans la feuille de style. Avec « moins de mouvement », ou en changeant
de langue, la page est là tout de suite.

## La sphère de l'accueil

La nuée de particules d'origine : 4 000 points flous (2 000 sur un petit
appareil) tirés au hasard sur une sphère, qui scintillent et respirent. Comme
les formes d'Antimatter (antimatterweb.vercel.app), elle se change d'elle-même
en leur symbole </> : deux grands chevrons pleins et une barre épaisse, relevés
sur une capture du site, semés d'un point bordeaux sur cinq. Chaque point
rejoint une place à sa hauteur, d'un mouvement lent au départ et à l'arrivée ;
le symbole pivote doucement, puis redevient sphère. Elle ne quitte pas
l'accueil : en descendant, elle s'efface et remonte un peu avec les mots, et
« à propos » apparaît juste après.

Réglages : dans `js/piece.js`, `CYCLE` (sphère, passage, symbole, en
millisecondes) et `SYMBOLE` (les trois formes, `largeur` : la taille du symbole
en unités de scène, la sphère faisant 2 de diamètre ; `relief`) ; la taille de
la sphère est le `1.0` de `echelleDe` ; dans `js/app.js`, `SPHERE_LEVEE` (de
combien elle remonte en s'effaçant).

## Le pied de page

Ton nom, sur toute la largeur (deux lignes sur un écran étroit). Il monte par le bas
de l'écran sur les derniers pixels du défilement, d'après la fin des pages d'Adobe
Labs, puis ses lettres fuient le pointeur comme celles du labo ; au doigt, un simple
appui suffit. Le code est dans `js/pied.js`, ses réglages en tête du fichier.

## Les boutons

Tout ce qui se clique a le même geste, celui du bouton fr / en : **au survol,
ça se remplit d'encre en pastille** — blanc, les mots passant au noir du fond —
et le curseur l'entoure de sa bulle de verre. C'est vrai du nom en haut à
gauche, des liens du menu, de la langue, des flèches des métiers, des icônes
des réseaux, de l'adresse et des réseaux du contact, du bouton d'envoi. Les
boutons de verre (les trois traits du menu, la jauge de retour, la pilule
« GitHub ») se remplissent par l'intérieur. Seules les images des travaux et
les logos des outils gardent leur propre survol. Les réglages sont dans
`css/styles.css`, chercher `Les boutons`.

## Deux langues

Le bouton **fr / en**, à droite de l'en-tête (et dans la pilule du menu, et
dans le menu du téléphone), passe tout le site en anglais ou le ramène en
français. Le choix est retenu d'une visite à l'autre. La page se recharge à la
même place, sans intro.

- **Ton contenu** : sa version anglaise est en bas de `content/contenu.js`,
  dans `SITE_EN` — mêmes clés que plus haut, seulement ce qui se traduit. Ce
  qui y manque garde son français. Quand tu changes un texte, change aussi sa
  traduction.
- **Les mots de la page** (liens, formulaire, pied de page…) : leur anglais
  est dans `js/langue.js`, dans `PAGE`.
- Les emplacements rouges « à remplir » restent en français : ce sont des notes
  pour toi, pas pour le visiteur.

## Le formulaire de contact

Il **n'envoie rien et ne dépend d'aucun serveur** : il ouvre la messagerie du
visiteur avec le message déjà écrit — objet, nom, e-mail, sujet et corps. Le
site reste donc hébergeable n'importe où, et aucune donnée ne transite par un
tiers.

La carte **reprend celle du site 3D Fring au détail près** : mêmes mesures
(30 px de rayon, 40/44/38 de marge intérieure, 600 px au plus), même
typographie (Geist, en-tête de 11 px traqué à 0,22 em, étiquettes de
12 px, champs de 16 px en graisse 300), mêmes espacements de grille.

**Le verre est une vraie pièce en volume**, pas un cadre dessiné. Derrière les
champs, le moteur rend une **dalle de verre fumé** calée au pixel sur le
rectangle vivant de la carte : un corps qui tamise la page pour que le texte
garde son contraste, et surtout une **tranche biseautée qui travaille comme une
lentille** — elle plie le cyclo, lampes comprises, et l'étale sur trois indices
de réfraction. C'est cette tranche qui fait le verre ; sans elle il ne reste
qu'un rectangle translucide. Une **ombre portée** la décolle de la page.

Par-dessus, le CSS ne garde que le reflet : une **arête lumineuse** d'un pixel
découpée au masque, vive au coin haut-gauche et au coin bas-droit, et un
**éclat radial** qui suit le curseur.

Sans WebGL, la carte retombe sur un **verre de feuille de style** — fond très
pâle, cadre d'un pixel, flou d'arrière-plan. Le moteur pose
`body.dalle-verre` quand il prend la main, et ce filet de sécurité s'efface.

Réglages : `DALLE_S` / `DALLE_F` dans [js/piece.js](js/piece.js) pour la
matière et la tranche, `dalleEtat.biseau` pour sa largeur, et `carteVivante()`
dans [js/app.js](js/app.js) pour le raccord entre la carte et la dalle.

**Elle suit le curseur**, du même geste que la pièce : un balancement
lent au repos sur deux axes désaccordés, puis une inclinaison en perspective
qui suit la main de loin — toujours en retard d'un souffle, jamais collée. Son
**éclat se déplace avec**, sinon la dalle tournerait sans que sa lumière bouge
et le verre ne tiendrait plus. Dès qu'un champ est en cours de saisie, tout se
remet à plat : on n'écrit pas sur une surface qui bouge.

Ses teintes sont dans `:root`, préfixées `--carte-` ; la dalle est en verre
fumé, pour que l'encre garde son contraste. La pièce s'écarte pendant la section,
comme pour les travaux — sur l'autre site il n'y a pas de lettre derrière la
carte.

Il prend l'adresse de `identite.email`. Tant qu'elle est vide, le bouton est
fermé et la carte le signale : mieux vaut un bouton inerte qu'une messagerie
qui s'ouvre sans destinataire.

Les champs obligatoires sont vérifiés par le navigateur lui-même. Pour en
ajouter un, copie un `<label class="champ">` dans `index.html` et ajoute sa
ligne dans `versMailto()` au `js/app.js`.

## Mettre en ligne

Glisse le dossier entier sur n'importe quel hébergement statique (Netlify,
GitHub Pages, Vercel, un dossier FTP). Rien à construire, rien à installer.

Vérifie d'abord qu'il ne reste aucun marqueur rouge sur la page.

## Ce qu'il y a dedans

```
index.html            la page
css/styles.css        toute la mise en forme
js/piece.js           la sphère de particules, ses lumières, la dalle du formulaire
js/outils.js          la vitrine des outils et son défilement
js/reseaux.js         la colonne des réseaux de l'accueil, ses icônes aimantées
js/travaux.js         le rail horizontal des projets et leur entrée en scène
js/pratique.js        « ce que je fais » : la pile de cartes et ses textes
js/labo.js            le labo, et la physique des lettres qui fuient
js/pied.js            le pied de page : le nom qui monte et ses lettres
js/langue.js          le français et l'anglais, et le bouton qui passe de l'un à l'autre
js/curseur.js         le curseur de verre
tools/apercu.py       l'aperçu en direct, qui recharge la page à chaque enregistrement
tools/courbes.html    l'atelier pour dessiner la courbe de mouvement du site
js/app.js             le remplissage de la page et la séquence d'ouverture
content/contenu.js    ton contenu
assets/fonts/         Geist et Geist Mono (OFL), Poppins Bold (OFL, ton nom
                      et les repères). Clash Display, elle, est chargée depuis
                      Fontshare (voir index.html) : sa licence interdit d'en
                      publier le fichier.
.nojekyll             dit à GitHub Pages de servir le dossier tel quel
assets/travaux/       tes images et vidéos
assets/outils/        les pictogrammes des langages et logiciels
assets/brand/         la favicon
```

## Compatibilité

La sphère demande WebGL 2 — disponible sur tous les navigateurs courants depuis
2021. Sans lui, la page reste entière : le fond redevient un dégradé et le texte
ne bouge pas.

Si le système demande des animations réduites, la séquence d'ouverture est
sautée, les barres du graphe sont posées d'emblée et la sphère se fige : elle ne
respire plus, ne tourne plus qu'au scroll et ne réagit plus à la souris.

## La sphère

L'objet de l'accueil est une **sphère de particules** — 4 000 points (2 000 sur
un téléphone ou une petite machine), semés au hasard sur une sphère, reprise
de l'accueil d'Antimatter. Elle a remplacé le boîtier photo, et en a gardé tous
les gestes : même place à l'accueil, même quart de tour au fil du scroll, même
façon de se poser sur l'image d'« à propos ». Tout est calculé par la carte
graphique, dans `js/piece.js` :

- **chaque point respire** autour de sa place, à sa propre phase, et scintille ;
- **la sphère tourne** lentement, et d'un quart de tour pendant le voyage ;
- **la souris écarte les points** qu'elle approche ; ils grossissent et
  prennent la teinte de survol ;
- **à l'arrivée**, la nuée se resserre depuis le large jusqu'à la sphère ;
- **la face arrière** est plus pâle et tire vers `--sphere-dos` : c'est elle
  qui donne la profondeur.

**Ses couleurs.** Rien ne l'entoure : le fond reste uni et seule la sphère porte la
couleur. Tout est dans `css/styles.css` :

| Variable | Ce qu'elle colore |
|---|---|
| `--sphere-point` | les points de la face avant |
| `--sphere-dos` | ceux de la face arrière |
| `--sphere-survol` | ceux que la souris écarte |

**Un cran de contrôle**, inerte par défaut : `?densite=4` suréchantillonne,
pour juger un rendu à la loupe.

> L'ancien boîtier (le Sony Alpha 7 III de Khem Jay) a été retiré du dossier :
> sa licence n'en permettait pas la diffusion. Il ne reste que dans l'histoire
> git du dépôt privé.
