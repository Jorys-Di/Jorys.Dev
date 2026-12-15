/* =============================================================================
   LE SITE
   Remplit la page avec content/contenu.js, joue la séquence d'ouverture, puis
   laisse la main. Rien ne bouge ici sans un geste du visiteur : le reste est
   dans piece.js.
   ============================================================================= */

(function () {
  'use strict';

  // Le contenu dans la langue choisie, et le moyen d'écrire un mot dans les
  // deux : t('français', 'english'). Voir js/langue.js.
  const Langue = window.Langue || { code: 'fr', t: (fr) => fr, contenu: (s) => s,
                                    traduirePage() {}, changer() {}, vientDeChanger: () => false };
  const t = Langue.t;
  const S = Langue.contenu(window.SITE, window.SITE_EN);
  const $ = (id) => document.getElementById(id);
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // vrai si la page vient d'être rechargée pour changer de langue : pas
  // d'intro, on revient à sa place
  const changeLangue = Langue.vientDeChanger();

  /* ---- Emplacements vides -------------------------------------------------
     Une valeur absente ne disparaît pas en silence : elle s'affiche en bleu,
     pour qu'un oubli se voie avant la mise en ligne.                          */
  const vide = (v) => !v || !String(v).trim();
  function marque(quoi) {
    const s = document.createElement('span');
    s.className = 'a-remplir';
    s.textContent = 'à remplir — ' + quoi;
    return s;
  }
  // marque un bloc pour qu'il monte et se révèle à son tour
  function monte(element, rang) {
    if (!element) return;
    element.setAttribute('data-monte', '');
    element.style.setProperty('--rang', rang);
  }

  function pose(cible, valeur, quoi) {
    if (!cible) return false;
    if (vide(valeur)) { cible.textContent = ''; cible.appendChild(marque(quoi)); return false; }
    cible.textContent = valeur;
    return true;
  }

  /* ---- Accueil ----------------------------------------------------------- */
  function accueil() {
    const titre = $('accueil-titre');
    metiers(titre);
    pose($('accueil-salut'), S.identite.salutation, 'ta salutation');
    const prenom = S.identite.prenom || (S.identite.nom || '').split(' ')[0];
    pose($('accueil-prenom'), prenom, 'ton prénom');
    $('entete-nom').textContent = S.identite.nom;
    $('pied-nom').textContent = S.identite.nom + ' · ' + new Date().getFullYear();
    document.title = S.identite.nom + ' — ' + (S.identite.titre || []).join(' ');
  }

  /* ---- Les métiers qui se relaient ------------------------------------------
     Le relais de l'accueil de Moncy (moncy.dev). Deux couches l'une sur
     l'autre : devant, le métier net ; derrière, plus grand, effacé et remonté,
     le métier qui vient. Chaque mot est coupé en lettres, que le cadre du mot
     masque. À la bascule, les lettres du mot en place montent et sortent par
     le haut, une à une ; celles du suivant montent du bas en apparaissant.
     Les deux couches basculent ensemble.

     La courbe, la durée et le décalage entre lettres sont en CSS : ici, on ne
     change que l'état de chaque mot — « attend » (sous son cadre, invisible),
     « la », « parti » (sorti par le haut).

     Le texte reste lisible pour un lecteur d'écran grâce à l'étiquette du
     titre : les couches, elles, sont décoratives.                           */
  const METIERS_PREMIER = 4000;   // ms avant la première bascule
  const METIERS_CADENCE = 6000;   // ms entre deux bascules ensuite
  function metiers(hote) {
    const mots = (S.identite.titre || []).filter((m) => !vide(m));
    if (!hote) return;
    if (!mots.length) { pose(hote, '', 'tes deux métiers'); return; }

    const avant = (S.identite.titreAvant || '').trim();
    hote.setAttribute('aria-label', (avant ? avant + ' ' : '') + mots.join(', '));
    if (avant) {
      const ligne = document.createElement('span');
      ligne.className = 'accueil-salut metiers-avant';
      ligne.textContent = avant;
      ligne.setAttribute('aria-hidden', 'true');
      hote.appendChild(ligne);
    }
    const couche = (cote) => {
      const c = document.createElement('span');
      c.className = 'metiers-couche ' + cote;
      c.setAttribute('aria-hidden', 'true');
      hote.appendChild(c);
      return mots.map((mot) => {
        const cadre = document.createElement('span');
        cadre.className = 'metier';
        Array.from(mot).forEach((car, i) => {
          const lettre = document.createElement('span');
          lettre.className = 'metier-lettre';
          lettre.textContent = car === ' ' ? ' ' : car;
          lettre.style.setProperty('--i', i);
          cadre.appendChild(lettre);
        });
        c.appendChild(cadre);
        return cadre;
      });
    };
    const derriere = couche('derriere');
    const devant = couche('devant');

    const montrer = (cadres, rang) => cadres.forEach((cadre, i) => {
      if (i !== rang) {
        cadre.dataset.etat = cadre.dataset.etat === 'la' ? 'parti' : 'attend';
        return;
      }
      if (!cadre.dataset.etat) { cadre.dataset.etat = 'la'; return; }
      cadre.dataset.etat = 'attend';   // repasse sous le cadre, sans transition
      void cadre.offsetWidth;          // fait prendre la place avant de monter
      cadre.dataset.etat = 'la';
    });
    let rang = 0;
    const poser = () => {
      montrer(devant, rang);
      montrer(derriere, (rang + 1) % mots.length);
    };
    poser();
    if (mots.length < 2 || calme) return;
    const basculer = () => { rang = (rang + 1) % mots.length; poser(); };
    setTimeout(() => { basculer(); setInterval(basculer, METIERS_CADENCE); }, METIERS_PREMIER);
  }

  /* ---- À propos -----------------------------------------------------------
     L'image vit dans le plan de fond (sous la pièce) : ici on ne
     réserve que sa place, et on remplit les mots.                           */
  function apropos() {
    const bloc = S.apropos || {};

    // Aucun `monte()` ici : la section a sa propre apparition, pilotée par le
    // défilement (--revele). Les deux mécanismes faisaient double emploi, et
    // `[data-monte].en-place` l'emportait par spécificité — les blocs
    // restaient affichés d'un bloc pendant que le reste se découvrait.
    const phrase = $('apropos-phrase');
    if (vide(bloc.phrase)) phrase.remove();
    else pose(phrase, bloc.phrase, 'une phrase forte, en deux lignes');

    const texte = $('apropos-texte');
    const paragraphes = (bloc.texte || []).filter((t) => !vide(t));
    if (!paragraphes.length) {
      const p = document.createElement('p');
      p.appendChild(marque('qui tu es, d’où tu viens, ce que tu cherches'));
      texte.appendChild(p);
    } else {
      paragraphes.forEach((t) => texte.appendChild(paragrapheEnMots(t)));
      texte.classList.add('en-mots');
      serrerLesMots(texte);
    }

    const reperes = $('apropos-reperes');
    (bloc.reperes || []).forEach((r) => {
      if (vide(r.cle)) return;
      const groupe = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = r.cle;
      const dd = document.createElement('dd');
      pose(dd, r.valeur, 'à compléter');
      groupe.append(dt, dd);
      reperes.appendChild(groupe);
    });

    // le CV : une pilule de verre, qui télécharge le PDF
    const cv = bloc.cv || {};
    if (!vide(cv.fichier)) {
      const lien = document.createElement('a');
      lien.className = 'bouton-pilule verre apropos-cv';
      lien.href = cv.fichier;
      lien.download = '';
      const mot = document.createElement('span');
      mot.textContent = cv.bouton || 'CV';
      const fleche = document.createElement('span');
      fleche.className = 'fleche-coin';
      fleche.setAttribute('aria-hidden', 'true');
      fleche.textContent = '↓';
      lien.append(mot, fleche);
      reperes.after(lien);
    }

    // la photo ; l'ancienne forme, une image par éclairage, reste comprise
    const image = bloc.image || '';
    const source = typeof image === 'string' ? image : (image.sombre || image.clair);
    const photo = $('apropos-photo');
    if (vide(source)) {
      photo.remove();
      $('apropos-note').appendChild(marque('une photo, dans assets/'));
    } else {
      photo.src = source;
      photo.alt = bloc.alt || '';
    }
  }

  /* ---- Le paragraphe qui se resserre ---------------------------------------
     D'après prathamfolio.com, le paragraphe sous son accueil. Chaque mot est
     une boîte à part. Au départ, la dernière ligne est étirée sur toute la
     largeur et les mots sont éteints ; à mesure qu'« à propos » se découvre
     (--revele), ils s'allument, presque ensemble, et la dernière ligne se
     resserre jusqu'à sa place ordinaire.

     Ici on ne fait que mesurer, pour chaque mot, l'écart entre sa place
     étirée et sa place ordinaire (--dx). Le CSS fait le reste, avec --revele. */
  function paragrapheEnMots(t) {
    const p = document.createElement('p');
    const mots = String(t).trim().split(/\s+/);
    p.style.setProperty('--n', mots.length);
    mots.forEach((m, i) => {
      if (i) p.appendChild(document.createTextNode(' '));
      const mot = document.createElement('span');
      mot.className = 'mot';
      mot.textContent = m;
      mot.style.setProperty('--i', i);
      p.appendChild(mot);
    });
    return p;
  }
  function serrerLesMots(hote) {
    const mesurer = () => hote.querySelectorAll('p').forEach((p) => {
      const mots = Array.from(p.querySelectorAll('.mot'));
      p.style.textAlignLast = 'justify';
      const etire = mots.map((m) => m.offsetLeft);
      p.style.textAlignLast = '';
      mots.forEach((m, i) => m.style.setProperty('--dx', etire[i] - m.offsetLeft));
    });
    mesurer();
    addEventListener('resize', mesurer);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mesurer);
  }

  /* ---- La photo d'« à propos » qui vit -------------------------------------
     Au survol de la section, la photo glisse à peine dans son cadre, à
     l'opposé du pointeur, et revient au centre quand il s'en va : le cadre
     semble une fenêtre. Rien au doigt, rien pour qui demande moins de
     mouvement. Elle est un peu plus grande que son cadre (scale dans la
     feuille de style) : le glissement ne découvre jamais son bord.
     --- RÉGLAGES --- PHOTO_GLISSE : l'amplitude, en pixels ;
     PHOTO_SUITE : à quelle vitesse elle suit (part par image).            */
  const PHOTO_GLISSE = 14;
  const PHOTO_SUITE = 0.08;
  function photoVivante() {
    const section = $('apropos'), photo = $('apropos-photo');
    if (!section || !photo || calme || !matchMedia('(hover: hover)').matches) return;
    const vise = { x: 0, y: 0 }, pos = { x: 0, y: 0 };
    let boucle = 0;
    function image() {
      pos.x += (vise.x - pos.x) * PHOTO_SUITE;
      pos.y += (vise.y - pos.y) * PHOTO_SUITE;
      photo.style.setProperty('--px', pos.x.toFixed(2) + 'px');
      photo.style.setProperty('--py', pos.y.toFixed(2) + 'px');
      const arrivee = Math.abs(vise.x - pos.x) < 0.05 && Math.abs(vise.y - pos.y) < 0.05;
      boucle = arrivee ? 0 : requestAnimationFrame(image);
    }
    const relancer = () => { if (!boucle) boucle = requestAnimationFrame(image); };
    section.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      vise.x = -((e.clientX / innerWidth) * 2 - 1) * PHOTO_GLISSE;
      vise.y = -((e.clientY / innerHeight) * 2 - 1) * PHOTO_GLISSE;
      relancer();
    }, { passive: true });
    section.addEventListener('pointerleave', () => { vise.x = 0; vise.y = 0; relancer(); });
  }

  /* ---- Les logos des outils -------------------------------------------------
     Un outil se déclare une seule fois, dans la liste des outils de
     content/contenu.js ; ailleurs — un métier, un projet —, on n'a qu'à le
     nommer. Son logo et sa couleur viennent de là.                         */
  let catalogue = null;
  function outilNomme(nom) {
    if (!catalogue) {
      catalogue = new Map(((S.outils && S.outils.liste) || [])
        .map((o) => [String(o.nom).toLowerCase(), o]));
    }
    return catalogue.get(String(nom).toLowerCase()) || null;
  }
  // le logo, en masque teinté ; sans pictogramme, son `sigle` ou les initiales
  function logoOutil(nom, classe) {
    const o = outilNomme(nom);
    const logo = document.createElement('span');
    logo.className = classe;
    logo.setAttribute('aria-hidden', 'true');
    if (o && o.logo) {
      // chemin résolu ici : dans une variable CSS, une adresse relative
      // partirait de la feuille de style, pas de la page
      logo.style.setProperty('--logo', 'url("' + new URL(o.logo, document.baseURI).href + '")');
    } else {
      logo.classList.add(classe + '-texte');
      logo.textContent = (o && o.sigle) ||
        String(nom).split(/\s+/).map((m) => m[0]).join('').slice(0, 2).toUpperCase();
    }
    return logo;
  }
  // les couleurs de marque, réajustées au fond du moment
  function recolorerOutils() {
    if (!window.Outils || !window.Outils.teinte) return;
    document.querySelectorAll('[data-couleur]').forEach((el) => {
      el.style.setProperty('--couleur', window.Outils.teinte(el.dataset.couleur));
    });
  }
  // une liste d'outils s'écrit en tableau ; l'ancienne forme en texte
  // (« Blender · Substance Painter ») reste comprise
  const listeOutils = (v) => (Array.isArray(v) ? v : String(v || '').split(/\s*[·,]\s*/))
    .filter((n) => !vide(n));
  // Les outils d'un projet ou d'un métier, à la manière des projets de
  // simeonamoussou.com : le logo seul, de la couleur du texte, sans bulle ni
  // cadre ; un outil sans logo s'écrit en initiales, au même corps. Au
  // survol, il prend la couleur de sa marque (`data-couleur`, ajustée au fond
  // par `recolorerOutils`) et son nom paraît dessous, dans une étiquette de
  // verre. Le nom reste lisible pour qui lit la page sans la voir.
  function logosOutils(noms) {
    const liste = document.createElement('ul');
    liste.className = 'outils-logos';
    noms.forEach((nom, rang) => {
      const li = document.createElement('li');
      li.className = 'outil-logo';
      li.style.setProperty('--rang', rang);
      const o = outilNomme(nom);
      if (o && o.couleur) li.dataset.couleur = o.couleur;
      const lu = document.createElement('span');
      lu.className = 'outil-nom verre';
      const point = document.createElement('i');
      point.className = 'outil-nom-point';
      point.setAttribute('aria-hidden', 'true');
      lu.append(point, document.createTextNode(nom));
      li.append(logoOutil(nom, 'outil-glyphe'), lu);
      liste.appendChild(li);
    });
    return liste;
  }

  /* ---- Le bandeau ---------------------------------------------------------
     Deux lignes de texte géant, l'une pleine, l'autre en contour, qui
     glissent en sens contraires. Leur place se calcule à chaque image depuis
     la position du bandeau à l'écran : elles avancent quand on descend,
     reculent quand on remonte, et s'arrêtent avec la page. Rien n'est joué
     sur un minuteur.

     --- RÉGLAGES ---
     REPETITIONS  combien de fois la suite de mots est écrite par ligne : de
                  quoi couvrir l'écran pendant tout le glissement
     COURSE       de combien une ligne glisse pendant la traversée de l'écran,
                  en part d'une suite de mots                                 */
  function bandeau() {
    const hote = $('bandeau');
    const mots = (S.bandeau || []).filter((m) => !vide(m));
    if (!hote) return;
    if (!mots.length) { hote.remove(); return; }

    const REPETITIONS = 4;
    const COURSE = 0.5;
    const lignes = ['bandeau-plein', 'bandeau-contour'].map((sorte) => {
      const ligne = document.createElement('div');
      ligne.className = 'bandeau-ligne ' + sorte;
      const piste = document.createElement('div');
      piste.className = 'bandeau-piste';
      for (let n = 0; n < REPETITIONS; n++) {
        mots.forEach((mot) => {
          const m = document.createElement('span');
          m.className = 'bandeau-mot';
          m.textContent = mot;
          const point = document.createElement('span');
          point.className = 'bandeau-point';
          piste.append(m, point);
        });
      }
      ligne.appendChild(piste);
      hote.appendChild(ligne);
      return piste;
    });
    if (calme) return;      // posé, immobile

    // la longueur d'une suite de mots : c'est elle qui règle la course
    let suite = 0;
    const mesurer = () => { suite = lignes[0].scrollWidth / REPETITIONS; suivre(); };
    function suivre() {
      const r = hote.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      // 0 quand le bandeau entre par le bas, 1 quand il sort par le haut
      const p = (innerHeight - r.top) / (innerHeight + r.height);
      const x = p * COURSE * suite;
      lignes[0].style.transform = 'translate3d(' + (-suite * 0.3 - x).toFixed(1) + 'px,0,0)';
      lignes[1].style.transform = 'translate3d(' + (-suite * 1.1 + x).toFixed(1) + 'px,0,0)';
    }
    let attendu = false;
    addEventListener('scroll', () => {
      if (attendu) return;
      attendu = true;
      requestAnimationFrame(() => { attendu = false; suivre(); });
    }, { passive: true });
    addEventListener('resize', mesurer);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mesurer);
    mesurer();
  }

  /* ---- Ce que je fais ------------------------------------------------------
     Un métier par colonne : son rang, son titre et ce qu'on y fait en haut,
     ses outils en bas. Leur arrivée au défilement vit dans js/pratique.js.  */
  function pratique() {
    const textes = $('pratique-textes'), cartes = $('pratique-cartes');
    if (!textes || !cartes) return;
    const metiers = S.pratique || [];
    const titre = document.querySelector('#pratique .section-titre');
    titrePratique($('pratique-entete'), titre ? titre.textContent : '');

    metiers.forEach((item, i) => {
      const rang = String(i + 1).padStart(2, '0');

      // à gauche : le texte du métier, qui paraît avec sa carte
      const texte = document.createElement('div');
      texte.className = 'pratique-texte';
      const repere = document.createElement('span');
      repere.className = 'pratique-texte-rang';
      repere.textContent = rang + ' — ' + (item.titre || '');
      const corps = document.createElement('p');
      corps.className = 'pratique-texte-corps';
      pose(corps, item.texte, 'ce que tu fais là-dedans, pour qui, avec quoi');
      texte.append(repere, corps);
      textes.appendChild(texte);

      // à droite : la carte
      cartes.appendChild(cartePratique(item, rang, metiers.length));
    });
    if (window.Pratique) window.Pratique.construire({ calme: calme });
  }

  // Le titre à la manière du « What I do » de Moncy : sur deux lignes, la fin
  // de la première penchée, le dernier mot en couleur. « ce que je fais » donne
  // CE QUE (QUE penché) / JE FAIS (FAIS en couleur) ; « what I do », comme chez
  // Moncy, W-HAT (HAT penché) / I DO (DO en couleur).
  function titrePratique(hote, texte) {
    const mots = texte.trim().split(/\s+/).filter(Boolean);
    if (!hote || !mots.length) return;
    const coupe = Math.max(1, Math.floor(mots.length / 2));
    const lignes = [mots.slice(0, coupe), mots.slice(coupe)].filter((l) => l.length);
    const element = (balise, mot) => { const el = document.createElement(balise); el.textContent = mot; return el; };
    lignes.forEach((ligne, l) => {
      const span = document.createElement('span');
      ligne.forEach((mot, m) => {
        if (m > 0) span.appendChild(document.createTextNode(' '));
        const dernierMot = l === lignes.length - 1 && m === ligne.length - 1 && mots.length > 1;
        const finPremiere = l === 0 && m === ligne.length - 1 && lignes.length > 1;
        if (dernierMot) span.appendChild(element('strong', mot));
        else if (finPremiere && ligne.length > 1) span.appendChild(element('em', mot));
        else if (finPremiere && mot.length > 1) {
          // un seul mot sur la ligne : sa première lettre droite, le reste penché
          span.append(document.createTextNode(mot[0]), element('em', mot.slice(1)));
        } else span.appendChild(document.createTextNode(mot));
      });
      hote.appendChild(span);
    });
  }

  // Une carte de la pile : le rang, le visuel (ou le rang géant en contour),
  // le titre et les outils du métier.
  // Les couleurs données aux métiers qui n'en ont pas : sur le fond sombre,
  // elles restent vives sans crier.
  const TEINTES = ['#7b2233', '#232124', '#b8622f', '#a34a58', '#c9a15a', '#5c1a27'];

  // L'encre qui se lit sur une carte de cette couleur : sombre sur le clair.
  function encreSur(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.42 ? '#111012' : '#ffffff';
  }

  function cartePratique(item, rang, total) {
    const carte = document.createElement('article');
    carte.className = 'pratique-carte';
    // sa couleur : celle du contenu, sinon une de la palette ; elle teinte
    // la carte, et, quand elle est dessus, le titre et le repère du texte
    carte.dataset.teinte = vide(item.couleur) ? TEINTES[(Number(rang) - 1) % TEINTES.length] : item.couleur;
    carte.style.setProperty('--carte-teinte', carte.dataset.teinte);
    carte.style.setProperty('--encre', encreSur(carte.dataset.teinte));
    carte.setAttribute('aria-roledescription', 'carte');
    carte.setAttribute('aria-label', (item.titre || '') + ', ' + Number(rang) + t(' sur ', ' of ') + total);

    const face = document.createElement('div');
    face.className = 'pratique-carte-face';

    const haut = document.createElement('div');
    haut.className = 'pratique-carte-haut';
    const numero = document.createElement('span');
    numero.textContent = rang;
    const genre = document.createElement('span');
    genre.textContent = t('métier', 'discipline');
    haut.append(numero, genre);

    const visuel = document.createElement('div');
    visuel.className = 'pratique-carte-visuel';
    if (vide(item.visuel)) {
      const chiffre = document.createElement('span');
      chiffre.className = 'pratique-carte-chiffre';
      chiffre.setAttribute('aria-hidden', 'true');
      chiffre.textContent = rang;
      visuel.appendChild(chiffre);
    } else if (/\.(mp4|webm)$/i.test(item.visuel)) {
      const v = document.createElement('video');
      v.src = item.visuel; v.muted = true; v.loop = true; v.playsInline = true;
      v.autoplay = !calme;
      visuel.appendChild(v);
    } else {
      const img = document.createElement('img');
      img.src = item.visuel; img.alt = item.titre || ''; img.loading = 'lazy';
      img.draggable = false;
      visuel.appendChild(img);
    }

    const bas = document.createElement('div');
    bas.className = 'pratique-carte-bas';
    const titre = document.createElement('h3');
    titre.className = 'pratique-titre';
    titre.textContent = item.titre || '—';
    bas.appendChild(titre);
    const noms = listeOutils(item.outils);
    if (noms.length) bas.appendChild(logosOutils(noms));

    face.append(haut, visuel, bas);
    carte.appendChild(face);
    return carte;
  }

  /* ---- Travaux ----------------------------------------------------------- */
  function travaux() {
    const hote = $('travaux-grille');
    // Un projet sans titre est un modèle pas encore rempli : il ne paraît pas.
    // Tant qu'aucun n'est rempli, une seule carte marquée tient la place.
    const projets = (S.travaux || []).filter((t) => !vide(t.titre));

    (projets.length ? projets : [{}]).forEach((t) => {
      const bloc = document.createElement('article');
      bloc.className = 'travail';

      // La colonne des mots, à droite du visuel. En tête, la ligne en
      // capitales : ce que c'est, en une phrase.
      const mots = document.createElement('div');
      mots.className = 'travail-mots';
      if (!vide(t.description)) {
        const description = document.createElement('p');
        description.className = 'travail-description';
        description.textContent = t.description;
        mots.appendChild(description);
      }
      const titre = document.createElement('h3');
      titre.className = 'travail-titre';
      if (pose(titre, t.titre, 'titre du projet')) enLettres(titre);
      const filet = document.createElement('span');
      filet.className = 'travail-filet';
      filet.setAttribute('aria-hidden', 'true');
      mots.append(titre, filet);

      // Les outils du projet, en logos. Ils paraissent quand la pièce arrive
      // devant (`.en-face`, posée par js/travaux.js). Un nom absent de la
      // liste des outils prend ses initiales.
      const noms = listeOutils(t.outils);
      if (noms.length) mots.appendChild(logosOutils(noms));

      const role = [t.role, t.annee].filter((v) => !vide(v)).join(' · ');
      if (role) {
        const ligne = document.createElement('p');
        ligne.className = 'travail-role';
        ligne.textContent = role;
        mots.appendChild(ligne);
      }

      // Le visuel, dans un cadre. Avec une adresse, le cadre devient une
      // fenêtre de navigateur qui l'affiche, et mène au projet.
      const cadre = document.createElement(vide(t.url) ? 'div' : 'a');
      cadre.className = 'travail-cadre';
      if (!vide(t.url)) {
        // le projet s'ouvre dans un nouvel onglet : le portfolio reste là
        cadre.href = t.url; cadre.target = '_blank'; cadre.rel = 'noopener';
        const barre = document.createElement('div');
        barre.className = 'cadre-barre';
        barre.setAttribute('aria-hidden', 'true');
        const points = document.createElement('span');
        points.className = 'cadre-points';
        points.append(document.createElement('i'), document.createElement('i'), document.createElement('i'));
        const adresse = document.createElement('span');
        adresse.className = 'cadre-adresse';
        let domaine = t.url;
        try { domaine = new URL(t.url, document.baseURI).hostname.replace(/^www\./, ''); } catch (e) {}
        adresse.textContent = domaine;
        barre.append(points, adresse);
        cadre.appendChild(barre);
      }

      const plaque = document.createElement('div');
      plaque.className = 'travail-plaque';
      if (vide(t.visuel)) {
        plaque.appendChild(marque('un visuel dans assets/travaux/'));
      } else if (/\.(mp4|webm)$/i.test(t.visuel)) {
        const v = document.createElement('video');
        v.src = t.visuel; v.muted = true; v.loop = true; v.playsInline = true;
        v.autoplay = !calme;
        plaque.appendChild(v);
      } else {
        const img = document.createElement('img');
        img.src = t.visuel; img.alt = t.titre || ''; img.loading = 'lazy';
        plaque.appendChild(img);
      }
      cadre.appendChild(plaque);

      const corps = document.createElement('div');
      corps.className = 'travail-corps';
      corps.append(mots, cadre);
      bloc.appendChild(corps);
      hote.appendChild(bloc);
    });

    // La dernière pièce du défilement : une invitation à voir la suite
    // ailleurs. Sans adresse, elle ne paraît pas.
    const suite = S.travauxSuite || {};
    if (!vide(suite.url)) {
      const bloc = document.createElement('article');
      bloc.className = 'travail travail-suite';
      const titre = document.createElement('h3');
      titre.className = 'travail-titre';
      titre.textContent = vide(suite.titre) ? 'voir plus' : suite.titre;
      enLettres(titre);
      const filet = document.createElement('span');
      filet.className = 'travail-filet';
      filet.setAttribute('aria-hidden', 'true');
      // une pilule de verre, le verre du site
      const lien = document.createElement('a');
      lien.className = 'bouton-pilule verre';
      lien.href = suite.url; lien.target = '_blank'; lien.rel = 'noopener';
      const mot = document.createElement('span');
      mot.textContent = vide(suite.bouton) ? 'voir la suite' : suite.bouton;
      const fleche = document.createElement('span');
      fleche.className = 'fleche-coin';
      fleche.setAttribute('aria-hidden', 'true');
      fleche.textContent = '↗';
      lien.append(mot, fleche);
      bloc.append(titre, filet, lien);
      hote.appendChild(bloc);
    }
  }

  // Un titre de projet, coupé en lettres : chacune monte de sous sa ligne quand
  // la pièce entre en scène (`--i`, son rang). Les mots ne se coupent pas ; le
  // titre entier reste lu d'un bloc.
  function enLettres(titre) {
    const texte = titre.textContent;
    titre.setAttribute('aria-label', texte);
    titre.textContent = '';
    let rang = 0;
    texte.split(/(\s+)/).forEach((morceau) => {
      if (!morceau) return;
      if (/^\s+$/.test(morceau)) { titre.appendChild(document.createTextNode(' ')); return; }
      const mot = document.createElement('span');
      mot.className = 'mot';
      mot.setAttribute('aria-hidden', 'true');
      Array.from(morceau).forEach((signe) => {
        const lettre = document.createElement('span');
        lettre.className = 'lettre';
        lettre.textContent = signe;
        lettre.style.setProperty('--i', rang++);
        mot.appendChild(lettre);
      });
      titre.appendChild(mot);
    });
  }

  /* ---- Parcours ------------------------------------------------------------
     Une ligne au milieu, qui se trace au défilement, et un point lumineux à
     sa pointe. Chaque étape s'allume quand le point l'atteint : à gauche le
     poste, la structure et l'année, à droite ce qui s'y est fait. `--trace`
     (sur le cadre) et `--vu` (sur chaque étape) vont de 0 à 1, relevés à
     l'écran à chaque image où l'on défile ; le CSS en tire le reste. Rien
     n'est joué sur un minuteur.

     --- RÉGLAGES ---
     POINTE  la hauteur de l'écran où se tient la pointe : 0 en haut, 1 en bas
     ALLUME  sur combien de pixels une étape s'allume, une fois atteinte
     ALLUME_LIGNE, GLISSE_DEBUT : voir juste dessous                        */
  const POINTE = 0.5;
  const ALLUME = 180;
  const ALLUME_LIGNE = 90;    // px : la ligne et son point paraissent sur cette course
  const GLISSE_DEBUT = 0.29;  // le glissement part au tiers du passage, comme chez Moncy

  function parcours() {
    const hote = $('parcours-liste');
    const cadre = $('parcours-cadre');
    // Rien à montrer : ni section ni lien, avant que les repères se comptent.
    if (!(S.parcours || []).length) {
      document.querySelectorAll('#parcours, .entete-nav a[href="#parcours"]').forEach((el) => el.remove());
      return;
    }
    S.parcours.forEach((e) => {
      const li = document.createElement('li');
      li.className = 'parcours-etape';

      const gauche = document.createElement('div');
      gauche.className = 'parcours-gauche';
      const role = document.createElement('div');
      const poste = document.createElement('h3');
      poste.className = 'parcours-poste';
      pose(poste, e.poste, 'intitulé du poste');
      role.appendChild(poste);
      if (!vide(e.structure)) {
        const structure = document.createElement('p');
        structure.className = 'parcours-structure';
        structure.textContent = e.structure;
        role.appendChild(structure);
      }
      const annee = document.createElement('p');
      annee.className = 'parcours-annee';
      pose(annee, e.annee, 'année');
      gauche.append(role, annee);
      li.appendChild(gauche);

      if (!vide(e.texte)) {
        const p = document.createElement('p');
        p.className = 'parcours-texte';
        p.textContent = e.texte;
        li.appendChild(p);
      }
      hote.appendChild(li);
    });

    const etapes = Array.from(hote.children);
    if (!cadre || !etapes.length) return;
    const section = cadre.closest('section');
    if (calme) {
      cadre.style.setProperty('--trace', '1');
      etapes.forEach((li) => li.style.setProperty('--vu', '1'));
      return;
    }
    let attendu = false;
    const suivre = () => {
      attendu = false;
      // Le glissement, d'après Moncy : sur le passage de la section (son haut
      // à 30 % de l'écran → son bas au milieu), le contenu descend, à partir
      // du premier tiers. Mesuré sur la section, qui ne bouge pas, et non sur
      // le cadre qu'on fait glisser.
      if (section) {
        const s = section.getBoundingClientRect();
        const course = Math.max(1, s.height - innerHeight * 0.2);
        const avance = (innerHeight * 0.3 - s.top) / course;
        const glisse = Math.max(0, Math.min(1, (avance - GLISSE_DEBUT) / (1 - GLISSE_DEBUT)));
        cadre.style.setProperty('--glisse', glisse.toFixed(4));
      }
      const r = cadre.getBoundingClientRect();
      // la pointe : l'endroit du cadre qui passe à la hauteur POINTE
      const brut = innerHeight * POINTE - r.top;
      const pointe = Math.max(0, Math.min(r.height, brut));
      const trace = pointe / (r.height || 1);
      cadre.style.setProperty('--trace', trace.toFixed(4));
      // la ligne et son point ne paraissent qu'une fois la pointe entrée
      cadre.style.setProperty('--allume', Math.max(0, Math.min(1, brut / ALLUME_LIGNE)).toFixed(3));
      cadre.classList.toggle('en-route', brut > 0 && trace < 0.999);
      cadre.classList.toggle('arrive', trace >= 0.999);
      for (const li of etapes) {
        const b = li.getBoundingClientRect();
        // une étape plus courte que ALLUME s'allume sur sa propre hauteur :
        // la dernière est pleine quand la ligne touche son pied
        const vu = Math.max(0, Math.min(1, (pointe - (b.top - r.top) + 30) / Math.min(ALLUME, b.height + 30)));
        li.style.setProperty('--vu', vu.toFixed(3));
      }
    };
    const demander = () => {
      if (attendu) return;
      attendu = true;
      requestAnimationFrame(suivre);
    };
    addEventListener('scroll', demander, { passive: true });
    addEventListener('resize', demander);
    suivre();
  }

  /* ---- Outils -------------------------------------------------------------
     La vitrine et son défilement vivent dans js/outils.js.                    */
  function outils() {
    if (window.Outils) window.Outils.construire({ S: S, calme: calme, logoOutil: logoOutil });
    if (window.Travaux) window.Travaux.construire({ calme: calme });
    recolorerOutils();
  }

  /* ---- La place laissée aux sections qui prennent l'écran -----------------
     Les travaux et les outils occupent tout le cadre le temps qu'on les
     traverse : le boîtier s'efface pendant ce temps-là, sinon il
     passerait au milieu.                                                     */
  // de combien la sphère remonte en s'effaçant avec l'accueil, en unités de scène
  const SPHERE_LEVEE = 0.55;

  /* --- RÉGLAGES de l'apparition d'« à propos » ---------------------------
     Sa longueur est `--apparition`, sur `.section-apropos` dans la feuille de
     style : c'est elle qui remonte la section.
     FIN : la part de cette fenêtre qu'on garde en réserve à la fin. Le bloc
           se découvre donc sur sa première moitié environ, et se tient
           ensuite.                                                         */
  const FIN_APPARITION = 0.55;

  /* L'avance d'une section : de combien elle commence avant l'endroit où on y
     arrive. « À propos » est remontée de son apparition (`--apparition`) pour
     que sa vue colle dès qu'elle se découvre ; tout ce qui se règle sur son
     arrivée la mesure donc à sa place d'avant — son bord, plus cette avance.
     Lue une fois, puis à chaque changement de taille : la relire à chaque
     image forcerait la page à se recalculer en plein défilement.          */
  const avances = new Map();
  addEventListener('resize', () => avances.clear());
  function avance(el) {
    if (!avances.has(el)) {
      avances.set(el, Math.max(0, -parseFloat(getComputedStyle(el).marginTop) || 0));
    }
    return avances.get(el);
  }

  // une vitesse lissée aux deux bouts : c'est l'« easy ease » du graphe
  const lisse = (v) => {
    const t = Math.max(0, Math.min(1, v));
    return t * t * (3 - 2 * t);
  };

  function surveillerLaPlace() {
    const accueilEl = document.querySelector('.accueil');
    const sol = $('plan-sol');
    // Le sol commence aux travaux. La pièce, elle, est déjà sortie par le
    // haut avec l'image d'« à propos » : il n'a plus à la cacher, il ne fait
    // que rendre la page opaque pour la suite.
    const solDepart = $('travaux');

    // Le sol couvre tout ce qui suit les travaux. Sa hauteur dépend du
    // contenu : on la mesure, et on la remesure si la page change de taille.
    function poserLeSol() {
      if (!sol || !solDepart) return;
      const hote = sol.offsetParent || document.querySelector('main');
      if (!hote) return;
      sol.style.top = solDepart.offsetTop + 'px';
      sol.style.height = Math.max(0, hote.offsetHeight - solDepart.offsetTop) + 'px';
    }
    poserLeSol();
    addEventListener('resize', poserLeSol);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(poserLeSol);
    const scenes = Array.from(document.querySelectorAll('[data-pleine-page]'));
    if (!scenes.length) return;

    let attendu = false;
    function regarder() {
      attendu = false;
      if (!scene) return;
      // Les mots de l'accueil s'effacent sur la fin de son propre collage :
      // le boîtier passe devant eux en descendant, et on quitte la section de
      // toute façon. Le fondu suit le collage de l'accueil, pas le geste du
      // boîtier, qui lui court bien plus loin.
      let sortie = 0;
      if (accueilEl) {
        const ra = accueilEl.getBoundingClientRect();
        const course = accueilEl.offsetHeight - innerHeight;
        const tenu = course > 0 ? Math.max(0, Math.min(1, -ra.top / course)) : 1;
        sortie = Math.max(0, Math.min(1, (tenu - 0.45) / 0.45));
        accueilEl.style.setProperty('--sortie', sortie.toFixed(3));
        accueilEl.classList.toggle('efface', sortie >= 1);
      }

      let couverture = 0;
      // Le sol est opaque sous son bord fondu : quand il couvre tout l'écran,
      // la toile, dessous, ne se voit plus du tout — le moteur n'a rien à y
      // dessiner, et le défilement garde toute sa place.
      // Une couleur de page posée la recouvre tout autant (voir `fondDeLaPage`).
      if (scene.cacher) {
        // `clair-sous` se pose derrière la sphère : elle reste à voir
        const fondPose = ['clair', 'rouge'].includes(racine.dataset.fond) && !racine.classList.contains('fond-en-fondu');
        let solCouvre = false;
        if (sol) {
          const rs = sol.getBoundingClientRect();
          const fondu = Math.min(260, Math.max(110, innerHeight * 0.2));   // son bord, voir .plan-sol
          solCouvre = rs.top <= -fondu && rs.bottom >= innerHeight;
        }
        scene.cacher(fondPose || solCouvre);
      }
      // Le sol qui monte efface la pièce : dès qu'il a pris l'écran, elle
      // n'est plus dessinée du tout.
      if (solDepart) {
        const haut = solDepart.getBoundingClientRect().top;
        couverture = Math.max(0, Math.min(1, (innerHeight - haut) / (innerHeight * 0.75)));
      }
      for (const s of scenes) {
        const r = s.getBoundingClientRect();
        const vu = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
        couverture = Math.max(couverture, vu / (innerHeight * 0.7));
      }
      // La sphère ne quitte pas l'accueil : elle s'efface avec ses mots, en
      // remontant un peu (SPHERE_LEVEE, en unités de scène), et ne descend plus
      // vers « à propos ».
      scene.descendre(0);
      scene.viser(0, SPHERE_LEVEE, sortie, 1);
      scene.retrait(Math.max(0, Math.min(1, Math.max(couverture, sortie))));

      // L'apparition d'« à propos ». Le bloc ne monte pas : il est déjà collé
      // à sa place, par le navigateur, et le défilement le découvre. Qui
      // demande moins de mouvement n'a ni avance ni voile : le bloc est là,
      // simplement. Les valeurs par défaut du CSS y pourvoient.
      const aproposEl = $('apropos');
      if (aproposEl && !calme) {
        const fenetre = avance(aproposEl);
        const reste = Math.max(0, aproposEl.getBoundingClientRect().top + fenetre);
        racine.style.setProperty('--revele',
          lisse((fenetre - reste) / (Math.max(1, fenetre) * (1 - FIN_APPARITION))).toFixed(3));
      }
    }
    const planifier = () => {
      if (attendu) return;
      attendu = true;
      requestAnimationFrame(regarder);
    };
    addEventListener('scroll', planifier, { passive: true });
    addEventListener('resize', planifier);
    racine.addEventListener('fond-change', planifier);
    planifier();
  }

  /* ---- Contact ----------------------------------------------------------- */
  function contact() {
    pose($('contact-titre'), S.contact.titre, 'une phrase d’invitation');
    pose($('contact-texte'), S.contact.texte, 'deux lignes de contexte');

    const mail = $('contact-mail');
    if (vide(S.identite.email)) {
      mail.textContent = '';
      mail.appendChild(marque('ton adresse, dans content/contenu.js'));
      mail.removeAttribute('href');
    } else {
      mail.textContent = S.identite.email;
      mail.href = 'mailto:' + S.identite.email + '?subject=' +
        encodeURIComponent('Un projet pour ' + S.identite.nom);
    }

    pose($('contact-lieu'), S.identite.lieu, 'ville, pays');

    formulaire();

    const hote = $('contact-reseaux');
    const actifs = (S.identite.reseaux || []).filter((r) => !vide(r.url));
    if (!actifs.length) {
      hote.appendChild(marque('au moins un lien'));
    } else {
      actifs.forEach((r) => {
        const a = document.createElement('a');
        a.href = r.url; a.textContent = r.nom;
        a.rel = 'noopener'; a.target = '_blank';
        hote.appendChild(a);
      });
    }
  }

  /* =============================================================================
     L'intro. Le symbole seul se charge : chacun de ses traits se remplit du
     dégradé à son tour, au rythme du chargement. Une fois plein et la page
     prête, la coupe : la barre du J fend l'écran, qui s'ouvre en deux le long
     d'elle (le style est sous « L'intro »). C'est le seul mouvement que la
     page déclenche toute seule.

     --- RÉGLAGES ---
     DUREE_INTRO   ce que le chargement du symbole dure au moins (ms)
     EFFACEMENT    le temps que le trait fende l'écran, avant l'ouverture (ms)
     OUVERTURE     la durée de l'ouverture (`1s` dans la feuille de style)
     TRAITS        quel trait se remplit sur quelle part du chargement        */
  const DUREE_INTRO = 1700;
  const EFFACEMENT = 560;
  const OUVERTURE = 1000;
  const TRAITS = [['.logo-gauche', 0, 0.45], ['.logo-j', 0.25, 0.75], ['.logo-droite', 0.55, 1]];
  function ouverture() {
    const ecran = $('demarrage');
    const logo = $('demarrage-logo');
    const traits = TRAITS.map(([choix, de, a]) => ({ el: logo.querySelector(choix), de, a }));

    let prete = false, fini = false, montre = 0, rampe = 0, montreRampe = 0;
    const debut = performance.now();

    // Chaque trait se remplit sur sa part du chargement (0 à 1).
    function remplir(part) {
      traits.forEach(({ el, de, a }) => {
        const k = Math.max(0, Math.min(1, (part - de) / (a - de)));
        el.style.strokeDashoffset = (1 - k).toFixed(4);
      });
    }

    // La page est rendue au visiteur : l'écran s'ouvre, le défilement revient.
    function ouvrirLaPage() {
      document.body.classList.remove('charge');
      document.body.classList.add('pret');
      retrouverLaPlace();
      setTimeout(() => ecran.remove(), OUVERTURE + 100);
    }

    function finir(sansSortie) {
      if (fini) return;
      fini = true;
      remplir(1);
      if (sansSortie) { ecran.classList.add('sans-sortie'); ouvrirLaPage(); return; }
      ecran.classList.add('sortie');
      setTimeout(ouvrirLaPage, EFFACEMENT);
    }

    // Le chargement monte vers 93 % en attendant, puis file à 100 % une fois la
    // page prête et le temps minimal passé.
    function image(t) {
      if (fini) return;
      if (prete && !rampe && t - debut >= DUREE_INTRO) { rampe = t; montreRampe = montre; }
      if (rampe) {
        const k = Math.min(1, (t - rampe) / 520);
        montre = montreRampe + (100 - montreRampe) * (1 - Math.pow(1 - k, 3));
      } else {
        montre = 93 * (1 - Math.exp(-(t - debut) / 1100));
      }
      remplir(montre / 100);
      if (rampe && montre >= 99.5) { finir(false); return; }
      requestAnimationFrame(image);
    }

    const pret = () => { prete = true; };

    // Mouvement réduit, ou simple changement de langue : pas d'intro, la page
    // est là tout de suite.
    if (calme || changeLangue) { finir(true); return pret; }

    requestAnimationFrame(image);
    setTimeout(pret, 6000);        // jamais bloqué par une ressource lente
    setTimeout(() => finir(false), 9000);
    return pret;
  }

  /* =============================================================================
     Éclairage du studio : clair ou sombre. Le CSS tient les couleurs, le shader
     les lit — une seule source, pas deux palettes à tenir d'accord.
     ============================================================================= */
  const racine = document.documentElement;
  let scene = null;                 // la scène WebGL, dès qu'elle existe

  function couleurCSS(nom) {
    const v = getComputedStyle(racine).getPropertyValue(nom).trim();
    const n = parseInt(v.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  // Les teintes de la sphère et de ses lumières, nommées comme le shader les
  // attend. Elles sont dans la feuille de style.
  const PALETTE_SPHERE = {
    uPoint: '--sphere-point', uDos: '--sphere-dos', uSurvol: '--sphere-survol'
  };
  function paletteSphere() {
    const palette = {};
    for (const [uniforme, variable] of Object.entries(PALETTE_SPHERE)) palette[uniforme] = couleurCSS(variable);
    return palette;
  }

  // L'éclairage du studio, lu dans le CSS et passé au shader.
  function appliquerEclairage() {
    if (scene) {
      const sombre = parseFloat(getComputedStyle(racine).getPropertyValue('--sombre'));
      scene.eclairage(couleurCSS('--cyclo-haut'), couleurCSS('--cyclo-bas'),
                      couleurCSS('--cyclo-sol'), Number.isFinite(sombre) ? sombre : 1, paletteSphere());
    }
  }

  /* ---- La couleur de la page ---------------------------------------------
     Une section qui porte `data-fond` fait fondre toute la page vers sa couleur
     dès que son bord atteint 62 % de la hauteur de l'écran : un peu avant le
     milieu, pour que la suivante n'arrive pas sur la couleur de la précédente. La
     feuille de style s'occupe du fondu, du fond comme des encres. Il n'y a donc
     jamais de bord net entre deux couleurs.

     `fond-en-fondu`, le temps du fondu : les boutons cessent d'animer la couleur
     de leurs mots, qui suivent alors l'encre de la page sans retard.          */
  const DUREE_FONDU_MS = 900;   // `.9s` dans la feuille de style
  function fondDeLaPage() {
    let finDuFondu;
    const changerDeFond = (fond) => {
      racine.classList.add('fond-en-fondu');
      clearTimeout(finDuFondu);
      finDuFondu = setTimeout(() => {
        racine.classList.remove('fond-en-fondu');
        racine.dispatchEvent(new Event('fond-change'));
      }, DUREE_FONDU_MS);
      if (fond && fond !== 'sombre') racine.dataset.fond = fond;
      else delete racine.dataset.fond;
      racine.dispatchEvent(new Event('fond-change'));
    };
    // Deux sections peuvent se chevaucher sur la bande (à propos remonte sur la fin
    // de l'accueil) : c'est la plus basse dans la page qui donne sa couleur.
    const sections = Array.from(document.querySelectorAll('[data-fond]'));
    const presentes = new Set();
    const veille = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => {
        if (e.isIntersecting) presentes.add(e.target);
        else presentes.delete(e.target);
      });
      const tient = sections.filter((s) => presentes.has(s)).pop();
      const fond = tient && tient.dataset.fond !== 'sombre' ? tient.dataset.fond : null;
      if (fond !== (racine.dataset.fond || null)) changerDeFond(fond);
    }, { rootMargin: '-62% 0px -37% 0px' });
    sections.forEach((el) => veille.observe(el));
  }

  /* ---- Le repère de section ------------------------------------------------
     Chaque section porte son rang et son nom (« 03 — travaux »), et ce repère
     lui reste attaché : il monte avec elle jusque sous la signature, s'y
     accroche le temps qu'on la traverse, puis repart avec elle quand elle
     s'en va. La suivante amène le sien.

     C'est le navigateur qui le tient (`position: sticky`, voir
     `.section-repere` dans la feuille de style) : aucun calcul au défilement,
     donc rien qui puisse trembler.

     La liste se construit sur les sections elles-mêmes, dans l'ordre de la
     page : ajouter une section la fait entrer dans le compte sans rien écrire
     ici. Le nom est celui du titre — `titres()` en garde le texte propre dans
     aria-label avant de le découper en lettres. L'accueil compte pour 00 et
     ne porte pas de repère.                                                  */
  function repereDeSection() {
    const nommer = (el, secours) => {
      const titre = el.querySelector('.section-titre');
      const texte = titre && (titre.getAttribute('aria-label') || titre.textContent);
      return (texte || secours || '').replace(/\s+/g, ' ').trim();
    };
    const premier = document.querySelector('.accueil') ? 1 : 0;
    const reperes = [];

    document.querySelectorAll('main .section').forEach((el, i) => {
      const nom = document.createElement('p');
      nom.className = 'section-repere';
      nom.setAttribute('aria-hidden', 'true');
      const rang = document.createElement('span');
      rang.className = 'section-repere-rang';
      rang.textContent = String(i + premier).padStart(2, '0');
      const tiret = document.createElement('span');
      tiret.className = 'section-repere-tiret';
      tiret.textContent = '—';
      const mot = document.createElement('span');
      mot.textContent = nommer(el, el.id);
      nom.append(rang, tiret, mot);
      // Directement dans la section, en tête : un élément collant ne tient que
      // dans son parent, et c'est la section entière qu'il doit accompagner.
      el.prepend(nom);
      reperes.push(nom);
    });

    // Accroché sous le nom, il s'aligne sur lui : une section plus étroite que
    // la page (« à propos ») le poserait sinon en retrait. Mesuré une fois,
    // puis à chaque changement de largeur — jamais au défilement. La largeur
    // change aussi quand la barre de défilement paraît, une fois l'écran de
    // chargement levé, et ça, aucun événement `resize` ne le dit : on observe
    // donc la page elle-même.
    // le logo s'il y en a un, sinon les lettres — jamais la pastille du survol
    const signature = document.querySelector('.entete-logo') || $('entete-nom');
    function aligner() {
      if (!signature) return;
      reperes.forEach((r) => { r.style.marginLeft = ''; });
      const x = signature.getBoundingClientRect().left;
      const ecarts = reperes.map((r) => x - r.getBoundingClientRect().left);
      reperes.forEach((r, i) => { if (Math.abs(ecarts[i]) > 0.5) r.style.marginLeft = ecarts[i] + 'px'; });
    }
    aligner();
    const page = document.querySelector('main');
    if (page && 'ResizeObserver' in window) new ResizeObserver(aligner).observe(page);
    else addEventListener('resize', aligner);
  }

  /* ---- Le menu du format téléphone -----------------------------------------
     En dessous du seuil, la barre de liens se range derrière trois traits et
     revient en panneau. Il se ferme de partout — le bouton, le voile, la touche
     d'échappement, et le lien qu'on vient de choisir — parce qu'un menu dont on
     ne sait pas sortir est une impasse.                                      */
  function menu() {
    const bouton = $('bouton-menu');
    const voile = $('menu-voile');
    const panneau = $('entete-actions');
    if (!bouton || !voile || !panneau) return;

    const etroit = matchMedia('(max-width: 760px)');
    let ouvert = false;

    function poser(vers) {
      if (vers === ouvert) return;
      ouvert = vers;
      document.body.classList.toggle('menu-ouvert', ouvert);
      bouton.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      bouton.setAttribute('aria-label', ouvert ? t('Fermer le menu', 'Close the menu') : t('Ouvrir le menu', 'Open the menu'));
      // la page ne défile plus derrière le panneau
      racine.style.overflow = ouvert ? 'hidden' : '';
      if (ouvert) {
        const premier = panneau.querySelector('a');
        if (premier) premier.focus({ preventScroll: true });
      } else if (panneau.contains(document.activeElement)) {
        bouton.focus({ preventScroll: true });
      }
    }

    bouton.addEventListener('click', () => poser(!ouvert));
    voile.addEventListener('click', () => poser(false));
    panneau.querySelectorAll('.entete-nav a').forEach((lien) => {
      lien.addEventListener('click', () => poser(false));
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') poser(false); });
    // revenu au grand écran, le panneau n'a plus lieu d'être
    etroit.addEventListener('change', (e) => { if (!e.matches) poser(false); });
  }

  /* ---- Le ruban du menu -------------------------------------------------------
     Sur l'accueil, les liens sont posés en haut à droite de la vue, en simple
     texte : ils restent tant que l'accueil est tenu, et s'en vont avec lui.

     Une fois l'accueil quitté (d'après simeonamoussou.com), trois traits
     descendent dans le coin. Au survol — ou d'un appui, au clavier et au
     doigt — la pilule des liens s'ouvre à leur gauche, la section traversée
     encadrée. En revenant vers l'accueil, les traits remontent et les liens
     retrouvent leur place dans la vue.

     Les liens ne sont écrits qu'une fois : on déplace le même bloc d'une
     place à l'autre. Au format téléphone, il reste dans le panneau du menu. */
  const RUBAN_SEUIL = 40;   // px : l'accueil est quitté quand son bas passe à 40 px du haut
  function ruban() {
    const actions = $('entete-actions');
    const entete = document.querySelector('.entete');
    const accueilEl = document.querySelector('.accueil');
    const vue = accueilEl && accueilEl.querySelector('.accueil-vue');
    const rubanEl = $('ruban'), bouton = $('ruban-bouton'), pilule = $('ruban-pilule');
    const nav = actions.querySelector('.entete-nav');
    if (!actions || !entete || !vue || !rubanEl || !bouton || !pilule) return;
    if (!('IntersectionObserver' in window)) return;

    const etroit = matchMedia('(max-width: 760px)');
    let dehors = false;

    function ouvrir(vers) {
      rubanEl.classList.toggle('ouvert', vers);
      bouton.setAttribute('aria-expanded', vers ? 'true' : 'false');
      bouton.setAttribute('aria-label', vers ? t('Fermer le menu', 'Close the menu') : t('Ouvrir le menu', 'Open the menu'));
    }
    function placer() {
      entete.classList.toggle('hors-accueil', dehors);
      const ici = etroit.matches ? entete : (dehors ? pilule : vue);
      if (actions.parentNode !== ici) ici.appendChild(actions);
      actions.classList.toggle('dans-accueil', ici === vue);
      // sur l'accueil, les liens sont posés dans une bulle de verre, au centre
      if (nav) nav.classList.toggle('verre', ici === vue);
      if (!dehors) ouvrir(false);
    }

    bouton.addEventListener('click', () => ouvrir(!rubanEl.classList.contains('ouvert')));
    // un lien choisi referme la pilule ; sans le retirer du focus, elle
    // resterait ouverte derrière lui
    actions.querySelectorAll('.entete-nav a').forEach((lien) => {
      lien.addEventListener('click', () => { ouvrir(false); lien.blur(); });
    });
    document.addEventListener('click', (e) => { if (!rubanEl.contains(e.target)) ouvrir(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') ouvrir(false); });

    placer();
    new IntersectionObserver(([e]) => { dehors = !e.isIntersecting; placer(); },
      { threshold: 0, rootMargin: `-${RUBAN_SEUIL}px 0px 0px 0px` }).observe(accueilEl);
    etroit.addEventListener('change', placer);
  }

  // Le bouton de langue : la langue en cours est allumée, l'autre pâle ; un
  // appui passe à l'autre et recharge la page à la même place.
  function brancherBoutonLangue() {
    const bouton = $('bouton-langue');
    if (!bouton) return;
    bouton.querySelectorAll('[data-langue]').forEach((s) => {
      s.classList.toggle('actuelle', s.dataset.langue === Langue.code);
    });
    const vers = Langue.code === 'en' ? 'fr' : 'en';
    bouton.setAttribute('aria-label', vers === 'en' ? 'Switch to English' : 'Passer en français');
    bouton.setAttribute('lang', vers);
    bouton.addEventListener('click', () => Langue.changer(vers));
  }

  /* ---- La remontée ---------------------------------------------------------
     Menée image par image : le défilement doux du navigateur n'a pas cette
     courbe, lente au départ, lente à l'arrivée, d'un seul vol.             */
  function remonter(duree) {
    const racineEl = document.documentElement;
    const depart = scrollY || racineEl.scrollTop;
    if (depart <= 0) return;
    const douceur = racineEl.style.scrollBehavior;
    racineEl.style.scrollBehavior = 'auto';      // sinon le navigateur lisse nos pas
    const t0 = performance.now();
    const courbe = (x) => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2);

    function pas(t) {
      const k = Math.min(1, (t - t0) / duree);
      scrollTo(0, depart * (1 - courbe(k)));
      if (k < 1) requestAnimationFrame(pas);
      else racineEl.style.scrollBehavior = douceur;
    }
    requestAnimationFrame(pas);
  }

  /* ---- La jauge de retour --------------------------------------------------
     En bas à droite, une pastille de verre. Son anneau bleu se remplit à
     mesure qu'on descend — plein, on est en bas — et un appui ramène à
     l'accueil, d'où qu'on soit. Elle ne paraît qu'une fois l'accueil quitté :
     tout en haut, elle n'aurait rien à faire.                               */
  function jaugeRetour() {
    const bouton = $('jauge-retour');
    const trace = $('jauge-trace');
    if (!bouton || !trace) return;

    let attendu = false;
    function suivre() {
      attendu = false;
      const course = document.documentElement.scrollHeight - innerHeight;
      const p = course > 0 ? Math.max(0, Math.min(1, scrollY / course)) : 0;
      // l'anneau mesure 100 (pathLength) : ce qui reste caché, c'est ce qui
      // reste à parcourir
      trace.style.strokeDashoffset = (100 - p * 100).toFixed(2);
      bouton.classList.toggle('visible', scrollY > innerHeight * 0.35);
    }
    const planifier = () => {
      if (attendu) return;
      attendu = true;
      requestAnimationFrame(suivre);
    };
    addEventListener('scroll', planifier, { passive: true });
    addEventListener('resize', planifier);
    suivre();

    bouton.addEventListener('click', (e) => {
      e.preventDefault();
      if (calme) { scrollTo({ top: 0, behavior: 'auto' }); return; }
      remonter(880);
    });
  }

  /* ---- Revenir là où on était ----------------------------------------------
     La page monte son contenu en JavaScript, et l'écran de chargement bloque
     le défilement (`body.charge`). Quand le navigateur tente de rétablir la
     position lui-même, il le fait sur une page encore courte et encore
     verrouillée : il retombe n'importe où. On rechargeait devant le
     formulaire et on se réveillait au milieu des travaux — le verre avait
     « disparu » pour la seule raison que le formulaire n'était plus à
     l'écran. On lui retire donc la main, et on rétablit nous-mêmes : une
     fois la page montée, puis encore quand les polices ont fini de la
     tasser, car elles la raccourcissent d'une bonne soixantaine de pixels. */
  const PLACE = 'jorys:place';

  function garderLaPlace() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const noter = () => {
      try { sessionStorage.setItem(PLACE, String(Math.round(scrollY))); } catch (e) {}
    };
    addEventListener('pagehide', noter);
    addEventListener('visibilitychange', () => { if (document.hidden) noter(); });
  }

  function retrouverLaPlace() {
    if (location.hash.length > 1) return;      // une ancre demandée l'emporte
    let place = 0;
    try { place = parseInt(sessionStorage.getItem(PLACE), 10) || 0; } catch (e) {}
    if (place <= 0) return;
    const poser = () => {
      const course = Math.max(0, document.body.scrollHeight - innerHeight);
      scrollTo(0, Math.min(place, course));
    };
    poser();
    addEventListener('load', poser, { once: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(poser);
  }

  /* ---- Le formulaire -------------------------------------------------------
     Il n'envoie rien : il ouvre la messagerie du visiteur avec le message déjà
     écrit, sujet et champs compris. Pas de serveur, pas de service tiers, et
     le site reste hébergeable n'importe où.                                 */
  function versMailto(form) {
    const donnees = new FormData(form);
    const champ = (nom) => String(donnees.get(nom) || '').trim();
    const nom = champ('nom'), courriel = champ('email');
    const sujet = champ('sujet'), message = champ('message');

    const objet = sujet ? nom + ' — ' + sujet : t('Un mot de ', 'A note from ') + nom;
    const corps = [t('Nom : ', 'Name: ') + nom, t('E-mail : ', 'E-mail: ') + courriel,
                   sujet ? t('Sujet : ', 'Subject: ') + sujet : null, '', message]
      .filter((ligne) => ligne !== null).join('\n');

    return 'mailto:' + form.dataset.email +
           '?subject=' + encodeURIComponent(objet) +
           '&body=' + encodeURIComponent(corps);
  }

  function formulaire() {
    const form = $('contact-formulaire');
    if (!form) return;
    const bouton = $('bouton-envoi'), note = $('carte-note');

    // Sans adresse, le formulaire n'a nulle part où écrire : on le dit, et on
    // ferme le bouton plutôt que d'ouvrir une messagerie vide.
    if (vide(S.identite.email)) {
      form.dataset.email = '';
      bouton.disabled = true;
      note.textContent = '';
      note.appendChild(marque('ton adresse, dans content/contenu.js'));
      return;
    }
    form.dataset.email = S.identite.email;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      note.textContent = t('Ta messagerie s’ouvre avec le message prêt.', 'Your mail app is opening with the message ready.');
      location.href = versMailto(form);
    });
  }

  /* ---- La carte qui suit le curseur ----------------------------------------
     Le geste vivant (js/vivant.js), partagé avec les cartes d'outils.
     Dès qu'un champ est en cours de saisie, tout se remet à plat : on n'écrit
     pas sur une surface qui bouge.                                           */
  function carteVivante() {
    const carte = document.querySelector('.contact-carte');
    const corps = document.querySelector('.contact-corps');
    if (!carte || !corps) return;

    // La boîte non transformée de la carte : la dalle de verre se cale dessus.
    // On ne peut pas la lire pendant qu'elle penche — getBoundingClientRect
    // rendrait l'enveloppe de l'inclinaison —, alors on la mesure à plat, et
    // seulement quand la mise en page bouge.
    // Elle est retenue PAR RAPPORT À SON CONTENEUR, qu'on relit à l'écran à
    // chaque image. Retenue dans la page, elle se périmait dès que quelque
    // chose changeait de hauteur au-dessus du formulaire — une police arrivée
    // tard, à la première visite surtout : la dalle restait plus haut que la
    // carte, son biseau traçait une ligne claire avant le bas du formulaire et
    // son ombre tombait de travers. Au rechargement, tout était en cache et
    // rien ne bougeait plus : le défaut disparaissait.
    let boite = null;
    function mesurer() {
      const garde = carte.style.transform;
      carte.style.transform = 'none';
      const r = carte.getBoundingClientRect();
      const rc = corps.getBoundingClientRect();
      boite = { x: r.left - rc.left, y: r.top - rc.top, l: r.width, h: r.height };
      carte.style.transform = garde;
    }
    mesurer();
    addEventListener('resize', mesurer);
    if (window.ResizeObserver) {
      const veille = new ResizeObserver(mesurer);
      veille.observe(carte);
      veille.observe(corps);
    }
    if (document.fonts) {
      if (document.fonts.ready) document.fonts.ready.then(mesurer);
      // chaque police qui arrive, pas seulement la première vague
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', mesurer);
    }

    const vivant = window.Vivant.creer();
    window.Vivant.suivrePointeur(carte, vivant);
    let saisie = false;
    const depart = performance.now();
    let dernier = depart;

    carte.addEventListener('focusin', () => { saisie = true; });
    carte.addEventListener('focusout', () => {
      saisie = carte.contains(document.activeElement);
    });

    function image(maintenant) {
      requestAnimationFrame(image);
      const dt = Math.min((maintenant - dernier) / 1000, 0.05);
      dernier = maintenant;

      const pose = window.Vivant.avancer(vivant, dt, (maintenant - depart) / 1000, saisie);
      const rx = calme ? 0 : pose.rx;
      const ry = calme ? 0 : pose.ry;
      const z  = calme ? 0 : pose.z;
      carte.style.transform =
        'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) ' +
        'translateZ(' + z.toFixed(1) + 'px)';
      window.Vivant.peindreEclat(carte, vivant);

      // La dalle de verre suit, au pixel et au degré près. Le point de fuite
      // est celui que la feuille de style pose sur le conteneur.
      if (scene && scene.dalle && boite) {
        const rc = corps.getBoundingClientRect();
        const haut = rc.top + boite.y;
        const vu = Math.min(haut + boite.h, innerHeight) - Math.max(haut, 0);
        const force = Math.max(0, Math.min(1, vu / Math.min(boite.h, innerHeight * 0.45)));
        if (force <= 0) {
          scene.dalle(null);
        } else {
          scene.dalle({
            centre: [rc.left + boite.x + boite.l / 2, haut + boite.h / 2],
            demi: [boite.l / 2, boite.h / 2],
            origine: [rc.left + rc.width * 0.72, rc.top + rc.height * 0.40],
            pose: [rx * Math.PI / 180, ry * Math.PI / 180, z],
            force: force
          });
        }
      }
    }
    requestAnimationFrame(image);
  }

  /* ---- Ce qui se découvre en descendant -----------------------------------
     Les blocs marqués `data-monte` ne sont pas là au départ : ils montent et
     se révèlent la première fois qu'on arrive dessus, dans l'ordre de leur
     rang. Une seule fois — repasser dessus ne rejoue rien.                  */
  function revelations() {
    const cibles = Array.from(document.querySelectorAll('[data-monte]'));
    if (!cibles.length) return;
    if (calme || !('IntersectionObserver' in window)) {
      cibles.forEach((c) => c.classList.add('en-place'));
      return;
    }
    const guetteur = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('en-place');
        guetteur.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    cibles.forEach((c) => guetteur.observe(c));
  }

  /* ---- Les titres de section ----------------------------------------------
     Même signature que le nom de l'écran de chargement et que les noms
     d'outils : les lettres remontent de sous la ligne. Une
     seule fois, à l'entrée dans l'écran — pas à chaque passage.              */
  function titres() {
    // un titre caché à l'écran n'a rien à faire monter : il garde son texte
    const cibles = Array.from(document.querySelectorAll('.section-titre:not(.titre-cache)'));
    if (!cibles.length) return;

    cibles.forEach((titre) => {
      // Un <br> coupe le titre en lignes, un <em> en colore les lettres. Le
      // reste est du texte : une lettre par case, qui montera à son tour.
      const lignes = [[]];
      const lire = (noeud, accent) => {
        noeud.childNodes.forEach((n) => {
          if (n.nodeType === 3) {
            Array.from(n.textContent.replace(/\s+/g, ' '))
              .forEach((c) => lignes[lignes.length - 1].push({ c, accent }));
          } else if (n.nodeName === 'BR') {
            lignes.push([]);
          } else if (n.nodeType === 1) {
            lire(n, accent || n.nodeName === 'EM');
          }
        });
      };
      lire(titre, false);
      const nettes = lignes.map((l) => {
        while (l.length && l[0].c === ' ') l.shift();
        while (l.length && l[l.length - 1].c === ' ') l.pop();
        return l;
      }).filter((l) => l.length);

      titre.textContent = '';
      titre.classList.add('titre-monte');
      titre.setAttribute('aria-label', nettes.map((l) => l.map((x) => x.c).join('')).join(' '));
      // Une seule ligne : les lettres vont dans le titre. Plusieurs : chaque
      // ligne a sa boîte, qui masque ses lettres tant qu'elles n'ont pas monté.
      if (nettes.length > 1) titre.classList.add('en-lignes');
      let rang = 0;
      nettes.forEach((ligne) => {
        let hote = titre;
        if (nettes.length > 1) {
          hote = document.createElement('span');
          hote.className = 'titre-ligne';
          titre.appendChild(hote);
        }
        ligne.forEach(({ c, accent }) => {
          const l = document.createElement('i');
          l.textContent = c === ' ' ? '\u00a0' : c;
          l.style.setProperty('--rang', rang++);
          l.setAttribute('aria-hidden', 'true');
          if (accent) l.className = 'titre-accent';
          hote.appendChild(l);
        });
      });
    });

    if (calme || !('IntersectionObserver' in window)) {
      cibles.forEach((t) => t.classList.add('en-place'));
      return;
    }
    const guetteur = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('en-place');
        guetteur.unobserve(e.target);
      });
    }, { threshold: 0.55 });
    cibles.forEach((t) => guetteur.observe(t));
  }

  /* ---- Où l'on se trouve ---------------------------------------------------
     Le lien de l'en-tête correspondant à la section traversée s'allume. Deux
     sections retiennent la page : sans ce repère, on ne sait plus où on est. */
  function reperes() {
    if (!('IntersectionObserver' in window)) return;
    const liens = new Map();
    document.querySelectorAll('.entete-nav a[href^="#"]').forEach((a) => {
      const cible = document.getElementById(a.getAttribute('href').slice(1));
      if (cible) liens.set(cible, a);
    });
    if (!liens.size) return;

    const guetteur = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => {
        const lien = liens.get(e.target);
        if (lien) lien.classList.toggle('actuel', e.isIntersecting);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    liens.forEach((_, section) => guetteur.observe(section));
  }

  /* ---- Mise en route ------------------------------------------------------ */
  garderLaPlace();   // avant tout : on reprend la main sur le défilement
  Langue.traduirePage();   // les mots de la page, avant que les repères les lisent
  accueil(); apropos(); bandeau(); pratique(); travaux(); parcours(); outils(); contact();
  if (window.Labo) window.Labo.construire({ S: S, calme: calme });   // avant que les repères se comptent
  if (window.Pied) window.Pied.construire({ nom: S.identite.nom, calme: calme });
  fondDeLaPage();
  titres(); reperes(); repereDeSection(); jaugeRetour(); photoVivante(); revelations(); carteVivante();
  menu(); ruban(); brancherBoutonLangue(); recolorerOutils();
  if (window.Reseaux) window.Reseaux.construire({ S: S, calme: calme });
  if (window.Curseur) window.Curseur.construire({ calme: calme });

  const toile = $('piece');
  let signalerPret = null;

  signalerPret = ouverture();

  scene = window.Piece.demarrer(toile, () => {
    toile.classList.add('visible');
    if (signalerPret) signalerPret();
  });

  if (scene) {
    surveillerLaPlace();
    // Le moteur rend la vraie dalle de verre : la carte peut abandonner son
    // verre de feuille de style et ne garder que son arête.
    document.body.classList.add('dalle-verre');
  }
  appliquerEclairage();   // la scène existe : on lui passe les couleurs du CSS
  // la page change de couleur : la sphère reprend les siennes (voir `clair-sous`)
  racine.addEventListener('fond-change', appliquerEclairage);

  if (!scene) {
    // Pas de WebGL2 : le dégradé de secours tient lieu de fond, on n'attend rien.
    toile.remove();
    if (signalerPret) signalerPret();
  } else {
    // La pièce se pose une fois l'intro levée : posée plus tôt, elle
    // arriverait derrière l'écran noir sans être vue.
    let posee = false;
    const poserSiVisible = () => {
      if (posee || !document.body.classList.contains('pret')) return;
      posee = true;
      scene.poser();
    };
    const retrait = new MutationObserver(() => {
      if (document.body.classList.contains('pret')) { retrait.disconnect(); poserSiVisible(); }
    });
    retrait.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    // Sans intro (changement de langue, moins de mouvement), la page est déjà
    // prête avant que la sphère n'existe : le signal est passé, on la pose donc
    // tout de suite, sinon elle ne paraîtrait jamais.
    poserSiVisible();
    if (posee) retrait.disconnect();
  }

  // Les polices comptent dans le chargement : on attend qu'elles soient là.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { if (!scene && signalerPret) signalerPret(); });
  }
})();
