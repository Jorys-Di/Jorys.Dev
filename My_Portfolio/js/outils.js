/* =============================================================================
   LES OUTILS
   La vitrine, d'après « Visual Archive » de prathamfolio.com : un grand titre
   pâle reste au milieu de l'écran, et les cartes des outils montent devant
   lui. Chacune a sa voie, sa taille et sa vitesse ; elle est floue quand elle
   entre et quand elle sort, nette au centre, et s'incline un peu en passant,
   comme si elle tournait autour du titre.

   Rien n'est joué sur une minuterie : à chaque image, on mesure où en est
   chaque carte dans sa traversée de l'écran (--p, de 0 en bas à 1 en haut),
   et le CSS en tire le reste.
   ============================================================================= */

window.Outils = (function () {
  'use strict';

  /* --- RÉGLAGES ---
     PAS          l'écart vertical entre deux cartes, en hauteur d'écran
     ENTREE       le vide avant la première carte : le titre arrive seul
     Les voies (où tombe chaque carte, sa largeur, sa vitesse, son
     inclinaison) sont dans VOIES, juste dessous : on les reprend dans l'ordre,
     et on recommence au début quand il y a plus d'outils que de voies.      */
  const PAS = 0.34;
  const ENTREE = 0.55;
  const SEUIL_ETROIT = 760;    // en dessous, deux voies au lieu de quatre

  // x : le bord gauche, en % de la largeur · l : la largeur relative
  // v : la vitesse en plus du défilement · r : l'inclinaison au passage
  const VOIES = [
    { x: 8,  l: 1.00, v: 0, r: -6 },
    { x: 60, l: 1.15, v: 2, r: 5 },
    { x: 33, l: 0.85, v: 1, r: 4 },
    { x: 78, l: 0.95, v: 3, r: -5 },
    { x: 18, l: 1.10, v: 2, r: 3 },
    { x: 50, l: 0.90, v: 0, r: -4 }
  ];
  const VOIES_ETROIT = [
    { x: 4,  l: 1.00, v: 0, r: -5 },
    { x: 50, l: 1.00, v: 2, r: 5 },
    { x: 12, l: 0.90, v: 1, r: 4 },
    { x: 46, l: 1.05, v: 3, r: -4 }
  ];

  let etat = null;

  /* ---- Couleurs -----------------------------------------------------------
     Une couleur de marque n'est pas faite pour un fond en particulier : le
     jaune de JavaScript disparaît sur du gris clair, le bleu nuit de Cinema 4D
     sur du noir. On la pousse vers le blanc ou vers le noir juste assez pour
     qu'elle décolle du fond, sans la rendre méconnaissable.                   */

  function versRVB(hex) {
    const n = parseInt(String(hex).replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function versHex(c) {
    return '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v)))
      .toString(16).padStart(2, '0')).join('');
  }
  function clarte(c) {
    const l = c.map((v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
  }
  function ecart(a, b) {
    const la = clarte(a), lb = clarte(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  const melange = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  function lisible(hex, fond) {
    const cible = clarte(fond) > 0.38 ? [12, 13, 17] : [255, 255, 255];
    let c = versRVB(hex);
    for (let i = 0; i < 16 && ecart(c, fond) < 2.7; i++) c = melange(c, cible, 0.09);
    return versHex(c);
  }

  // le fond réel : la moyenne des deux teintes du cyclo
  function fondActuel() {
    const style = getComputedStyle(document.documentElement);
    const haut = versRVB(style.getPropertyValue('--cyclo-haut').trim() || '#b7b8bf');
    const bas = versRVB(style.getPropertyValue('--cyclo-bas').trim() || '#e6e6ea');
    return melange(haut, bas, 0.5);
  }

  /* ---- Construction ------------------------------------------------------- */

  // Le vrai logo de l'outil, en couleurs. Son nom est écrit juste à côté : pour
  // qui lit la page sans la voir, l'image n'ajoute rien.
  function symbole(chemin) {
    const img = document.createElement('img');
    img.className = 'vitrine-symbole';
    img.src = chemin;
    img.alt = '';
    img.draggable = false;
    return img;
  }

  function construire(opts) {
    const S = opts.S;
    const bloc = (S && S.outils) || {};
    const outils = (bloc.liste || []).filter((o) => o && o.nom && o.vitrine !== false);

    const vitrine = document.getElementById('vitrine');
    const cartesEl = document.getElementById('vitrine-cartes');
    const titreEl = document.getElementById('vitrine-titre');
    if (!vitrine || !cartesEl || !outils.length) return;

    // le titre, une ligne par morceau séparé d'un « / »
    String(bloc.titre || 'outils').split('/').forEach((ligne) => {
      const span = document.createElement('span');
      span.textContent = ligne.trim();
      titreEl.appendChild(span);
    });

    const cartes = outils.map((o) => {
      const li = document.createElement('li');
      li.className = 'vitrine-carte';
      li.dataset.couleur = o.couleur || '#888888';

      const logo = o.symbole ? symbole(o.symbole) : opts.logoOutil(o.nom, 'vitrine-logo');
      const nom = document.createElement('h3');
      nom.className = 'vitrine-nom';
      nom.textContent = o.nom;
      li.append(logo, nom);
      if (o.famille) {
        const famille = document.createElement('p');
        famille.className = 'vitrine-famille';
        famille.textContent = o.famille;
        li.appendChild(famille);
      }
      if (o.texte) {
        const texte = document.createElement('p');
        texte.className = 'vitrine-texte';
        texte.textContent = o.texte;
        li.appendChild(texte);
      }
      cartesEl.appendChild(li);
      // chaque carte balance à son rythme
      const vivant = window.Vivant.creer(cartesEl.children.length * 1.7);
      window.Vivant.suivrePointeur(li, vivant);
      return { li, haut: 0, hauteur: 0, p: 0.5, vivant };
    });

    etat = { vitrine, cartes, calme: opts.calme };
    vitrine.style.setProperty('--n', cartes.length);

    mesurer();
    if (etat.calme) {
      // pas de traversée : chaque carte se tient nette, à sa place
      cartes.forEach((c) => c.li.style.setProperty('--p', '0.5'));
      addEventListener('resize', mesurer);
      return;
    }
    suivre();
    addEventListener('scroll', planifier, { passive: true });
    addEventListener('resize', planifierMesure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(planifierMesure);
    faireVivre();
  }

  /* ---- Le geste du formulaire ------------------------------------------------
     Le même que lui (js/vivant.js). La boucle ne tourne que si la vitrine
     est à l'écran, et seules les cartes en pleine traversée y prennent part.    */
  function faireVivre() {
    const depart = performance.now();
    let dernier = depart;
    let boucle = 0;

    function image(maintenant) {
      boucle = requestAnimationFrame(image);
      const dt = Math.min((maintenant - dernier) / 1000, 0.05);
      dernier = maintenant;
      const t = (maintenant - depart) / 1000;
      etat.cartes.forEach((c) => {
        if (c.p <= 0 || c.p >= 1) return;
        const pose = window.Vivant.avancer(c.vivant, dt, t, false);
        const st = c.li.style;
        st.setProperty('--rx', pose.rx.toFixed(2) + 'deg');
        st.setProperty('--ry', pose.ry.toFixed(2) + 'deg');
        st.setProperty('--z', pose.z.toFixed(1) + 'px');
      });
    }

    new IntersectionObserver((entrees) => {
      const vue = entrees.some((e) => e.isIntersecting);
      if (vue && !boucle) {
        dernier = performance.now();
        boucle = requestAnimationFrame(image);
      } else if (!vue && boucle) {
        cancelAnimationFrame(boucle);
        boucle = 0;
      }
    }).observe(etat.vitrine);
  }

  /* ---- Mesures et défilement ---------------------------------------------- */

  // Chaque carte prend sa voie ; sa place verticale vient de son rang. Sa
  // position de base est relevée ici, une fois : la mesurer à chaque image
  // inclurait le glissement qu'on lui donne, et elle se poursuivrait.
  function mesurer() {
    if (!etat) return;
    const voies = innerWidth < SEUIL_ETROIT ? VOIES_ETROIT : VOIES;
    etat.vitrine.style.setProperty('--pas', PAS);
    etat.vitrine.style.setProperty('--entree', ENTREE);
    etat.cartes.forEach((c, i) => {
      const voie = voies[i % voies.length];
      const st = c.li.style;
      st.setProperty('--i', i);
      st.setProperty('--x', voie.x);
      st.setProperty('--l', voie.l);
      st.setProperty('--v', voie.v);
      st.setProperty('--r', voie.r);
    });
    etat.cartes.forEach((c) => {
      c.haut = c.li.offsetTop;
      c.hauteur = c.li.offsetHeight;
    });
  }

  let attendu = false;
  function planifier() {
    if (attendu) return;
    attendu = true;
    requestAnimationFrame(() => { attendu = false; suivre(); });
  }
  let attenduMesure = false;
  function planifierMesure() {
    if (attenduMesure) return;
    attenduMesure = true;
    requestAnimationFrame(() => { attenduMesure = false; mesurer(); suivre(); });
  }

  function suivre() {
    if (!etat) return;
    const haut = etat.vitrine.getBoundingClientRect().top;
    // la vitrine entière hors de l'écran : rien à recalculer
    if (haut > innerHeight || haut + etat.vitrine.offsetHeight < 0) return;
    etat.cartes.forEach((c) => {
      const p = (innerHeight - (haut + c.haut)) / (innerHeight + c.hauteur);
      const v = Math.max(0, Math.min(1, p)).toFixed(4);
      c.p = Number(v);
      if (c.li.style.getPropertyValue('--p') !== v) c.li.style.setProperty('--p', v);
    });
  }

  // une couleur de marque, rendue lisible sur le fond du moment — les logos
  // des métiers, des travaux et de la vitrine s'en servent
  const teinte = (hex) => lisible(hex || '#888888', fondActuel());

  return { construire, teinte };
})();
