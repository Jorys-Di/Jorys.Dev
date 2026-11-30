/* =============================================================================
   LA LANGUE
   Le site parle français, ou anglais si le visiteur l'a choisi (le bouton
   « fr / en », à droite de l'en-tête). Le choix est retenu d'une visite à
   l'autre.

   Trois sources de texte, trois façons de traduire :
   — le contenu (content/contenu.js) : `SITE_EN`, en bas du même fichier,
     reprend les mêmes clés en anglais ; il est fondu par-dessus `SITE` ;
   — les mots écrits dans la page (index.html) : ils portent une clé
     (`data-t`, `data-t-aria`, `data-t-place`) et leur anglais est ci-dessous,
     dans PAGE ;
   — les mots écrits par les scripts : ils passent par `t('français',
     'english')`.

   Changer de langue recharge la page à la même place, sans l'écran de
   chargement : tout le site se reconstruit dans la nouvelle langue.
   ============================================================================= */

window.Langue = (function () {
  'use strict';

  const CLE = 'langue';
  const VIENT = 'jorys:langue-vient';     // le rechargement vient d'un changement

  let code = 'fr';
  try { if (localStorage.getItem(CLE) === 'en') code = 'en'; } catch (e) { /* stockage fermé */ }

  // L'anglais des mots écrits dans la page. La clé est celle de l'attribut.
  const PAGE = {
    'titre': 'Jorys.Dev — creative front-end developer',
    'description': 'Portfolio of Jorys Agboton, creative front-end developer: showcase websites, portfolios and interactions.',
    'og-description': 'Showcase websites, portfolios and interactions.',
    'nav': 'Site sections',
    'nav-apropos': 'about',
    'nav-pratique': 'practice',
    'nav-travaux': 'work',
    'nav-parcours': 'career',
    'nav-labo': 'lab',
    'nav-outils': 'tools',
    'nav-contact': 'contact',
    'menu-ouvrir': 'Open the menu',
    'reseaux': 'My social links',
    'section-apropos': 'about',
    'section-pratique': 'what I do',
    'section-travaux': 'work',
    'section-parcours': 'career',
    'section-labo': 'lab',
    'section-outils': 'tools',
    'metiers': 'What I do',
    'metier-avant': 'Previous',
    'metier-apres': 'Next',
    'contact-ou': 'where',
    'contact-ailleurs': 'elsewhere',
    'carte-tete': 'Your message',
    'champ-nom': 'Your name',
    'champ-email': 'Your e-mail',
    'champ-sujet': 'Project',
    'champ-optionnel': 'optional',
    'champ-message': 'Your message',
    'place-nom': 'First and last name',
    'place-email': 'you@example.com',
    'place-sujet': 'E.g. a showcase website',
    'place-message': 'Your project, your question…',
    'carte-note': 'Your mail app will open<br>with the message ready to send.',
    'envoi': 'Prepare my e-mail',
    'pied': 'no framework, no dependency',
    'retour': 'Back to the top'
  };

  // fr si le français, en si l'anglais — l'anglais manquant retombe sur le
  // français plutôt que sur un trou
  function t(fr, en) { return code === 'en' && en != null && en !== '' ? en : fr; }

  // Fond `sur` dans `base` : les objets se fondent clé par clé, les listes
  // élément par élément, et ce qui manque en anglais garde son français.
  // Rien n'est modifié : on rend une copie.
  function fondre(base, sur) {
    if (sur === undefined || sur === null) return base;
    if (Array.isArray(base)) {
      return base.map((v, i) => fondre(v, Array.isArray(sur) ? sur[i] : undefined));
    }
    if (base && typeof base === 'object') {
      const copie = {};
      Object.keys(base).forEach((k) => { copie[k] = fondre(base[k], sur[k]); });
      return copie;
    }
    return typeof sur === typeof base && sur !== '' ? sur : base;
  }

  function contenu(site, anglais) {
    return code === 'en' && anglais ? fondre(site, anglais) : site;
  }

  // Les mots écrits dans la page, passés en anglais. En français, la page
  // les porte déjà : rien à faire.
  function traduirePage() {
    document.documentElement.lang = code;
    if (code !== 'en') return;
    const poser = (attr, faire) => {
      document.querySelectorAll('[' + attr + ']').forEach((el) => {
        const anglais = PAGE[el.getAttribute(attr)];
        if (anglais != null) faire(el, anglais);
      });
    };
    poser('data-t', (el, v) => { el.textContent = v; });
    poser('data-t-html', (el, v) => { el.innerHTML = v; });   // seulement nos propres textes
    poser('data-t-aria', (el, v) => { el.setAttribute('aria-label', v); });
    poser('data-t-place', (el, v) => { el.setAttribute('placeholder', v); });
    poser('data-t-content', (el, v) => { el.setAttribute('content', v); });
    document.title = PAGE.titre;
  }

  function changer(vers) {
    if (vers === code) return;
    try {
      localStorage.setItem(CLE, vers);
      sessionStorage.setItem(VIENT, '1');
    } catch (e) { /* sans stockage, le choix ne tient pas : on recharge quand même */ }
    location.reload();
  }

  // Vrai une seule fois, au rechargement qui suit un changement de langue.
  function vientDeChanger() {
    try {
      const oui = sessionStorage.getItem(VIENT) === '1';
      sessionStorage.removeItem(VIENT);
      return oui;
    } catch (e) { return false; }
  }

  return { code, t, contenu, traduirePage, changer, vientDeChanger };
})();
