/* =============================================================================
   LE GESTE VIVANT
   Le geste commun au formulaire et aux cartes d'outils : un balancement lent au
   repos, et une inclinaison qui suit le curseur de loin — jamais collée à lui,
   toujours en retard d'un souffle. Sur le verre du formulaire, l'éclat se déplace
   avec, sinon la dalle tournerait sans que sa lumière bouge.
   ============================================================================= */

window.Vivant = (function () {
  'use strict';

  /* --- RÉGLAGES ---
     SUIT, SURVOL    à quelle vitesse la carte rattrape le curseur, puis le survol
     PENCHE_X, _Y    l'inclinaison maximale sous le curseur, en degrés
     ELEVE           de combien elle vient vers l'œil au survol, en pixels
     BALANCE, TANGUE l'ampleur du balancement au repos, en degrés
     ECLAT_X, _Y     où se tient l'éclat au repos, en % de la carte               */
  const SUIT = 3.2, SURVOL = 4;
  const PENCHE_X = 5.4, PENCHE_Y = 7.2;
  const ELEVE = 16;
  const BALANCE = 0.7, TANGUE = 0.45;
  const ECLAT_X = 18, ECLAT_Y = 0;

  // `phase` décale le balancement : plusieurs cartes ne penchent pas en cadence.
  function creer(phase) {
    return {
      phase: phase || 0,
      viseX: 0, viseY: 0, x: 0, y: 0,
      viseEclatX: ECLAT_X, viseEclatY: ECLAT_Y, eclatX: ECLAT_X, eclatY: ECLAT_Y,
      viseSurvol: 0, survol: 0
    };
  }

  function suivrePointeur(el, v) {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const u = (e.clientX - r.left) / r.width, h = (e.clientY - r.top) / r.height;
      v.viseX = u * 2 - 1; v.viseY = h * 2 - 1;
      v.viseEclatX = u * 100; v.viseEclatY = h * 100;
      v.viseSurvol = 1;
    }, { passive: true });
    el.addEventListener('pointerleave', () => {
      v.viseX = 0; v.viseY = 0; v.viseSurvol = 0;
      v.viseEclatX = ECLAT_X; v.viseEclatY = ECLAT_Y;
    });
  }

  // Avance d'une image et rend la pose en degrés et en pixels.
  // `t` : les secondes écoulées. `aplat` : la carte se remet à plat (une saisie
  // en cours : on n'écrit pas sur une surface qui bouge).
  function avancer(v, dt, t, aplat) {
    const k = Math.min(dt * SUIT, 1);
    v.x += (v.viseX - v.x) * k;
    v.y += (v.viseY - v.y) * k;
    v.eclatX += (v.viseEclatX - v.eclatX) * k;
    v.eclatY += (v.viseEclatY - v.eclatY) * k;
    v.survol += ((aplat ? 0 : v.viseSurvol) - v.survol) * Math.min(dt * SURVOL, 1);

    // deux axes désaccordés, comme pour la pièce
    const repos = (aplat ? 0 : 1) * (1 - v.survol);
    const balance = Math.sin(t * 0.42 + v.phase) * BALANCE * repos;
    const tangage = Math.sin(t * 0.31 + 1.2 + v.phase) * TANGUE * repos;
    return {
      rx: -v.y * PENCHE_X * v.survol + tangage,
      ry: v.x * PENCHE_Y * v.survol + balance,
      z: v.survol * ELEVE
    };
  }

  function peindreEclat(el, v) {
    el.style.setProperty('--eclat-x', v.eclatX.toFixed(1) + '%');
    el.style.setProperty('--eclat-y', v.eclatY.toFixed(1) + '%');
    el.style.setProperty('--eclat-force', (0.55 + v.survol * 0.45).toFixed(2));
  }

  return { creer, suivrePointeur, avancer, peindreEclat };
})();
