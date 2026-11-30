/* =============================================================================
   LE PIED DE PAGE
   Le grand nom, d'après la fin des pages d'Adobe Labs (labs.adobe.com) : il
   monte par le bas de l'écran sur les derniers pixels du défilement. Il était
   descendu de la moitié de sa hauteur, et il est en place quand on touche le
   fond de la page.

   Ses lettres fuient ensuite le pointeur comme celles du labo : c'est la même
   physique (`Labo.fuir`). Si le visiteur demande moins de mouvement, le nom
   reste posé, immobile.
   ============================================================================= */

window.Pied = (function () {
  'use strict';

  /* --- RÉGLAGES ---
     MONTEE     de combien le nom est descendu au départ, en part de sa hauteur
                (0.5 : la moitié, comme chez Adobe)
     SUITE      la vitesse à laquelle il rattrape le défilement (part par image)
     PORTEE_EM  la portée du pointeur, en taille de lettre
     ETROIT     sous cette largeur d'écran (px), le nom passe sur deux lignes */
  const MONTEE = 0.5;
  const SUITE = 0.2;
  const PORTEE_EM = 1.1;
  const ETROIT = 700;
  const MESURE_PX = 100;   // la taille d'essai, pour mesurer le nom avant de l'ajuster

  // Le nom en lettres, mot par mot : chaque lettre est une `Labo.lettre`.
  function ecrire(cadre, nom) {
    const lettres = [];
    nom.split(/\s+/).filter(Boolean).forEach((mot) => {
      const bloc = document.createElement('span');
      bloc.className = 'pied-mot';
      Array.from(mot).forEach((signe) => {
        const el = document.createElement('span');
        el.textContent = signe;
        bloc.appendChild(el);
        lettres.push(window.Labo.lettre(el));
      });
      cadre.appendChild(bloc);
    });
    return lettres;
  }

  // Le nom prend toute la largeur de l'écran : on le mesure à une taille
  // d'essai, puis on le met à l'échelle. Sur un écran étroit, un mot par ligne,
  // et c'est le plus long qui donne la taille.
  function ajuster(cadre) {
    const deuxLignes = innerWidth < ETROIT;
    cadre.classList.toggle('deux-lignes', deuxLignes);
    cadre.style.fontSize = MESURE_PX + 'px';
    const mots = Array.from(cadre.children);
    const largeurs = mots.map((m) => m.offsetWidth);
    const ecart = parseFloat(getComputedStyle(cadre).columnGap) || 0;
    const besoin = deuxLignes
      ? Math.max(...largeurs)
      : largeurs.reduce((a, b) => a + b, 0) + ecart * (mots.length - 1);
    const taille = besoin > 0 ? MESURE_PX * document.documentElement.clientWidth / besoin : MESURE_PX;
    cadre.style.fontSize = taille.toFixed(2) + 'px';
    return taille;
  }

  function construire({ nom, calme }) {
    const pied = document.getElementById('pied');
    const cadre = document.getElementById('pied-grand');
    if (!pied || !cadre || !nom || !window.Labo) return;

    const lettres = ecrire(cadre, nom);
    let taille = ajuster(cadre);
    const reajuster = () => { taille = ajuster(cadre); };
    addEventListener('resize', reajuster);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(reajuster);
    if (calme) return;

    const pointeur = window.Labo.suivrePointeur(pied, cadre);
    let descente = 1;   // 1 : descendu de MONTEE ; 0 : en place
    cadre.style.transform = `translate3d(0, ${MONTEE * 100}%, 0)`;

    // Ce qu'il reste à défiler avant le fond de la page (le pied est en bas),
    // ramené à la hauteur du nom : il monte sur les derniers pixels.
    function descenteVisee() {
      const reste = pied.getBoundingClientRect().bottom - innerHeight;
      return Math.max(0, Math.min(1, reste / (cadre.offsetHeight || 1)));
    }

    window.Labo.tantQueVisible(pied, (t, pas) => {
      const visee = descenteVisee();
      if (visee >= 1 && descente >= 1 && !pointeur.actif) return;
      descente += (visee - descente) * Math.min(1, SUITE * pas);
      if (Math.abs(visee - descente) < 0.001) descente = visee;
      cadre.style.transform = `translate3d(0, ${(descente * MONTEE * 100).toFixed(2)}%, 0)`;
      window.Labo.fuir(lettres, pointeur, taille * PORTEE_EM, pas);
    });
  }

  return { construire };
})();
