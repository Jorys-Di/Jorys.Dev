/* =============================================================================
   LES TRAVAUX
   Une pièce par écran. La page se retient sur la section et les pièces passent
   à l'horizontale : chacune arrive par la droite, se tient devant, puis
   s'efface par la gauche. La dernière passée, la page repart.

   Même mécanique que les outils : la scène est plus haute que l'écran, le
   panneau y reste collé, et c'est le scroll réel qui déplace le rail. Aucun
   événement de molette n'est intercepté.

   La pièce qui se tient devant reçoit `.en-face` : c'est ce qui fait paraître
   ses logos. Sous le seuil, toutes l'ont d'office.

   Chaque pièce entre en scène (`.en-vie`) : `--p` va de 0 à 1 et le CSS en
   tire tout le reste (« Une pièce qui entre en scène »). Sur le rail, une
   pièce entre deux fois : avec la section, qui monte dans l'écran, puis en
   glissant de la droite — `--p` est le moins avancé des deux. Empilées, elle
   entre quand son haut monte du bas de l'écran jusqu'à ENTREE de sa hauteur.
   Rien n'est joué sur un minuteur, et tout repart quand on revient.
   ============================================================================= */

window.Travaux = (function () {
  'use strict';

  const SEUIL_RAIL = 1000;   // en dessous, les pièces s'empilent
  const ENTREE = 0.8;        // la part de l'écran sur laquelle une pièce entre en scène
  const SUITE = 0.11;        // à quelle vitesse l'entrée rattrape le défilement (part par image) : le lissage

  let etat = null;

  function construire(opts) {
    const calme = opts.calme;
    const scene = document.getElementById('travaux-scene');
    const rail = document.getElementById('travaux-grille');
    const panneau = document.querySelector('.travaux-collee');
    const jauge = document.getElementById('travaux-jauge');
    const numero = document.getElementById('travaux-numero');
    const total = document.getElementById('travaux-total');
    if (!scene || !rail || !rail.children.length) return;

    const diapos = Array.from(rail.children);
    // la carte de fin n'est pas un projet : elle ne compte pas
    const pieces = diapos.filter((d) => !d.classList.contains('travail-suite')).length;
    if (total) total.textContent = String(pieces).padStart(2, '0');

    etat = { scene, rail, panneau, jauge, numero, diapos, pieces, places: [],
             face: null, course: 0, rail_actif: false, calme };

    mesurer();
    addEventListener('resize', planifierMesure, { passive: true });
    addEventListener('scroll', planifier, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { mesurer(); suivre(); });
    }
    planifier();
  }

  function mesurer() {
    if (!etat) return;
    const actif = !etat.calme && innerWidth >= SEUIL_RAIL;
    etat.rail_actif = actif;
    etat.scene.classList.toggle('en-rail', actif);
    // sur le rail comme empilées, les pièces entrent en scène
    etat.vie = !etat.calme;
    etat.scene.classList.toggle('en-vie', etat.vie);

    if (!actif) {
      etat.rail.style.transform = '';
      etat.scene.style.removeProperty('--course');
      etat.course = 0;
      mettreEnFace(-1);
      return;
    }
    // ce qui dépasse du panneau, c'est exactement ce qu'il reste à parcourir
    etat.course = Math.max(0, etat.rail.scrollWidth - etat.panneau.clientWidth);
    etat.scene.style.setProperty('--course', etat.course + 'px');
    // où chaque pièce se tient quand elle est devant : son bord gauche dans le
    // rail, borné par la course (la dernière ne peut pas aller plus loin)
    etat.places = etat.diapos.map((d) => Math.min(d.offsetLeft, etat.course));
    if (etat.course <= 0) {
      etat.scene.classList.remove('en-rail');
      etat.rail_actif = false;
      etat.rail.style.transform = '';
      mettreEnFace(-1);
    }
  }

  // -1 : toutes devant, c'est le cas des pièces empilées
  function mettreEnFace(rang) {
    if (rang === etat.face) return;
    etat.face = rang;
    etat.diapos.forEach((d, i) => d.classList.toggle('en-face', rang < 0 || i === rang));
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

  // Chaque pièce reçoit `--p`, son entrée en scène (0 à 1). `x` : ce que le
  // rail a déjà glissé (sur le rail seulement).
  const borne = (v) => Math.max(0, Math.min(1, v));
  function animer(x) {
    const h = innerHeight;
    if (etat.rail_actif) {
      // la section qui monte dans l'écran, puis la pièce qui glisse de la droite
      const vertical = borne((h - etat.scene.getBoundingClientRect().top) / (h * ENTREE));
      const l = etat.panneau.clientWidth;
      etat.diapos.forEach((d) => {
        // son bord gauche dans le panneau ; elle est entrée quand ENTREE de sa
        // largeur est à l'écran (« voir plus » est moins large qu'un écran)
        const gauche = d.offsetLeft - x;
        poser(d, Math.min(vertical, borne((l - gauche) / (Math.min(l, d.offsetWidth) * ENTREE))));
      });
      return;
    }
    etat.diapos.forEach((d) => poser(d, borne((h - d.getBoundingClientRect().top) / (h * ENTREE))));
  }
  // `poser` fixe la visée ; une boucle d'images en rapproche la valeur affichée,
  // en douceur : l'entrée glisse derrière le défilement au lieu de le suivre
  // au pixel près. Elle s'arrête dès que tout est arrivé.
  const vise = new Map(), vu = new Map();
  let boucle = 0, avant = 0;
  function poser(d, p) {
    vise.set(d, p);
    if (!vu.has(d)) { vu.set(d, p); ecrire(d, p); }
    if (!boucle) { avant = performance.now(); boucle = requestAnimationFrame(lisser); }
  }
  function ecrire(d, p) {
    const ecrit = p.toFixed(3);
    if (d.style.getPropertyValue('--p') !== ecrit) d.style.setProperty('--p', ecrit);
  }
  function lisser(t) {
    const pas = Math.min(4, (t - avant) / 16.7);
    avant = t;
    let encore = false;
    vise.forEach((cible, d) => {
      let v = vu.get(d);
      v += (cible - v) * Math.min(1, SUITE * pas);
      if (Math.abs(cible - v) < 0.0015) v = cible; else encore = true;
      vu.set(d, v);
      ecrire(d, v);
    });
    boucle = encore ? requestAnimationFrame(lisser) : 0;
  }

  function suivre() {
    if (!etat) return;
    if (!etat.rail_actif || etat.course <= 0) { if (etat.vie) animer(0); return; }
    const r = etat.scene.getBoundingClientRect();
    const total = etat.scene.offsetHeight - innerHeight;
    const p = total > 0 ? Math.max(0, Math.min(1, -r.top / total)) : 0;
    const x = etat.course * p;
    etat.rail.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
    if (etat.vie) animer(x);
    if (etat.jauge) etat.jauge.style.setProperty('--avance', p);

    // la pièce devant, c'est celle dont la place est la plus proche
    let proche = 0;
    etat.places.forEach((place, i) => {
      if (Math.abs(place - x) < Math.abs(etat.places[proche] - x)) proche = i;
    });
    mettreEnFace(proche);

    if (etat.numero) {
      const rang = Math.min(etat.pieces, proche + 1);
      const ecrit = String(rang).padStart(2, '0');
      if (etat.numero.textContent !== ecrit) etat.numero.textContent = ecrit;
    }
  }

  return { construire };
})();
