/* =============================================================================
   LE CURSEUR
   À la souris, un petit cercle de verre remplace la flèche. Il suit le
   pointeur en glissant à peine derrière lui. Sur un lien de l'en-tête ou un
   bouton, il fond sur lui et l'entoure d'une plaque de verre à sa mesure, qui
   suit un peu le geste, comme aimantée ; sur un bouton déjà en verre, il s'y
   pose pile. Il reprend sa forme en repartant.

   Rien ne change au doigt ni au stylet, ni si le visiteur demande moins de
   mouvement : la flèche habituelle reste. Dans un champ de texte, le cercle
   s'efface devant la barre d'écriture.

   La forme se calcule à chaque image depuis la souris et la cible, mesurée à
   l'écran : un bouton qui bouge ou qui grandit, la plaque le suit.
   ============================================================================= */

window.Curseur = (function () {
  'use strict';

  /* --- RÉGLAGES ---
     TAILLE  le diamètre du cercle, en pixels
     SUITE   la vitesse à laquelle il rattrape le pointeur : 1, collé ; plus
             petit, il traîne derrière
     ECART   le jeu laissé autour d'une cible, en pixels (largeur, hauteur)
     AIMANT  la part du geste que la plaque suit quand elle entoure une cible
     GROSSI  sur un lien trop grand pour être entouré, le cercle grossit
     MAX     au-delà de cette taille (largeur, hauteur), une cible est trop
             grande pour être entourée
     CIBLES  ce qu'il vient entourer
     POINT   sa taille sur un bloc marqué `data-curseur-bloc` (la colonne des
             réseaux) : un petit point plein, qui touche l'icône visée     */
  const TAILLE = 26;
  const SUITE = 0.4;
  const ECART = [14, 8];
  const AIMANT = 0.14;
  const GROSSI = 1.7;
  const MAX = [440, 96];
  const POINT = 9;
  // `.entete-actions` : les liens du menu, où qu'ils soient — dans l'en-tête,
  // dans la vue de l'accueil ou dans la pilule du ruban
  const CIBLES = '.entete a, .entete button, .entete-actions a, .entete-actions button, .jauge-retour, .bouton-pilule, .outil-logo, .pratique-fleche, .contact-mail, .contact-reseaux a, a .gerbe-bulle';
  const LIENS = 'a, button, label';
  const CHAMPS = 'input, textarea, select, [contenteditable]';

  function construire(opts) {
    if (opts.calme || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const el = document.createElement('div');
    el.className = 'curseur verre';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    document.documentElement.classList.add('curseur-verre');

    const souris = { x: 0, y: 0 };
    const vu = { x: 0, y: 0, l: TAILLE, h: TAILLE };   // ce qui est dessiné
    let cible = null, lien = false, appui = false, point = false;

    // ce qu'il y a sous le pointeur : une cible, un lien, un champ, ou rien
    function viser(t) {
      const champ = !!(t && t.closest && t.closest(CHAMPS));
      point = !champ && !!(t && t.closest && t.closest('[data-curseur-bloc]'));
      cible = (!champ && !point && t && t.closest && t.closest(CIBLES)) || null;
      lien = !champ && !point && !cible && !!(t && t.closest && t.closest(LIENS));
      el.classList.toggle('sur-bloc', point);
      el.classList.toggle('sur-champ', champ);
      el.classList.toggle('sur-cible', !!cible);
      // sur un logo d'outil, le verre prend un peu de la couleur de sa marque
      const outil = !!(cible && cible.matches('.outil-logo'));
      el.classList.toggle('sur-outil', outil);
      if (outil) el.style.setProperty('--teinte-cible', getComputedStyle(cible).getPropertyValue('--couleur').trim() || 'transparent');
      el.classList.toggle('sur-lien', lien);
    }

    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      souris.x = e.clientX; souris.y = e.clientY;
      // à sa première apparition, il naît sous le pointeur au lieu d'y glisser
      if (!el.classList.contains('visible')) {
        vu.x = souris.x; vu.y = souris.y;
        el.classList.add('visible');
      }
      viser(e.target);
      lancer();
    }, { passive: true });

    // la page défile sous un pointeur immobile : ce qu'il vise change
    addEventListener('scroll', () => {
      if (!el.classList.contains('visible')) return;
      viser(document.elementFromPoint(souris.x, souris.y));
      lancer();
    }, { passive: true });

    addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { appui = true; lancer(); } });
    addEventListener('pointerup', () => { appui = false; lancer(); });
    // hors de la fenêtre, il n'a plus rien à suivre
    document.documentElement.addEventListener('mouseleave', () => el.classList.remove('visible'));
    addEventListener('blur', () => el.classList.remove('visible'));

    let enMarche = false, avant = 0;
    function lancer() {
      if (enMarche) return;
      enMarche = true;
      avant = performance.now();
      requestAnimationFrame(image);
    }

    function image(maintenant) {
      // la même allure à 60 comme à 120 images par seconde
      const k = 1 - Math.pow(1 - SUITE, Math.min(64, maintenant - avant) / 16.7);
      avant = maintenant;

      let x = souris.x, y = souris.y, l = TAILLE, h = TAILLE;
      const b = cible && cible.isConnected ? cible.getBoundingClientRect() : null;
      if (point) {
        l = h = POINT;
      } else if (b && b.width <= MAX[0] && b.height <= MAX[1]) {
        // Une plaque à la mesure de la cible, un peu aimantée par le geste.
        // Sur un bouton déjà en verre, elle se pose pile, sans jeu ni aimant :
        // décalée, elle doublerait son contour.
        const pile = cible.classList.contains('verre');
        const jeu = pile ? [0, 0] : ECART;
        const aimant = pile ? 0 : AIMANT;
        l = b.width + jeu[0] * 2;
        h = b.height + jeu[1] * 2;
        const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        x = cx + (souris.x - cx) * aimant;
        y = cy + (souris.y - cy) * aimant;
      } else if (b || lien) {
        l = h = TAILLE * GROSSI;
      }
      if (appui) { l *= 0.88; h *= 0.88; }

      vu.x += (x - vu.x) * k; vu.y += (y - vu.y) * k;
      vu.l += (l - vu.l) * k; vu.h += (h - vu.h) * k;
      el.style.width = vu.l.toFixed(2) + 'px';
      el.style.height = vu.h.toFixed(2) + 'px';
      el.style.transform = 'translate3d(' + (vu.x - vu.l / 2).toFixed(2) + 'px,' +
                           (vu.y - vu.h / 2).toFixed(2) + 'px,0)';

      const reste = Math.abs(x - vu.x) + Math.abs(y - vu.y) + Math.abs(l - vu.l) + Math.abs(h - vu.h);
      if (reste > 0.1) requestAnimationFrame(image);
      else enMarche = false;
    }
  }

  return { construire };
})();
