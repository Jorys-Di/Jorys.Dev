/* =============================================================================
   CONTENU DU SITE
   Tout le texte vit ici. C'est le seul fichier à ouvrir pour remplir le site :
   aucune ligne à toucher ailleurs.

   Les valeurs laissées à "" (chaîne vide) s'affichent comme des emplacements
   vides et marqués, pour qu'aucun faux projet ne parte en ligne par accident.
   ============================================================================= */

window.SITE = {

  /* ---- Identité ---------------------------------------------------------- */
  identite: {
    nom: 'Jorys.Dev',
    // Le prénom seul, en grand à l'accueil. Vide : on reprend le premier mot
    // de `nom`.
    prenom: 'Jorys',
    // La petite ligne qui le précède.
    salutation: 'Bonjour\u00a0! Je suis',
    // La petite ligne au-dessus des métiers, à droite (comme `salutation`).
    // Vide : pas de ligne.
    titreAvant: 'Creative',
    // Les deux métiers, qui se relaient à l'accueil : l'un passe devant, puis
    // l'autre. Deux termes de longueur voisine se relaient le mieux.
    titre: ['front-end', 'developer'],
    email: 'jorysagboton@gmail.com',
    lieu: 'Cotonou, Bénin',
    // Tes comptes. Ceux qui ont une `url` paraissent en bas à gauche de
    // l'accueil, et en texte au contact. Tous jaillissent à côté du formulaire
    // (la gerbe, js/reseaux.js) ; `url` vide : éteint, il ne mène nulle part.
    // `logo`    un SVG d'une seule couleur dans ./assets/reseaux/
    // `couleur` la teinte de sa bulle au survol ; vide : le blanc de l'encre
    reseaux: [
      { nom: 'GitHub', url: 'https://github.com/Jorys-Di', couleur: '',
        logo: './assets/reseaux/github.svg' },
      { nom: 'LinkedIn', url: 'https://www.linkedin.com/in/jorys-agboton-05a78b3bb', couleur: '#0A66C2',
        logo: './assets/reseaux/linkedin.svg' },
      { nom: 'Instagram', url: 'https://www.instagram.com/jorys.dev/', couleur: '#E4405F',
        logo: './assets/reseaux/instagram.svg' },
      { nom: 'Facebook', url: '', couleur: '#0866FF',
        logo: './assets/reseaux/facebook.svg' }
    ]
  },

  /* ---- À propos ----------------------------------------------------------
     La section a sa page à elle, juste après l'accueil. On y arrive par le
     lien de l'en-tête ou simplement en descendant.                          */
  apropos: {
    // Une phrase forte, posée en grand. Deux lignes maximum. Vide : elle disparaît.
    // Retirée pour l'instant ; pour la retrouver :
    //   'Je crée des sites qu’on a envie de regarder.'
    phrase: '',

    // Un ou plusieurs paragraphes. Ajoute-en autant que tu veux.
    texte: [
      'Je suis Jorys Agboton, développeur front-end créatif. Je construis des sites vivants et soignés, où chaque détail compte. Étudiant en systèmes informatiques et logiciels, passionné d’IA et de tout ce qui touche à la création, je m’oriente vers le métier de software engineer.'
    ],

    // La photo de la section, à gauche du texte, en portrait (3:4). Vide : la
    // case se marque « à remplir ». `alt` : ce que dit la photo à qui ne la
    // voit pas.
    image: './assets/apropos/jorys.jpg',
    alt: 'Jorys Agboton, bras croisés, au pied d’un grand arbre',

    // Trois ou quatre repères. Retire ce qui ne te sert pas.
    reperes: [
      { cle: 'basé à', valeur: 'Cotonou, Bénin' },
      { cle: 'je parle', valeur: 'français (natif), anglais (moyen)' },
      { cle: 'depuis', valeur: '2026' }
    ],

    // Le bouton de téléchargement du CV, sous les repères. `fichier` vide : il
    // disparaît. Pour changer de CV, remplace le PDF en gardant son nom.
    cv: { fichier: './assets/cv/CV-AGBOTON-Lorys.pdf', bouton: 'Télécharger mon CV' }
  },

  /* ---- Le bandeau ------------------------------------------------------
     Les mots du grand bandeau qui défile entre « à propos » et « ce que je
     fais ». Liste vide : il disparaît.
     Retiré pour l'instant, le temps de réfléchir à sa place. Pour le
     retrouver : ['interfaces', 'interactions', 'applications web']   */
  bandeau: [],

  /* ---- Ce que je fais ----------------------------------------------------
     Un métier = une ligne dans la liste qui roule, à gauche, et une carte
     dans la pile, à droite. Trois ou quatre tiennent bien.
     titre   le nom du métier, dans la liste et sur la carte
     texte   ce que tu fais là-dedans : il paraît sous la liste
     outils  séparés par un point médian, en pastilles de verre sur la carte.
             Écrits comme dans la liste des outils, plus bas, ils y prennent
             leur logo et leur couleur ; sinon, leurs initiales.
     visuel  l'image de la carte : un fichier de ./assets/ (png, jpg, webp,
             mp4, webm), en 4/3 environ ; vide, le rang géant en contour.
     couleur la couleur du métier : elle teinte sa carte et, quand sa carte
             est dessus, le dernier mot du titre et le repère du texte. Vive,
             sur fond sombre. Vide : une couleur de la palette.              */
  pratique: [
    {
      titre: 'sites vitrines',
      texte: 'Un site clair et soigné pour présenter une activité : ce qu’elle propose, à qui, et comment la contacter. Il s’adapte à chaque écran.',
      outils: 'HTML · CSS · JavaScript',
      visuel: '',
      couleur: '#7b2233'
    },
    {
      titre: 'portfolios',
      texte: 'Un site à votre image pour montrer votre travail et donner envie de vous contacter, avec du mouvement et du caractère. Comme celui-ci.',
      outils: 'Figma · HTML · CSS',
      visuel: '',
      couleur: '#232124'
    },
    {
      titre: 'interactions',
      texte: 'Ce qui donne vie à une page : des animations au défilement, des transitions, des effets qui répondent au geste.',
      outils: 'JavaScript · CSS',
      visuel: '',
      couleur: '#b8622f'
    }
  ],

  /* ---- Travaux -----------------------------------------------------------
     Un projet = un bloc, et un écran. Pour en ajouter un : copie le modèle
     ci-dessous, colle-le en haut de la liste (le premier passe en premier,
     mets donc le plus récent en haut) et remplis-le. La section s'allonge
     d'elle-même, il n'y a rien d'autre à toucher.

       { titre: 'Nom du projet', annee: '2026', role: 'Conception & code',
         description: 'Une phrase qui dit ce que c’est.',
         outils: ['JavaScript', 'CSS'],
         visuel: '', url: '' },

     titre        obligatoire — un bloc sans titre est ignoré
     annee        l'année, en texte
     role         ce que tu as fait dessus
     description  la ligne en capitales au-dessus du titre
     outils       les noms tels qu'ils sont écrits dans la liste des outils,
                  plus bas : leur logo vient de là. Un nom qui n'y est pas
                  prend ses initiales.
     visuel       un fichier de ./assets/travaux/ (png, jpg, webp, mp4, webm),
                  en 4/3 ; vide, le cadre reste marqué
     url          où mène un clic sur le visuel. Remplie, le cadre devient une
                  fenêtre de navigateur qui affiche son domaine.

     Seuls `titre` et `visuel` se marquent quand ils manquent ; le reste
     disparaît simplement. Liste vide : une seule pièce marquée tient la place. */
  travaux: [
    { titre: 'Bénin Découverte', annee: '2025', role: 'Conception & code',
      description: 'Un site de tourisme pour découvrir le Bénin',
      outils: ['HTML', 'CSS', 'JavaScript'],
      visuel: './assets/travaux/benin-decouverte.jpg',
      url: 'https://jorys-di.github.io/Site_Touristique/' }
  ],

  // La dernière pièce du défilement, après les projets : une invitation à voir
  // la suite ailleurs. `url` vide, elle ne paraît pas.
  travauxSuite: {
    titre: 'voir plus',
    bouton: 'GitHub',
    url: 'https://github.com/Jorys-Di'
  },

  /* ---- Parcours ----------------------------------------------------------
     Du plus récent au plus ancien. Une ligne se trace au milieu quand on
     défile, et chaque étape s'allume quand elle l'atteint.
       annee      l'année, ou 'now' pour ce que tu fais aujourd'hui (s'écrit
                  en capitales)
       poste      ce que tu y faisais, en grand à gauche
       structure  où, en dessous ; vide, elle disparaît
       texte      ce qui s'y est fait, à droite ; vide, il disparaît        */
  // Retiré pour l'instant : liste vide, la section et son lien du menu
  // disparaissent, et les rangs des suivantes se recomptent. Pour la retrouver :
  //   { annee: 'now', poste: 'Licence en systèmes informatiques et logiciels',
  //     structure: 'HECM Jéricho', texte: 'Troisième année.' }
  parcours: [],

  /* ---- Le labo -----------------------------------------------------------
     Quatre petites expériences à essayer sur place (js/labo.js).
     scene     laquelle : nuee, lettres, verre ou cartes
     nom       son nom, sous la case
     consigne  ce qu'il faut y faire
     Liste vide : la section et son lien du menu disparaissent.               */
  labo: {
    titre: 'le labo',
    texte: 'Quatre petites expériences, à essayer ici même.',
    experiences: [
      { scene: 'nuee', nom: 'nuée', consigne: 'approchez' },
      { scene: 'lettres', nom: 'lettres', consigne: 'chassez-les' },
      { scene: 'verre', nom: 'verre', consigne: 'promenez la lentille' },
      { scene: 'cartes', nom: 'cartes', consigne: 'attrapez et lancez' }
    ]
  },

  /* ---- Outils ------------------------------------------------------------
     La vitrine : un grand titre pâle au milieu de l'écran, et les cartes des
     outils qui montent devant lui (d'après prathamfolio.com). C'est aussi le
     répertoire des logos : un métier ou un projet qui nomme un outil d'ici
     prend son logo et sa couleur.

       nom      le nom, en grand sur la carte
       famille  la petite ligne en capitales (langage, logiciel…)
       texte    une ligne sous le nom : ce que tu en fais. Vide, elle disparaît
       couleur  la couleur de sa carte et de son logo
       symbole  le vrai logo, en couleurs, sur sa carte de la boîte à outils : un
                SVG dans ./assets/outils/couleur/
       logo     un SVG d'une seule couleur dans ./assets/outils/ (il sert de
                masque : c'est `couleur` qui le teinte), pour les cartes des
                métiers et des projets ; `null` : le sigle
       sigle    deux lettres à la place du logo, s'il n'y en a pas
       vitrine  `false` : l'outil sert de logo ailleurs, sans carte ici

     Les couleurs livrées sont celles des marques. Le site les éclaircit ou les
     assombrit juste ce qu'il faut pour qu'elles restent lisibles sur les deux
     fonds — tu peux en mettre d'autres, elles seront traitées pareil.         */
  outils: {
    // le grand titre du milieu ; « / » passe à la ligne
    titre: 'boîte / à outils',

    liste: [
      { nom: 'React', famille: 'bibliothèque', couleur: '#61DAFB',
        logo: './assets/outils/react.svg', symbole: './assets/outils/couleur/react.svg',
        texte: 'des interfaces en composants' },
      { nom: 'Python', famille: 'langage', couleur: '#3776AB',
        logo: './assets/outils/python.svg', symbole: './assets/outils/couleur/python.svg',
        texte: 'scripts et petits outils' },
      { nom: 'HTML', famille: 'langage', couleur: '#E34F26',
        logo: './assets/outils/html5.svg', symbole: './assets/outils/couleur/html5.svg',
        texte: 'la charpente de chaque page' },
      { nom: 'CSS', famille: 'langage', couleur: '#1572B6',
        logo: './assets/outils/css3.svg', symbole: './assets/outils/couleur/css3.svg',
        texte: 'mise en page, typographie, mouvement' },
      { nom: 'JavaScript', famille: 'langage', couleur: '#F7DF1E',
        logo: './assets/outils/javascript.svg', symbole: './assets/outils/couleur/javascript.svg',
        texte: 'l’interaction, et le WebGL de ce site' },
      { nom: 'Figma', famille: 'logiciel', couleur: '#F24E1E',
        logo: './assets/outils/figma.svg', symbole: './assets/outils/couleur/figma.svg',
        texte: 'maquettes et prototypes' },
      { nom: 'VS Code', famille: 'éditeur', couleur: '#007ACC',
        logo: null, sigle: 'VS', symbole: './assets/outils/couleur/vscode.svg',
        texte: 'là où tout le code s’écrit' },
      { nom: 'Obsidian', famille: 'logiciel', couleur: '#7C3AED',
        logo: './assets/outils/obsidian.svg', symbole: './assets/outils/couleur/obsidian.svg',
        texte: 'notes, idées et documentation' },
      { nom: 'Claude', famille: 'assistant IA', couleur: '#D97757',
        logo: './assets/outils/claude.svg', symbole: './assets/outils/couleur/claude.svg',
        texte: 'chercher, coder et relire avec l’IA' },

      // Sans carte : leurs logos servent aux métiers et aux projets.
      { nom: 'GLSL', couleur: '#5586A4', logo: './assets/outils/opengl.svg',
        vitrine: false },
      { nom: 'Django', couleur: '#44B78B', logo: './assets/outils/django.svg',
        vitrine: false },
      { nom: 'HTMX', couleur: '#3366CC', logo: './assets/outils/htmx.svg',
        vitrine: false },
      { nom: 'SQLite', couleur: '#0F80CC', logo: './assets/outils/sqlite.svg',
        vitrine: false }
    ]
  },

  /* ---- Contact ----------------------------------------------------------- */
  contact: {
    titre: 'un site à créer ?',
    texte: 'Dites-moi ce que vous avez en tête. Je réponds vite.'
  }
};

/* =============================================================================
   LA VERSION ANGLAISE
   Ce que voit le visiteur qui a choisi « en » dans l'en-tête. Mêmes clés que
   ci-dessus, mais seulement ce qui se traduit : tout ce qui manque ici garde
   son français (les noms d'outils, les adresses, les images…). Dans une liste,
   chaque élément répond à celui qui est à la même place plus haut — garde le
   même ordre. Une traduction laissée à "" garde le français.

   ⚠ Les textes d'exemple sont traduits aussi : quand tu remplaces un texte
     plus haut, remplace sa traduction ici.
   ============================================================================= */
window.SITE_EN = {
  identite: {
    salutation: 'Hello! I\u2019m',
    lieu: 'Cotonou, Benin',
    titre: ['front-end', 'developer']
  },

  apropos: {
    phrase: '',
    texte: [
      'I’m Jorys Agboton, a creative front-end developer. I build lively, polished websites where every detail counts. A computer systems and software student, passionate about AI and all things creative, I’m working towards becoming a software engineer.'
    ],
    reperes: [
      { cle: 'based in', valeur: 'Cotonou, Benin' },
      { cle: 'I speak', valeur: 'French (native), English (intermediate)' },
      { cle: 'since' }
    ],
    cv: { bouton: 'Download my CV (in French)' }
  },

  pratique: [
    { titre: 'showcase websites',
      texte: 'A clear, polished website to present a business: what it offers, to whom, and how to reach it. It adapts to every screen.' },
    { titre: 'portfolios',
      texte: 'A website that looks like you, to show your work and make people want to get in touch, with motion and character. Like this one.' },
    { titre: 'interactions',
      texte: 'What brings a page to life: scroll animations, transitions, effects that respond to your gestures.' }
  ],

  labo: {
    titre: 'the lab',
    texte: 'Four small experiments to try right here.',
    experiences: [
      { nom: 'cloud', consigne: 'come closer' },
      { nom: 'letters', consigne: 'chase them' },
      { nom: 'glass', consigne: 'move the lens' },
      { nom: 'cards', consigne: 'grab and throw' }
    ]
  },

  travaux: [
    { role: 'Design & code',
      description: 'A tourism website to discover Benin' }
  ],

  parcours: [
    { poste: 'Bachelor’s degree in computer systems and software',
      texte: 'Third year.' }
  ],

  outils: {
    titre: 'tool / box',
    liste: [
      { famille: 'library', texte: 'interfaces built from components' },
      { famille: 'language', texte: 'scripts and small tools' },
      { famille: 'language', texte: 'the frame of every page' },
      { famille: 'language', texte: 'layout, typography, motion' },
      { famille: 'language', texte: 'interaction, and this site’s WebGL' },
      { famille: 'software', texte: 'mockups and prototypes' },
      { famille: 'editor', texte: 'where all the code gets written' },
      { famille: 'software', texte: 'notes, ideas and documentation' },
      { famille: 'AI assistant', texte: 'researching, coding and reviewing with AI' }
    ]
  },

  contact: {
    titre: 'a website to build?',
    texte: 'Tell me what you have in mind. I answer fast.'
  }
};
