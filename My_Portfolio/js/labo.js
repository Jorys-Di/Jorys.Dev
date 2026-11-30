/* =============================================================================
   LE LABO
   Quatre petites expériences à essayer sur place, chacune dans sa case :
     nuée     une sphère de points, qui s'écarte devant le pointeur
     lettres  un mot dont les lettres fuient le pointeur
     verre    une lentille de verre qui se promène sur une image
     cartes   une pile qu'on attrape et qu'on lance
   Le texte vient de content/contenu.js (`labo`). Une case ne s'anime que
   lorsqu'elle est à l'écran. Si le visiteur demande moins de mouvement, elle
   reste posée, et les cartes se lancent toujours à la main.
   ============================================================================= */

window.Labo = (function () {
  'use strict';

  /* --- RÉGLAGES ---
     POINTS, ECART, RAYON_NUEE  la nuée : son nombre de points, à quel point ils
                                s'écartent, la portée du pointeur (part de la case)
     PORTEE, FORCE, RESSORT     les lettres : la portée du pointeur en pixels, la
                                force qui les chasse, le ressort qui les ramène
     SUITE                      la vitesse à laquelle la lentille suit le pointeur
     JET, ENVOL                 les cartes : la part de leur largeur à franchir
                                pour partir, et la durée de leur vol (ms)       */
  const POINTS = 1500;
  const ECART = 0.22;
  const RAYON_NUEE = 0.3;
  const PORTEE = 170;
  const FORCE = 0.7;
  const RESSORT = 0.09;
  const SUITE = 0.14;
  const JET = 0.26;
  const ENVOL = 320;
  const TENUE_DOIGT = 320;   // ms : un doigt levé chasse encore les lettres ce temps-là
  const ANGLE_D_OR = Math.PI * (3 - Math.sqrt(5));

  // Fait tourner `image` à chaque image, tant que `el` est à l'écran.
  function tantQueVisible(el, image) {
    let boucle = 0, avant = 0;
    const tour = (t) => {
      image(t, Math.min(64, t - avant) / 16.7);
      avant = t;
      boucle = requestAnimationFrame(tour);
    };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(boucle);
      if (!e.isIntersecting) return;
      avant = performance.now();
      boucle = requestAnimationFrame(tour);
    }).observe(el);
  }

  // Où est le pointeur au-dessus de `el` : tenu à jour, lu à chaque image. Il
  // se compte depuis le coin de `repere` (la case elle-même, par défaut).
  function suivrePointeur(el, repere = el) {
    const p = { x: 0, y: 0, actif: false };
    // `pointerdown` aussi : au doigt, un simple appui suffit à les chasser
    ['pointermove', 'pointerdown'].forEach((nom) => el.addEventListener(nom, (e) => {
      const r = repere.getBoundingClientRect();
      p.x = e.clientX - r.left; p.y = e.clientY - r.top; p.actif = true;
    }, { passive: true }));
    // Un doigt qui se lève quitte la case à l'instant : on le garde un moment,
    // le temps que les lettres s'écartent. La souris, elle, part tout de suite.
    let lacher = 0;
    ['pointerleave', 'pointercancel'].forEach((nom) => el.addEventListener(nom, (e) => {
      clearTimeout(lacher);
      if (e.pointerType === 'mouse') { p.actif = false; return; }
      lacher = setTimeout(() => { p.actif = false; }, TENUE_DOIGT);
    }));
    el.addEventListener('pointerdown', () => clearTimeout(lacher));
    return p;
  }

  /* ---- La nuée --------------------------------------------------------- */
  function pointsSurSphere() {
    return Array.from({ length: POINTS }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / POINTS;
      const r = Math.sqrt(1 - y * y);
      const a = ANGLE_D_OR * i;
      return { x: Math.cos(a) * r, y, z: Math.sin(a) * r, dx: 0, dy: 0 };
    });
  }

  function nuee(hote, calme) {
    const toile = document.createElement('canvas');
    hote.appendChild(toile);
    const ctx = toile.getContext('2d');
    if (!ctx) return;
    const points = pointsSurSphere();
    const pointeur = suivrePointeur(hote);
    let l = 0, h = 0, echelle = 1;

    function mesurer() {
      echelle = Math.min(2, devicePixelRatio || 1);
      l = hote.clientWidth; h = hote.clientHeight;
      toile.width = Math.round(l * echelle); toile.height = Math.round(h * echelle);
    }

    function dessiner(t, pas) {
      ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
      ctx.clearRect(0, 0, l, h);
      const rayon = Math.min(l, h) * 0.4, cx = l / 2, cy = h / 2;
      const a = t * 0.00028, ca = Math.cos(a), sa = Math.sin(a);
      const portee = Math.min(l, h) * RAYON_NUEE * 2;
      points.forEach((p) => {
        const x = p.x * ca - p.z * sa, z = p.x * sa + p.z * ca;
        const sx = cx + x * rayon, sy = cy + p.y * rayon;
        let bx = 0, by = 0;
        if (pointeur.actif) {
          const vx = sx - pointeur.x, vy = sy - pointeur.y, d = Math.hypot(vx, vy) || 1;
          const pousse = Math.max(0, 1 - d / portee) * rayon * ECART * 2;
          bx = (vx / d) * pousse; by = (vy / d) * pousse;
        }
        p.dx += (bx - p.dx) * 0.12 * pas; p.dy += (by - p.dy) * 0.12 * pas;
        const devant = z > 0;
        ctx.globalAlpha = devant ? 0.75 + z * 0.25 : 0.95 + z * 0.35;
        ctx.fillStyle = devant ? '#fff6f0' : '#b4485a';
        const taille = devant ? 1.5 + z * 1.7 : 1.7;
        ctx.fillRect(sx + p.dx - taille / 2, sy + p.dy - taille / 2, taille, taille);
      });
    }

    mesurer();
    new ResizeObserver(() => { mesurer(); if (calme) dessiner(0, 1); }).observe(hote);
    if (calme) dessiner(0, 1); else tantQueVisible(hote, dessiner);
  }

  /* ---- Les lettres ----------------------------------------------------- */
  function lettres(hote, calme, mot) {
    const cadre = document.createElement('p');
    cadre.className = 'labo-mot';
    cadre.setAttribute('aria-hidden', 'true');
    const etats = Array.from(mot, (signe) => {
      const el = document.createElement('span');
      el.textContent = signe;
      cadre.appendChild(el);
      return lettre(el);
    });
    hote.appendChild(cadre);
    if (calme) return;
    const pointeur = suivrePointeur(hote);

    // offsetLeft compte depuis la case : c'est elle, la première positionnée
    tantQueVisible(hote, (t, pas) => fuir(etats, pointeur, PORTEE, pas));
  }

  // Une lettre, prête à fuir : son élément et où elle en est de sa fuite.
  const lettre = (el) => ({ el, x: 0, y: 0, vx: 0, vy: 0 });

  // Une image de la fuite : chaque lettre à moins de `portee` pixels du pointeur
  // s'en écarte, puis un ressort la ramène. Le pointeur se compte depuis le
  // même coin que la place des lettres (leur `offsetParent`). Le pied de page
  // s'en sert aussi, pour son grand nom.
  function fuir(etats, pointeur, portee, pas) {
    etats.forEach((e) => {
      const cx = e.el.offsetLeft + e.el.offsetWidth / 2;
      const cy = e.el.offsetTop + e.el.offsetHeight / 2;
      let bx = 0, by = 0;
      if (pointeur.actif) {
        const vx = cx - pointeur.x, vy = cy - pointeur.y, d = Math.hypot(vx, vy) || 1;
        const pousse = Math.max(0, 1 - d / portee) * portee * FORCE;
        bx = (vx / d) * pousse; by = (vy / d) * pousse;
      }
      e.vx = (e.vx + (bx - e.x) * RESSORT * pas) * 0.82;
      e.vy = (e.vy + (by - e.y) * RESSORT * pas) * 0.82;
      e.x += e.vx * pas; e.y += e.vy * pas;
      e.el.style.transform = `translate(${e.x.toFixed(1)}px, ${e.y.toFixed(1)}px) rotate(${(e.x * 0.14).toFixed(1)}deg)`;
    });
  }

  /* ---- Le verre --------------------------------------------------------- */
  function verre(hote, calme) {
    const fond = document.createElement('p');
    fond.className = 'labo-verre-mot';
    fond.setAttribute('aria-hidden', 'true');
    fond.textContent = 'verre';
    const lentille = document.createElement('span');
    lentille.className = 'labo-lentille verre';
    lentille.setAttribute('aria-hidden', 'true');
    hote.append(fond, lentille);
    if (calme) return;
    const pointeur = suivrePointeur(hote);
    const vu = { x: hote.clientWidth / 2, y: hote.clientHeight / 2 };

    tantQueVisible(hote, (t, pas) => {
      const l = hote.clientWidth, h = hote.clientHeight;
      // sans pointeur, elle se promène seule
      const bx = pointeur.actif ? pointeur.x : l / 2 + Math.sin(t * 0.0006) * l * 0.28;
      const by = pointeur.actif ? pointeur.y : h / 2 + Math.cos(t * 0.0009) * h * 0.18;
      const k = 1 - Math.pow(1 - SUITE, pas);
      vu.x += (bx - vu.x) * k; vu.y += (by - vu.y) * k;
      lentille.style.transform = `translate(${vu.x.toFixed(1)}px, ${vu.y.toFixed(1)}px) translate(-50%, -50%)`;
    });
  }

  /* ---- Les cartes ------------------------------------------------------- */
  function cartes(hote) {
    let ordre = [0, 1, 2].map((i) => {
      const carte = document.createElement('div');
      carte.className = 'labo-carte';
      carte.dataset.teinte = String(i);
      carte.textContent = '0' + (i + 1);
      hote.appendChild(carte);
      return carte;
    });
    const poser = () => ordre.forEach((c, rang) => { c.dataset.rang = String(rang); });
    poser();
    let tenue = null, depart = 0, ecartX = 0;

    function lacher() {
      if (!tenue) return;
      const carte = tenue;
      tenue = null;
      carte.classList.remove('tenue');
      if (Math.abs(ecartX) < carte.offsetWidth * JET) { carte.style.transform = ''; return; }
      const sens = Math.sign(ecartX);
      carte.style.transform = `translate(${sens * 130}%, -6%) rotate(${sens * 22}deg)`;
      setTimeout(() => {
        ordre = [...ordre.slice(1), carte];
        poser();
        carte.style.transform = '';
      }, ENVOL);
    }

    hote.addEventListener('pointerdown', (e) => {
      if (e.target !== ordre[0]) return;
      tenue = ordre[0];
      depart = e.clientX; ecartX = 0;
      tenue.classList.add('tenue');
      tenue.setPointerCapture(e.pointerId);
    });
    hote.addEventListener('pointermove', (e) => {
      if (!tenue) return;
      ecartX = e.clientX - depart;
      tenue.style.transform = `translateX(${ecartX}px) rotate(${(ecartX * 0.05).toFixed(1)}deg)`;
    });
    hote.addEventListener('pointerup', lacher);
    hote.addEventListener('pointercancel', () => { ecartX = 0; lacher(); });
  }

  /* ---- La section ------------------------------------------------------- */
  const SCENES = {
    nuee: (hote, opts) => nuee(hote, opts.calme),
    lettres: (hote, opts) => lettres(hote, opts.calme, (opts.S.identite.prenom || '').toUpperCase()),
    verre: (hote, opts) => verre(hote, opts.calme),
    cartes: (hote) => cartes(hote)
  };

  function caseDuLabo(xp, opts) {
    const bloc = document.createElement('article');
    bloc.className = 'labo-case labo-case-' + xp.scene;
    const scene = document.createElement('div');
    scene.className = 'labo-scene';
    const legende = document.createElement('p');
    legende.className = 'labo-legende';
    const nom = document.createElement('strong');
    nom.textContent = xp.nom;
    const consigne = document.createElement('span');
    consigne.textContent = xp.consigne;
    legende.append(nom, consigne);
    bloc.append(scene, legende);
    return { bloc, lancer: () => SCENES[xp.scene](scene, opts) };
  }

  function construire(opts) {
    const section = document.getElementById('labo');
    const grille = document.getElementById('labo-grille');
    const labo = opts.S.labo;
    if (!section || !grille) return;
    const experiences = ((labo && labo.experiences) || []).filter((xp) => SCENES[xp.scene]);
    if (!experiences.length) {
      document.querySelectorAll('#labo, .entete-nav a[href="#labo"]').forEach((el) => el.remove());
      return;
    }
    document.getElementById('labo-titre').textContent = labo.titre;
    document.getElementById('labo-texte').textContent = labo.texte;
    const cases = experiences.map((xp) => caseDuLabo(xp, opts));
    grille.append(...cases.map((c) => c.bloc));
    cases.forEach((c) => c.lancer());   // une fois dans la page : elles se mesurent
  }

  return { construire, tantQueVisible, suivrePointeur, lettre, fuir };
})();
