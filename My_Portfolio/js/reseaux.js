/* =============================================================================
   LES RÉSEAUX
   D'après moncy.dev : une colonne d'icônes nues, en bas à droite de l'accueil,
   qui s'efface avec lui. Au survol, une bulle de verre givré vient les
   prendre (chez lui, c'est son curseur qui s'étire en gélule) ; le curseur,
   lui, se fait petit point de la couleur du texte (js/curseur.js, attribut
   `data-curseur-bloc`). L'icône sous le pointeur le suit, comme aimantée,
   puis revient au centre quand il s'en va.

   L'aimant ne suit pas le doigt, et rien ne bouge si le visiteur demande moins de
   mouvement. Au doigt, l'icône prend l'effet du survol dès qu'on la touche.

   LA GERBE, à côté du formulaire de contact : les logos jaillissent de derrière
   le formulaire quand la section arrive à l'écran, et rejaillissent si on y
   revient. Ils flottent ensuite à peine. Au survol, la bulle suit le pointeur,
   gonfle, se remplit de la couleur du réseau, et ses voisines s'écartent du
   regard. Un appui ouvre le compte dans un nouvel onglet.
   ============================================================================= */

window.Reseaux = (function () {
  'use strict';

  /* --- RÉGLAGES ---
     MARGE  le bord de chaque case où l'icône cesse de suivre et revient au
            centre, en part de sa largeur (chez Moncy : 10 px sur 50)
     SUITE  la vitesse à laquelle elle rattrape le pointeur (chez Moncy : 0.1) */
  const MARGE = 0.2;
  const SUITE = 0.1;

  /* --- RÉGLAGES DE LA GERBE (le reste : css/styles.css, chercher `La gerbe`) ---
     TRAVERS  où chaque bulle se tient en travers de la gerbe, de 0 à 1
     PENCHE   l'inclinaison de chaque bulle, en degrés
     SEUIL    la part de la gerbe visible à l'écran pour qu'elle jaillisse
     APPUI    au doigt, le temps laissé pour voir l'icône se remplir avant que le
              lien s'ouvre, en millisecondes. `0` : il s'ouvre aussitôt.        */
  const TRAVERS = [0.3, 0.7, 0.36, 0.66, 0.26, 0.74];
  const PENCHE = [-8, 7, -5, 9, -7, 6];
  const SEUIL = 0.35;
  const APPUI = 260;

  function construire(opts) {
    const tous = ((opts.S && opts.S.identite && opts.S.identite.reseaux) || [])
      .filter((r) => r && r.nom);
    gerbe(tous, opts.calme);

    const hote = document.getElementById('reseaux');
    const liste = tous.filter((r) => r.url);
    if (!hote || !liste.length) return;

    // la bulle de verre, derrière les icônes, qui paraît au survol
    const bulle = document.createElement('span');
    bulle.className = 'reseaux-bulle verre';
    bulle.setAttribute('aria-hidden', 'true');
    hote.appendChild(bulle);

    liste.forEach((r) => {
      const place = document.createElement('span');
      place.className = 'reseau';
      const lien = document.createElement('a');
      lien.className = 'reseau-lien';
      lien.href = r.url; lien.target = '_blank'; lien.rel = 'noopener';
      lien.setAttribute('aria-label', r.nom);
      lien.appendChild(logoDe(r));
      place.appendChild(lien);
      hote.appendChild(place);
      if (!opts.calme) aimanter(place, lien);
      reagirAuDoigt(lien);
    });
    hote.hidden = false;
  }

  function logoDe(r) {
    const logo = document.createElement('span');
    logo.className = 'reseau-logo';
    logo.setAttribute('aria-hidden', 'true');
    if (r.logo) {
      logo.style.setProperty('--logo', 'url("' + new URL(r.logo, document.baseURI).href + '")');
    } else {
      logo.classList.add('reseau-logo-texte');
      logo.textContent = r.nom.charAt(0);
    }
    return logo;
  }

  function bulleDeGerbe(r, rang, total, calme) {
    const lien = document.createElement(r.url ? 'a' : 'span');
    lien.className = 'gerbe-lien';
    if (r.url) {
      lien.href = r.url; lien.target = '_blank'; lien.rel = 'noopener';
      lien.setAttribute('aria-label', r.nom);
    } else {
      lien.setAttribute('aria-hidden', 'true');   // pas encore d'adresse : éteint
    }
    lien.style.setProperty('--rang', rang);
    lien.style.setProperty('--le-long', ((rang + 0.5) / total).toFixed(3));
    lien.style.setProperty('--en-travers', TRAVERS[rang % TRAVERS.length]);
    lien.style.setProperty('--penche', PENCHE[rang % PENCHE.length] + 'deg');
    if (r.couleur) {
      lien.style.setProperty('--marque', r.couleur);
      lien.style.setProperty('--marque-encre', '#fff');
    }
    const flotte = document.createElement('span');
    flotte.className = 'gerbe-flotte';
    const bulle = document.createElement('span');
    bulle.className = 'gerbe-bulle verre';
    bulle.appendChild(logoDe(r));
    flotte.appendChild(bulle);
    lien.appendChild(flotte);
    if (r.url && !calme) aimanter(lien, bulle);
    if (r.url) reagirAuDoigt(lien);
    return lien;
  }

  function gerbe(liste, calme) {
    const hote = document.getElementById('contact-gerbe');
    if (!hote) return;
    if (!liste.length) { hote.remove(); return; }
    liste.forEach((r, rang) => hote.appendChild(bulleDeGerbe(r, rang, liste.length, calme)));
    if (calme || !('IntersectionObserver' in window)) { hote.classList.add('sortie'); return; }
    // Elle rentre une fois tout à fait sortie de l'écran, pour rejaillir au retour.
    new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= SEUIL) hote.classList.add('sortie');
      else if (e.intersectionRatio === 0) hote.classList.remove('sortie');
    }, { threshold: [0, SEUIL] }).observe(hote);
  }

  // Un écran tactile n'a pas de survol : `appuye` en tient lieu, tant que le doigt
  // est posé. Sur un appui franc, le lien attend un instant, pour que l'icône ait le
  // temps de se remplir. La souris et le clavier ne passent pas par ici.
  function reagirAuDoigt(lien) {
    let duDoigt = false;
    let retrait = 0;
    const retirer = () => lien.classList.remove('appuye');

    lien.addEventListener('pointerdown', (e) => {
      duDoigt = e.pointerType !== 'mouse';
      if (!duDoigt) return;
      clearTimeout(retrait);
      lien.classList.add('appuye');
    });
    lien.addEventListener('pointerup', () => {
      if (duDoigt) retrait = setTimeout(retirer, APPUI * 2);
    });
    // la page a pris le geste pour défiler : ce n'était pas un appui
    lien.addEventListener('pointercancel', () => { duDoigt = false; retirer(); });
    lien.addEventListener('click', (e) => {
      if (!duDoigt) return;
      duDoigt = false;
      e.preventDefault();
      setTimeout(() => ouvrir(lien.href), APPUI);
    });
  }

  // Si le navigateur refuse le nouvel onglet, le lien s'ouvre ici : il doit mener au
  // compte quoi qu'il arrive.
  function ouvrir(url) {
    const onglet = window.open(url, '_blank');
    if (onglet) onglet.opener = null;
    else location.href = url;
  }

  // L'icône vise le pointeur tant qu'il est au cœur de sa case, son centre
  // sinon, et s'en rapproche un peu à chaque image.
  function aimanter(place, lien) {
    const vu = { x: 0, y: 0 }, but = { x: 0, y: 0 };
    let enMarche = false, avant = 0;

    function image(maintenant) {
      const k = 1 - Math.pow(1 - SUITE, Math.min(64, maintenant - avant) / 16.7);
      avant = maintenant;
      vu.x += (but.x - vu.x) * k;
      vu.y += (but.y - vu.y) * k;
      lien.style.setProperty('--dx', vu.x.toFixed(2) + 'px');
      lien.style.setProperty('--dy', vu.y.toFixed(2) + 'px');
      if (Math.abs(but.x - vu.x) + Math.abs(but.y - vu.y) > 0.05) requestAnimationFrame(image);
      else enMarche = false;
    }
    function lancer() {
      if (enMarche) return;
      enMarche = true;
      avant = performance.now();
      requestAnimationFrame(image);
    }

    place.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const b = place.getBoundingClientRect();
      const x = e.clientX - b.left, y = e.clientY - b.top;
      const m = b.width * MARGE;
      const auCoeur = x > m && x < b.width - m && y > m && y < b.height - m;
      but.x = auCoeur ? x - b.width / 2 : 0;
      but.y = auCoeur ? y - b.height / 2 : 0;
      lancer();
    });
    place.addEventListener('pointerleave', () => { but.x = 0; but.y = 0; lancer(); });
  }

  return { construire };
})();
