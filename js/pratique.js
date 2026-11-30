/* =============================================================================
   CE QUE JE FAIS
   La pile de cartes de l'accueil d'Aquilas : une carte par métier. On jette
   celle du dessus d'un geste, d'un côté ou de l'autre (à droite quand c'est
   la flèche qui la jette) ; elle file, puis revient se ranger derrière la
   suivante — la pile tourne sans fin. La flèche « précédent » ramène par la
   gauche la carte rangée tout au fond. Relâchée trop tôt, une carte revient
   en rebondissant.

   La page se retient sur la section et c'est le défilement qui mène : chaque
   pas fait passer une carte, et remonter les ramène. Un geste ou une flèche
   fait défiler la page jusqu'au métier visé, si bien que la pile et le
   défilement ne se contredisent jamais. Si la section ne tient pas dans
   l'écran, ou si le visiteur demande moins de mouvement, rien n'est retenu :
   seuls les gestes et les flèches font passer les cartes.

   Une carte se pose toujours à sa place, où que le défilement s'arrête. Entre
   deux cartes, c'est la pile entière qui répond : elle se rassemble quand on
   arrive, et penche selon la vitesse du défilement, puis revient droite.

   À gauche, le texte du métier change au même instant que la carte : celui
   qui part monte et s'efface, le nouveau monte de dessous.

   Tant qu'on n'a pas touché la pile, la carte du dessus esquisse le geste de
   temps en temps, pour montrer qu'elle se jette.
   ============================================================================= */

window.Pratique = (function () {
  'use strict';

  /* --- RÉGLAGES ---
     JETE       la part de la largeur d'une carte au-delà de laquelle un geste
                la jette ; plus court, elle revient
     ELAN       la vitesse (px/ms) qui la jette quelle que soit la distance
     ENVOL      combien de temps une carte jetée file avant de revenir se
                ranger derrière la pile, en millisecondes
     INVITE     le délai avant la première invitation, puis entre deux, en ms
     CALME_AVANT_INVITE  le temps sans défilement qu'il faut avant d'inviter, en
                ms : on ne présente pas une carte à quelqu'un qui passe
     PENTE      la vitesse de départ de la courbe du jet (celle de
                [data-place="parti"] dans le CSS) : sert à faire partir la
                carte lancée à la vitesse exacte du geste, sans à-coup
     PAS        le défilement que prend une carte, en hauteur d'écran
     POSE       où la page s'arrête dans ce pas après un geste ou une flèche :
                assez loin du bord pour qu'un petit coup de molette ne fasse
                pas revenir la carte d'avant
     VISEE      le temps laissé à la page pour arriver au métier visé, en ms
     MARGE      de combien (en pas) il faut dépasser un bord pour changer de
                carte : un doigt qui tremble sur le bord n'en fait pas repasser
     BALANCE_*  la pile qui penche : la vitesse de défilement (px/s) qui la penche
                au maximum, son décalage (%), son angle (deg), et la vitesse à
                laquelle elle réagit
     ARRIVEE_*  la pile quand la section entre par le bas : plus bas (%), un peu
                tournée (deg), un peu plus petite ; elle se rassemble en montant */
  const PAS = 0.7;
  const POSE = 0.15;
  const VISEE = 1800;
  const MARGE = 0.06;
  const BALANCE_VITESSE = 2600;
  const BALANCE_X = 2.2, BALANCE_Y = -1.6, BALANCE_R = 1.4;
  const BALANCE_SOUPLESSE = 7;
  const ARRIVEE_Y = 9, ARRIVEE_R = -2.5, ARRIVEE_S = 0.04;
  const JETE = 0.28;
  const ELAN = 0.7;
  const ENVOL = 360;
  const INVITE = 900;
  const INVITE_ENTRE = 7000;
  const CALME_AVANT_INVITE = 700;
  const PENTE = 0.7 / 0.3;          // cubic-bezier(.3, .7, .4, 1) au départ
  const JET_MIN = 240, JET_MAX = 620;   // la durée d'un jet, en ms

  let etat = null;

  function construire(opts) {
    const pile = document.getElementById('pratique-cartes');
    if (!pile || !pile.children.length) return;

    const scene = document.getElementById('pratique-scene');
    etat = {
      pile, scene,
      panneau: scene.querySelector('.pratique-collee'),
      contenu: scene.querySelector('.pratique'),
      enScene: false, pas: 0, course: 0, ecran: 1, mesureL: 0, mesureH: 0,
      // après un geste, la page défile vers le métier visé : en chemin, la
      // pile ne doit pas revenir sur les métiers qu'elle traverse
      vise: null, viseJusqua: 0,
      penche: 0, yAvant: scrollY, tAvant: 0, balance: '', dernierDefilement: 0,
      teinte: pile.closest('.pratique'),
      cartes: Array.from(pile.children),
      textes: Array.from(document.getElementById('pratique-textes').children),
      avant: document.getElementById('pratique-avant'),
      apres: document.getElementById('pratique-apres'),
      compte: document.getElementById('pratique-compte'),
      calme: opts.calme,
      courant: -1,
      envols: new Map(),
      touche: false, enVue: false
    };

    montrer(0, 1);
    mesurer(true);
    suivre();
    addEventListener('resize', () => { mesurer(false); suivre(); });
    addEventListener('scroll', auDefilement, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { mesurer(true); suivre(); });
    etat.avant.addEventListener('click', () => { etat.touche = true; aller(etat.courant - 1, 1); });
    etat.apres.addEventListener('click', () => { etat.touche = true; aller(etat.courant + 1, 1); });
    brancherGeste();
    inviter();
  }

  /* ---- La scène ----------------------------------------------------------
     La scène est plus haute que l'écran : le panneau y reste collé, et ce qu'on
     parcourt pendant ce temps choisit la carte du dessus.                     */
  function tient() {
    const style = getComputedStyle(etat.panneau);
    const libre = etat.panneau.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    return etat.contenu.offsetHeight <= libre + 1;
  }

  // `complet` : on revérifie que la section tient dans l'écran. Une barre
  // d'outils de téléphone qui se replie ne vaut pas ce travail : la hauteur
  // n'y change que de peu, et la page ne doit pas sauter en plein défilement.
  function mesurer(complet) {
    const refaire = complet || innerWidth !== etat.mesureL || Math.abs(innerHeight - etat.mesureH) > 150;
    if (refaire) {
      etat.mesureL = innerWidth; etat.mesureH = innerHeight;
      etat.scene.classList.toggle('en-scene', !etat.calme);
      etat.enScene = !etat.calme && tient();
      etat.scene.classList.toggle('en-scene', etat.enScene);
    }
    if (!etat.enScene) {
      etat.scene.style.removeProperty('--course');
      etat.pile.style.removeProperty('transform');
      etat.balance = '';
      return;
    }
    // L'écran se mesure sur le panneau, haut de 100svh.
    etat.ecran = etat.panneau.offsetHeight;
    etat.pas = etat.ecran * PAS;
    etat.course = Math.round(etat.pas * etat.cartes.length);
    etat.scene.style.setProperty('--course', etat.course + 'px');
  }

  let attendu = false;
  function planifier() {
    if (attendu) return;
    attendu = true;
    requestAnimationFrame(() => { attendu = false; suivre(); });
  }

  function auDefilement() {
    etat.dernierDefilement = performance.now();
    planifier();
    reveiller();
  }

  function suivre() {
    if (!etat.enScene) return;
    const fait = Math.max(0, -etat.scene.getBoundingClientRect().top) / etat.pas;
    if (etat.vise !== null) {
      const arrive = Math.min(etat.cartes.length - 1, Math.floor(fait)) === etat.vise;
      if (arrive || performance.now() > etat.viseJusqua) etat.vise = null;
      else return;
    }
    if (fait > etat.courant - MARGE && fait < etat.courant + 1 + MARGE) return;
    const ici = Math.min(etat.cartes.length - 1, Math.floor(fait));
    if (ici !== etat.courant) {
      etat.touche = true;     // le visiteur a vu passer une carte : plus besoin d'inviter
      montrer(ici, 1, 0, true);
    }
  }

  /* ---- La pile répond au défilement ---------------------------------------
     La pile entière, jamais une carte seule : ce qu'on lui ajoute ne peut donc
     pas déranger la posture d'une carte. Tout revient à zéro quand la page
     s'arrête, et à l'arrêt la pile n'a plus aucune transformation.            */
  const borne = (v, min, max) => Math.max(min, Math.min(max, v));
  const lisse = (v) => v * v * (3 - 2 * v);

  let boucle = 0;
  function reveiller() {
    if (boucle || !etat.enScene) return;
    etat.tAvant = performance.now() - 16;   // yAvant reste : c'est lui qui donne la vitesse
    boucle = requestAnimationFrame(balancer);
  }

  function balancer(maintenant) {
    boucle = 0;
    if (!etat.enScene) return;
    const dt = borne((maintenant - etat.tAvant) / 1000, 0.004, 0.05);
    const vise = borne((scrollY - etat.yAvant) / dt / BALANCE_VITESSE, -1, 1);
    etat.tAvant = maintenant;
    etat.yAvant = scrollY;
    etat.penche += (vise - etat.penche) * (1 - Math.exp(-dt * BALANCE_SOUPLESSE));
    if (vise === 0 && Math.abs(etat.penche) < 0.002) etat.penche = 0;

    const scene = etat.scene.getBoundingClientRect();
    const visible = scene.top < etat.ecran && scene.bottom > 0;
    if (!visible) etat.penche = 0;
    poserLaPile(etat.penche, lisse(borne(scene.top / etat.ecran, 0, 1)));
    if (visible && (etat.penche !== 0 || vise !== 0)) boucle = requestAnimationFrame(balancer);
  }

  function poserLaPile(p, a) {
    const posee = p === 0 && a < 0.0005;
    const balance = posee ? '' : 'translate3d(' + (p * BALANCE_X).toFixed(3) + '%,'
      + (p * BALANCE_Y + a * ARRIVEE_Y).toFixed(3) + '%,0) '
      + 'rotate(' + (p * BALANCE_R + a * ARRIVEE_R).toFixed(3) + 'deg) '
      + 'scale(' + (1 - a * ARRIVEE_S).toFixed(4) + ')';
    if (balance === etat.balance) return;
    etat.balance = balance;
    etat.pile.style.transform = balance;
  }

  /* ---- La pile -----------------------------------------------------------
     Le métier k est dessus, les suivants dessous, dans l'ordre, et ceux
     d'avant rangés tout au fond. Avancer jette la carte du dessus, qui file
     puis revient se ranger derrière ; reculer ramène par la gauche la carte
     du fond.                                                                 */
  const profondeur = (i, k) => (i - k + etat.cartes.length) % etat.cartes.length;
  const placeDe = (d) => (d <= 2 ? String(d) : 'loin');

  // `duree` : la durée du jet de la carte du dessus, quand elle part d'un
  // geste — calculée sur sa vitesse. Sans elle, celle du CSS.
  // `parDefilement` : le sens vient du défilement (descendre avance, remonter
  // recule), et non du plus court chemin autour de la pile.
  function montrer(k, sens, duree, parDefilement) {
    if (k === etat.courant) return;
    const n = etat.cartes.length;
    const avant = etat.courant;
    etat.courant = k;
    // de combien on avance (ou recule), par le plus court chemin
    const pas = avant < 0 ? 0 : ((k - avant + n) % n);
    const avance = avant >= 0 && (parDefilement ? k > avant : pas > 0 && pas <= n / 2);
    const recule = avant >= 0 && (parDefilement ? k < avant : pas > n / 2);

    // L'esquisse en cours s'arrête là où elle en est : la carte part de cette pose.
    // Retirer l'animation d'un coup la ferait sauter (une animation retirée ne
    // laisse pas de transition derrière elle), et la laisser tourner la ferait
    // passer devant le jet.
    const esquissees = etat.cartes.filter((c) => c.classList.contains('invite'));
    esquissees.forEach((c) => {
      const pose = getComputedStyle(c).transform;
      c.classList.remove('invite');
      c.style.transform = pose;
    });
    if (esquissees.length) void etat.pile.offsetWidth;   // la pose est prise pour départ
    esquissees.forEach((c) => c.style.removeProperty('transform'));

    etat.cartes.forEach((c, i) => {
      const d = profondeur(i, k);
      clearTimeout(etat.envols.get(c));
      c.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      c.inert = d !== 0;

      // jetée : chaque carte passée file, puis revient se ranger
      const passee = avance && profondeur(i, avant) < pas;
      if (passee && !etat.calme) {
        c.style.setProperty('--sens', sens);
        if (duree && i === avant) c.style.transitionDuration = duree + 'ms';
        c.dataset.place = 'parti';
        const attente = Math.max(ENVOL, (duree || 0) * 0.7) + profondeur(i, avant) * 90;
        etat.envols.set(c, setTimeout(() => {
          c.style.transitionDuration = '';
          c.dataset.place = placeDe(profondeur(i, etat.courant));
        }, attente));
        return;
      }
      c.style.transitionDuration = '';
      // ramenée par la gauche : posée là d'un coup, puis elle glisse dessus
      if (recule && d === 0 && !etat.calme) {
        c.dataset.place = 'arrive';
        void c.offsetWidth;
      }
      c.dataset.place = placeDe(d);
    });

    montrerTexte(k);
    teinter(etat.cartes[k]);
    etat.compte.textContent = String(k + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
  }

  // La couleur de la carte du dessus passe au dernier mot du titre et au
  // repère du texte — en glissant (--pile-teinte est déclarée animable dans
  // le CSS).
  function teinter(carte) {
    const hex = carte && carte.dataset.teinte;
    if (hex && etat.teinte) etat.teinte.style.setProperty('--pile-teinte', hex);
  }

  // Le texte du métier k : posé en dessous sans transition, puis il monte à
  // sa place pendant que l'ancien s'en va — dans la même image que la carte.
  function montrerTexte(k) {
    const nouveau = etat.textes[k];
    etat.textes.forEach((t) => { if (t !== nouveau) t.classList.remove('allume'); });
    if (!nouveau) return;
    nouveau.dataset.etat = 'attend';
    void nouveau.offsetWidth;
    delete nouveau.dataset.etat;
    nouveau.classList.add('allume');
  }

  // Aller au métier k. Dans la scène, la pile n'attend pas, et la page l'y
  // rejoint : le défilement reste d'accord avec la carte du dessus.
  function aller(k, sens, duree) {
    const n = etat.cartes.length;
    const cible = (k + n) % n;
    montrer(cible, sens, duree);
    if (!etat.enScene) return;
    etat.vise = cible;
    etat.viseJusqua = performance.now() + VISEE;
    const haut = etat.scene.getBoundingClientRect().top + scrollY;
    scrollTo({ top: Math.round(haut + (cible + POSE) * etat.pas), behavior: 'smooth' });
  }

  /* ---- Le geste ------------------------------------------------------------
     On tient la carte du dessus et elle suit le doigt, en penchant ; la
     suivante se redresse à mesure (--tire). Relâchée assez loin, ou lancée
     assez vite, elle est jetée du côté du geste ; sinon elle revient.
     Seul l'axe horizontal est pris : verticalement, la page défile.        */
  function brancherGeste() {
    let tenue = null;

    etat.pile.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      const carte = etat.cartes[etat.courant];
      if (!carte || !carte.contains(e.target)) return;
      tenue = { carte, x: e.clientX, y: e.clientY, dx: 0, dy: 0, parti: false,
                t: performance.now(), vx: 0, id: e.pointerId };
      etat.touche = true;
      carte.classList.remove('invite', 'revient');
    });

    etat.pile.addEventListener('pointermove', (e) => {
      if (!tenue || e.pointerId !== tenue.id) return;
      const dx = e.clientX - tenue.x, dy = e.clientY - tenue.y;
      if (!tenue.parti) {
        // un geste d'abord vertical, c'est la page qu'on fait défiler
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { tenue = null; return; }
        if (Math.abs(dx) < 6) return;
        tenue.parti = true;
        try { etat.pile.setPointerCapture(e.pointerId); } catch (err) { /* déjà relâché */ }
        etat.pile.classList.add('tire');
      }
      const maintenant = performance.now();
      const dt = Math.max(1, maintenant - tenue.t);
      tenue.vx = tenue.vx * 0.6 + ((dx - tenue.dx) / dt) * 0.4;
      tenue.t = maintenant; tenue.dx = dx; tenue.dy = dy;
      tenue.carte.style.transform =
        'translate3d(' + dx + 'px,' + (dy * 0.15) + 'px,0) rotate(' + (dx * 0.05) + 'deg)';
      const largeur = tenue.carte.offsetWidth || 1;
      etat.pile.style.setProperty('--tire', Math.min(1, Math.abs(dx) / (largeur * 0.6)).toFixed(3));
    });

    const lacher = (e) => {
      if (!tenue || e.pointerId !== tenue.id) return;
      const { carte, dx, vx, parti } = tenue;
      tenue = null;
      if (!parti) return;
      etat.pile.classList.remove('tire');
      etat.pile.style.removeProperty('--tire');
      carte.style.transform = '';
      const largeur = carte.offsetWidth || 1;
      if (Math.abs(dx) > largeur * JETE || Math.abs(vx) > ELAN) {
        const sens = Math.sign(dx || vx) || 1;
        // Le reste du trajet, parcouru en partant à la vitesse du geste : la
        // courbe démarre à PENTE fois sa vitesse moyenne.
        const reste = Math.max(40, largeur * 1.12 - Math.abs(dx));
        const vitesse = Math.max(0.4, Math.abs(vx));           // px/ms
        const duree = Math.round(Math.min(JET_MAX, Math.max(JET_MIN, PENTE * reste / vitesse)));
        aller(etat.courant + 1, sens, duree);
      } else {
        carte.classList.add('revient');
        setTimeout(() => carte.classList.remove('revient'), 900);
      }
    };
    etat.pile.addEventListener('pointerup', lacher);
    etat.pile.addEventListener('pointercancel', lacher);
    // une image ou un texte ne doivent pas partir avec le doigt
    etat.pile.addEventListener('dragstart', (e) => e.preventDefault());
  }

  // Tant que la pile est à l'écran et qu'on ne l'a pas touchée, la carte du
  // dessus esquisse le geste, puis recommence un peu plus tard.
  function inviter() {
    if (etat.calme || !('IntersectionObserver' in window)) return;
    let minuterie = null;
    const esquisser = () => {
      minuterie = null;
      const carte = etat.cartes[etat.courant];
      if (etat.touche || !etat.enVue || document.hidden || !carte) return;
      // la page défile encore : on attendra qu'elle se pose
      if (performance.now() - etat.dernierDefilement < CALME_AVANT_INVITE) {
        minuterie = setTimeout(esquisser, CALME_AVANT_INVITE);
        return;
      }
      // sous le pointeur, la pile s'ouvre en éventail : on n'y ajoute rien
      if (etat.pile.matches(':hover')) { minuterie = setTimeout(esquisser, INVITE_ENTRE); return; }
      carte.classList.add('invite');
      carte.addEventListener('animationend', () => carte.classList.remove('invite'), { once: true });
      minuterie = setTimeout(esquisser, INVITE_ENTRE);
    };
    new IntersectionObserver((entrees) => {
      etat.enVue = entrees.some((e) => e.isIntersecting);
      if (etat.enVue && !minuterie && !etat.touche) minuterie = setTimeout(esquisser, INVITE);
    }, { threshold: 0.6 }).observe(etat.pile);
  }

  return { construire };
})();
