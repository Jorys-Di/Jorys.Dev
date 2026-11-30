/* =============================================================================
   LA PIÈCE — une sphère de particules
   Quelques milliers de points lumineux posés sur une sphère, qui respirent,
   tournent lentement et s'écartent au passage de la souris — l'effet de
   l'accueil d'Antimatter, refait sans bibliothèque : WebGL2 brut.

   Elle a remplacé le boîtier photo, mais elle en hérite tous les gestes :
   même ancrage, même rotation au fil du scroll, même façon de se poser sur
   l'image de la section « à propos ». Seule la matière a changé.

   Rien autour d'elle : le fond reste uni, seule la sphère porte la couleur.
   Ses teintes viennent de la feuille de style.

   La projection est copiée telle quelle de l'ancien shader — œil en z = 4,3,
   focale 2,2 — pour que les repères calculés dans app.js restent justes.
   ============================================================================= */

window.Piece = (function () {

  const OEIL = 4.3, FOCALE = 2.2;     // la caméra de la scène, inchangée
  const RAYON = 1.0;                  // la sphère, en unités de scène
  const NUEE = 4000, NUEE_LEGERE = 2000;   // le nombre de points, puis sur un petit appareil

  /* ---- Ce que les programmes partagent ----------------------------------- */
  const COMMUN = `
  uniform vec2  uTaille;     // pixels
  uniform float uTemps;      // secondes
  uniform float uScroll;     // 0 en haut de page, 1 en bas
  uniform vec2  uSouris;     // la souris en coordonnées d'écran (-1..1, y vers le haut)
  uniform float uEmprise;    // sa présence : 0 sans effet (doigt levé), 1 sur la sphère
  uniform float uOuverture;  // 0 pendant le chargement, 1 une fois posée
  uniform float uDescente;   // 0 : la pièce est à l'accueil ; 1 : elle est rangée
  uniform vec3  uFondHaut;   // les trois teintes du cyclo, lues dans le CSS
  uniform vec3  uFondBas;
  uniform vec3  uSol;
  uniform float uSombre;     // 0 studio allumé, 1 studio éteint
  uniform float uRetrait;    // 1 quand une section demande toute la place
  uniform float uCote;       // +1 la pièce se tient à droite, -1 à gauche
  uniform vec3  uVise;       // x, y : un point visé ; z : son emprise
  uniform float uEchelleVisee;

  const vec3 CLE = vec3(-0.42, 0.80, 0.43);     // la boîte à lumière principale
  const float PROJECTION = ${(FOCALE / OEIL).toFixed(6)};   // une unité de scène, à l'écran

  mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c,0,-s, 0,1,0, s,0,c); }
  mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1,0,0, 0,c,s, 0,-s,c); }

  // ---- Le cyclo, vu par un rayon ----------------------------------------
  // Même dégradé que la feuille de style, plus trois boîtes à lumière. La
  // dalle du formulaire le reflète : elle appartient ainsi au même studio.
  vec3 cyclo(vec3 rd) {
    float h = rd.y;
    vec3 c = mix(uFondBas, uFondHaut, smoothstep(-0.30, 0.70, h));
    c = mix(c, uSol, smoothstep(-0.08, -0.62, h));
    float lampes = mix(1.0, 1.55, uSombre);
    vec3 cle = normalize(CLE);
    float face = max(dot(rd, cle), 0.0);
    c += vec3(1.00, 0.99, 0.96) * pow(face, 6.0) * 0.85 * lampes;
    c += vec3(1.00, 1.00, 1.00) * pow(face, 110.0) * 2.60 * lampes;
    c += vec3(0.52, 0.68, 1.00) * pow(max(dot(rd, normalize(vec3( 0.94, 0.08, 0.33))), 0.0), 5.0) * 0.34 * lampes;
    c += vec3(1.00, 0.74, 0.55) * pow(max(dot(rd, normalize(vec3( 0.08,-0.52,-0.85))), 0.0), 8.0) * 0.26;
    return c;
  }

  // Les lampes du studio : elles ne faiblissent pas quand la page passe en
  // nuit, sans quoi la tranche de la dalle n'aurait plus rien à plier.
  vec3 lampes(vec3 rd) {
    float gain = mix(1.0, 1.50, uSombre);
    vec3 c = vec3(1.00, 0.99, 0.97) * 2.70 * pow(max(dot(rd, normalize(vec3(-0.50, 0.74, 0.45))), 0.0), 16.0);
    c += vec3(0.84, 0.90, 1.00) * 1.45 * pow(max(dot(rd, normalize(vec3( 0.88, 0.22, 0.42))), 0.0), 11.0);
    c += vec3(1.00, 0.85, 0.70) * 0.85 * pow(max(dot(rd, normalize(vec3( 0.05,-0.78, 0.62))), 0.0), 8.0);
    return c * gain;
  }

  // ---- Où la pièce se tient, et à quelle taille -------------------------
  // Repris mot pour mot de l'ancien shader : app.js calcule ses repères avec
  // ces formules-là.
  vec2 ancrage(float s) {
    float format = uTaille.x / uTaille.y;
    float k = smoothstep(0.75, 1.15, format);            // 0 = portrait, 1 = paysage
    // La page calcule la descente sur la zone de voyage de l'accueil et nous
    // la donne : la pièce avance exactement au rythme de la molette.
    float d = uDescente;
    // À l'accueil (d = 0) la pièce se tient au milieu, entre les deux blocs
    // de texte — en portrait, entre le nom et les métiers. Dès qu'on
    // descend (d → 1), elle se range sur le côté.
    float x = format * mix(0.0, mix(0.24, 0.66, k), d) * uCote;
    float y = mix(mix(0.10, 0.05, k), 0.08, d);
    return mix(vec2(x, y), uVise.xy, uVise.z);
  }

  float echelleDe(float s) {
    float format = uTaille.x / uTaille.y;
    float base = mix(1.0, 0.52, uDescente) * clamp(format * 0.95, 0.72, 1.05);
    return base * mix(1.0, uEchelleVisee, uVise.z);
  }

  // Seul le sol qui monte (uRetrait) fait disparaître la pièce.
  float presenceDe(float s) {
    return 1.0 - uRetrait;
  }
  `;

  /* ---- La nuée --------------------------------------------------------------
     Chaque point est une petite étoile floue, posée sur la sphère. Tout son
     mouvement est calculé ici, sans rien renvoyer au processeur :
       — il respire autour de sa place, chacun à sa phase ;
       — la sphère tourne lentement, et d'un quart de tour au fil du scroll ;
       — près de la souris, il s'écarte, grossit et prend la teinte de survol ;
       — à l'arrivée, la nuée se resserre depuis le large jusqu'à la sphère ;
       — de temps en temps (uForme, réglé dans `demarrer`), la nuée prend la
         forme du </> d'Antimatter, puis redevient sphère.
     Les points de la face arrière sont plus pâles et tirent vers --sphere-dos :
     c'est le brouillard d'Antimatter, qui donne la profondeur.              */
  const NUEE_S = `#version 300 es
  in vec3 aPosition;   // sur la sphère unité
  in vec3 aDerive;     // le sens dans lequel le point respire
  in vec2 aGraine;     // x : sa taille, y : sa phase (0..1)
  in vec4 aCible;      // xyz : sa place dans le symbole ; w : un tirage (0..1)
  ${COMMUN}
  uniform float uEchelle;
  uniform float uForme;      // 0 la sphère, 1 le symbole
  uniform vec3  uPoint, uDos, uSurvol;

  out vec3  vCouleur;
  out float vAlpha;

  void main() {
    float t = uTemps;
    float phase = aGraine.y * 6.2832;

    // l'arrivée : chaque point part un peu après le précédent
    float venue = clamp(uOuverture * 1.35 - aGraine.y * 0.35, 0.0, 1.0);
    venue = 1.0 - pow(1.0 - venue, 3.0);
    vec3 local = aPosition * ${RAYON.toFixed(1)} * mix(2.4, 1.0, venue);
    local += aDerive * vec3(sin(t * 1.2 + phase), cos(t * 1.2 + phase), sin(t * 0.6 + phase)) * 0.05;

    mat3 versObjet = rotY(0.30 + uDescente * 1.5 + t * 0.06) * rotX(-0.22);
    mat3 versMonde = transpose(versObjet);
    vec3 surSphere = versMonde * local;

    // Le passage vers le symbole : chaque point à son tour, d'un mouvement
    // lent au départ et à l'arrivée ; à mi-chemin, la nuée gonfle à peine.
    // Le symbole respire comme la sphère et pivote doucement, comme chez
    // Antimatter.
    float k = clamp(uForme * 1.3 - aGraine.y * 0.3, 0.0, 1.0);
    float forme = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
    float gonfle = 1.0 + sin(forme * 3.14159) * 0.12;
    vec3 symbole = rotY(sin(t * 0.5) * 0.35) * rotX(sin(t * 0.37) * 0.12) * aCible.xyz * mix(2.4, 1.0, venue)
                 + aDerive * vec3(sin(t * 1.2 + phase), cos(t * 1.2 + phase), sin(t * 0.6 + phase)) * 0.012;
    vec3 monde = mix(surSphere, symbole, forme) * gonfle;

    float e = echelleDe(uScroll) * uEchelle;
    vec2 a = ancrage(uScroll);
    vec3 p = vec3(a, 0.0) + monde * e;

    float w = ${OEIL.toFixed(1)} - p.z;
    float format = uTaille.x / uTaille.y;
    vec2 ecran = vec2(${FOCALE.toFixed(1)} * p.x / format, ${FOCALE.toFixed(1)} * p.y) / w;

    // La souris écarte les points qu'elle approche, en écran : un cercle,
    // quelle que soit la profondeur du point.
    vec2 ecart = (ecran - uSouris) * vec2(format, 1.0);
    float d = length(ecart);
    float portee = 0.16 + 0.10 * e;
    float pousse = uEmprise * pow(1.0 - smoothstep(0.0, portee, d), 2.0);
    float survol = uEmprise * (1.0 - smoothstep(0.0, portee * 1.6, d));
    if (d > 1e-4) ecran += ecart / d * pousse * 0.09 * vec2(1.0 / format, 1.0);

    gl_Position = vec4(ecran * w, 0.0, w);

    // devant (1) ou derrière (0) : la profondeur relative dans la sphère ;
    // dans le symbole, tout est devant, semé d'un point bordeaux sur cinq
    float devant = mix(clamp(surSphere.z * 0.5 + 0.5, 0.0, 1.0), 1.0, forme);
    vec3 surLaSphere = mix(uDos, uPoint, smoothstep(0.15, 0.75, devant));
    vec3 dansLeSymbole = mix(uPoint, uDos, step(0.8, aCible.w));
    vCouleur = mix(mix(surLaSphere, dansLeSymbole, forme), uSurvol, survol);
    float scintille = 0.78 + 0.22 * sin(t * 2.1 + phase * 3.0);
    vAlpha = mix(0.32, 1.0, smoothstep(0.05, 0.7, devant)) * scintille
           * venue * presenceDe(uScroll) * smoothstep(0.0, 0.35, uOuverture);

    // la taille : comme Antimatter à l'accueil, plus petite quand la sphère l'est
    float taille = aGraine.x * 13.0 * (uTaille.y / 900.0) * pow(e / 0.92, 0.6)
                 * (${OEIL.toFixed(1)} / w) * (1.0 + survol);
    gl_PointSize = max(taille, 1.5);
  }`;

  const NUEE_F = `#version 300 es
  precision highp float;
  uniform float uSombre;
  in vec3  vCouleur;
  in float vAlpha;
  out vec4 couleur;

  void main() {
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(q, q);
    if (r2 > 1.0) discard;
    // un cœur net et un halo : le halo est plus large la nuit, où il brille,
    // et presque absent le jour, où il ne ferait qu'une tache
    float coeur = exp(-r2 * 13.0);
    float halo = exp(-r2 * 3.5) * mix(0.05, 0.38, uSombre);
    float a = (coeur + halo) * vAlpha;
    if (a < 0.004) discard;
    // même règle que la lumière : posé le jour, ajouté la nuit
    couleur = vec4(vCouleur * a, a * (1.0 - uSombre * 0.85));
  }`;

  /* ---- La dalle du formulaire -------------------------------------------
     Une plaque de verre fumé, calée sur le rectangle vivant de la carte de
     contact et inclinée avec elle. Son corps tamise ce qui passe derrière,
     pour que le texte reste lisible ; sa tranche biseautée, elle, travaille
     comme une lentille : elle plie le cyclo et l'étale en trois indices.
     C'est de là que vient le verre — un cadre dessiné ne fait qu'un cadre.

     Le quadrilatère est projeté exactement comme le CSS projette la carte
     (perspective de 1500 px autour du point de fuite), sinon la dalle et le
     texte qu'elle porte se décolleraient dès que la carte s'incline.         */
  const DALLE_S = `#version 300 es
  ${COMMUN}
  uniform vec2  uCentre;    // centre de la carte, en pixels de page
  uniform vec2  uDemi;      // demi-largeur, demi-hauteur
  uniform vec2  uOrigine;   // le point de fuite du CSS
  uniform vec3  uPose;      // rx, ry en radians ; z : l'élévation en pixels
  uniform vec2  uEcran;     // la fenêtre, en pixels de page
  uniform float uMargeDalle;

  out vec2 vLocal;

  void main() {
    // quatre coins, en bande de triangles ; y compté vers le haut
    vec2 coin = vec2((gl_VertexID & 1) == 0 ? -1.0 : 1.0,
                     (gl_VertexID & 2) == 0 ? -1.0 : 1.0);
    vLocal = coin * (uDemi + uMargeDalle);

    vec3 p = rotX(uPose.x) * (rotY(uPose.y) * vec3(vLocal, uPose.z));
    vec2 ecran = uCentre + p.xy * vec2(1.0, -1.0);
    ecran = uOrigine + (ecran - uOrigine) * (1500.0 / max(1500.0 - p.z, 1.0));

    vec2 ndc = ecran / uEcran * 2.0 - 1.0;
    gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
  }`;

  const DALLE_F = `#version 300 es
  precision highp float;
  ${COMMUN}
  uniform vec2  uDemi;
  uniform vec3  uPose;
  uniform float uRayon;     // le rayon des coins, en pixels
  uniform float uBiseau;    // la largeur de la tranche
  uniform float uForce;     // 0 la dalle n'est pas là, 1 elle est posée

  in vec2 vLocal;
  out vec4 couleur;

  float rectArrondi(vec2 p, vec2 demi, float r) {
    vec2 q = abs(p) - demi + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  // la pente du champ : elle dit vers où regarde la tranche
  vec2 penteRect(vec2 p, vec2 demi, float r) {
    vec2 q = abs(p) - demi + r;
    vec2 s = sign(p);
    if (q.x > 0.0 && q.y > 0.0) return s * normalize(q);
    return q.x > q.y ? vec2(s.x, 0.0) : vec2(0.0, s.y);
  }

  void main() {
    float d = rectArrondi(vLocal, uDemi, uRayon);
    float frange = max(fwidth(d), 0.0001);
    float couverture = 1.0 - smoothstep(-frange, frange, d);

    // L'ombre portée, décalée vers le bas : elle décolle la carte de la page.
    float dOmbre = rectArrondi(vLocal - vec2(0.0, -16.0), uDemi, uRayon);
    float ombre = smoothstep(52.0, -6.0, dOmbre) * mix(0.14, 0.32, uSombre);

    // La tranche : de 1 au bord à 0 là où la dalle redevient plate.
    float t = clamp(-d / uBiseau, 0.0, 1.0);
    float c = 1.0 - t;
    float galbe = c * c * (3.0 - 2.0 * c);
    vec2 pente = penteRect(vLocal, uDemi, uRayon);
    vec3 n = normalize(vec3(pente * galbe, sqrt(max(1.0 - galbe * galbe, 0.0))));
    n = rotX(uPose.x) * (rotY(uPose.y) * n);

    vec3 rd = normalize(vec3(vLocal * 0.0011, -1.0));
    float ndv = max(dot(-rd, n), 0.0);
    float fresnel = 0.035 + 0.965 * pow(1.0 - ndv, 5.0);

    // Ce que la tranche a devant elle : le cyclo, lampes comprises. Sans les
    // lampes elle n'aurait rien de vif à plier, et le biseau ne serait qu'une
    // bande grise — une bordure dessinée, pas une lentille.
    vec3 dR = refract(rd, n, 1.0 / 1.441);
    vec3 dG = refract(rd, n, 1.0 / 1.470);
    vec3 dB = refract(rd, n, 1.0 / 1.503);
    vec3 refrac = vec3(cyclo(dR).r + lampes(dR).r * 0.26,
                       cyclo(dG).g + lampes(dG).g * 0.26,
                       cyclo(dB).b + lampes(dB).b * 0.26);

    vec3 miroir = reflect(rd, n);
    vec3 reflet = cyclo(miroir) + lampes(miroir) * 0.30;
    // Un éclat serré, pas une nappe : une boîte à lumière large se reflétait
    // tout le long de l'arête du haut et la dalle virait au chrome.
    float eclat = pow(max(dot(miroir, normalize(CLE)), 0.0), 320.0) * 0.95;

    // Le corps : fumé la nuit, givré le jour. C'est lui qui tamise la page
    // pour que le texte garde son contraste. Il s'épaissit vers le bas, comme
    // une dalle posée debout qui prend la lumière par le haut.
    float hauteur = clamp(vLocal.y / max(uDemi.y, 1.0) * 0.5 + 0.5, 0.0, 1.0);
    vec3 fume = mix(vec3(0.985, 0.988, 1.0), vec3(0.105, 0.098, 0.132), uSombre);
    float opacite = mix(0.42, 0.50, uSombre) * mix(1.06, 0.90, hauteur);

    // La face plate reçoit un voile du studio : sans lui la dalle est une
    // plaque de peinture, avec lui elle a une surface.
    // normalisé, impérativement : cyclo() élève son lobe principal à la
    // puissance 110, et la moindre longueur supérieure à 1 part en fumée
    // blanche — c'est ce qui barrait le haut de la dalle.
    vec3 voile = cyclo(normalize(n * 0.55 + vec3(0.0, 0.3, 0.78)));

    // La dalle reste sourde : elle donne le volume, la matière et l'ombre, et
    // c'est l'arête du CSS, par-dessus, qui porte le reflet spéculaire — c'est
    // le partage que fait le skill dont elle vient. Le lui faire porter aussi
    // transformait tout le bord supérieur en barre de chrome : la boîte à
    // lumière est en haut, et un biseau lumineux la renvoyait sur sa longueur.
    vec3 col = fume + voile * mix(0.10, 0.16, uSombre);
    col = mix(col, refrac * 0.70, galbe * 0.52);          // la lèvre réfringente
    col = mix(col, reflet, fresnel * 0.38);
    col += eclat * galbe * 0.55;                          // un éclat serré, pas une nappe

    float a = mix(opacite, 0.64, galbe * galbe) * couverture * uForce;
    float aOmbre = ombre * uForce * (1.0 - couverture);
    float aFin = a + aOmbre * (1.0 - a);
    if (aFin <= 0.002) discard;

    couleur = vec4(col * a, aFin);   // l'ombre est noire : elle n'ajoute rien
  }`;


  /* ---- Outillage WebGL --------------------------------------------------- */
  function compiler(gl, type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('piece.js —', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  function lier(gl, vs, fs) {
    const a = compiler(gl, gl.VERTEX_SHADER, vs);
    const b = compiler(gl, gl.FRAGMENT_SHADER, fs);
    if (!a || !b) return null;
    const p = gl.createProgram();
    gl.attachShader(p, a); gl.attachShader(p, b);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn('piece.js —', gl.getProgramInfoLog(p));
      return null;
    }
    return p;
  }

  const UNIFORMES = ['uTaille', 'uTemps', 'uScroll', 'uSouris', 'uEmprise', 'uOuverture', 'uDescente',
                     'uFondHaut', 'uFondBas', 'uSol', 'uSombre',
                     'uRetrait', 'uCote', 'uVise', 'uEchelleVisee'];

  function reperer(gl, prog, noms) {
    const u = {};
    for (const n of noms) u[n] = gl.getUniformLocation(prog, n);
    return u;
  }

  /* ---- Le symbole --------------------------------------------------------
     Le </> d'Antimatter (antimatterweb.vercel.app), relevé sur une capture :
     deux grands chevrons pleins aux bras coupés à la verticale, et une barre
     épaisse presque droite. Les points remplissent ces trois formes, avec un
     peu de relief. Coordonnées en pixels de la capture ; `centre` et `largeur`
     les ramènent en unités de scène (la sphère a un rayon de 1).            */
  const SYMBOLE = {
    formes: [
      [[440, 345], [115, 695], [440, 1055], [465, 895], [300, 700], [465, 505]],   // <
      [[615, 340], [715, 340], [585, 1060], [475, 1060]],                           // /
      [[770, 345], [1100, 695], [770, 1055], [745, 895], [910, 700], [745, 505]]    // >
    ],
    centre: [607, 700], largeur: 2.2, relief: 0.12
  };

  const dansLaForme = ([x, y], forme) => {
    let dedans = false;
    for (let i = 0, j = forme.length - 1; i < forme.length; j = i++) {
      const [xi, yi] = forme[i], [xj, yj] = forme[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dedans = !dedans;
    }
    return dedans;
  };

  // Des places au hasard dans les trois formes, rangées de haut en bas : on
  // les donne aux points de la sphère rangés de même, si bien que chacun
  // rejoint une place à sa hauteur, sans traverser tout le dessin.
  function placesDansLeSymbole(nombre) {
    const tous = SYMBOLE.formes.flat();
    const xs = tous.map((p) => p[0]), ys = tous.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const echelle = SYMBOLE.largeur / (x1 - x0);
    const places = [];
    while (places.length < nombre) {
      const p = [x0 + Math.random() * (x1 - x0), y0 + Math.random() * (y1 - y0)];
      if (!SYMBOLE.formes.some((f) => dansLaForme(p, f))) continue;
      places.push([(p[0] - SYMBOLE.centre[0]) * echelle, -(p[1] - SYMBOLE.centre[1]) * echelle,
                   (Math.random() * 2 - 1) * SYMBOLE.relief, Math.random()]);
    }
    return places.sort((a, b) => b[1] - a[1]);
  }

  /* ---- La nuée, tirée au sort -------------------------------------------- */
  // Des points répartis au hasard sur la sphère, pas sur une grille : le
  // hasard fait des grappes et des vides, et c'est ce qui la rend vivante.
  // Quelques-uns débordent un peu dedans ou dehors, pour l'épaisseur.
  function semer(nombre) {
    const position = new Float32Array(nombre * 3);
    const derive = new Float32Array(nombre * 3);
    const graine = new Float32Array(nombre * 2);
    const cible = new Float32Array(nombre * 4);
    for (let i = 0; i < nombre; i++) {
      const z = Math.random() * 2 - 1;
      const angle = Math.random() * Math.PI * 2;
      const anneau = Math.sqrt(1 - z * z);
      const epaisseur = 1 + (Math.random() - 0.5) * 0.06;
      position.set([Math.cos(angle) * anneau * epaisseur, z * epaisseur,
                    Math.sin(angle) * anneau * epaisseur], i * 3);
      derive.set([Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1], i * 3);
      graine.set([0.5 + 0.5 * Math.random(), Math.random()], i * 2);
    }
    // chaque point de la sphère reçoit la place du symbole de même rang en hauteur
    const places = placesDansLeSymbole(nombre);
    Array.from({ length: nombre }, (_, i) => i)
      .sort((i, j) => position[j * 3 + 1] - position[i * 3 + 1])
      .forEach((i, rang) => cible.set(places[rang], i * 4));
    return { position, derive, graine, cible };
  }

  /* ---- Mise en route ----------------------------------------------------- */
  function demarrer(canvas, auPremierRendu) {
    const gl = canvas.getContext('webgl2', {
      antialias: true, alpha: true, premultipliedAlpha: true, depth: false,
      powerPreference: 'high-performance'
    });
    if (!gl) return false;

    const progNuee  = lier(gl, NUEE_S, NUEE_F);
    const progDalle = lier(gl, DALLE_S, DALLE_F);
    if (!progNuee || !progDalle) return false;

    const PALETTE = ['uPoint', 'uDos', 'uSurvol'];
    const uN = reperer(gl, progNuee, UNIFORMES.concat(['uEchelle', 'uForme'], PALETTE));
    const uD = reperer(gl, progDalle, UNIFORMES.concat(
      ['uCentre', 'uDemi', 'uOrigine', 'uPose', 'uEcran', 'uMargeDalle',
       'uRayon', 'uBiseau', 'uForce']));

    const reglages = new URLSearchParams(location.search);
    const petitEcran = window.matchMedia('(max-width: 820px)').matches;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const modeste = petitEcran || (navigator.hardwareConcurrency || 8) < 4;

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // La nuée : trois attributs, posés une fois pour toutes.
    const nombre = modeste ? NUEE_LEGERE : NUEE;
    const semis = semer(nombre);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const attribut = (nom, data, taille) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const l = gl.getAttribLocation(progNuee, nom);
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, taille, gl.FLOAT, false, 0, 0);
    };
    attribut('aPosition', semis.position, 3);
    attribut('aDerive', semis.derive, 3);
    attribut('aGraine', semis.graine, 2);
    attribut('aCible', semis.cible, 4);
    gl.bindVertexArray(null);

    // ?densite=4 — suréchantillonne, pour juger un rendu à la loupe
    let densite = Math.min(window.devicePixelRatio || 1, petitEcran ? 1.5 : 2);
    const forcee = parseFloat(reglages.get('densite'));
    if (forcee > 0) densite = forcee;

    function redimensionner() {
      const l = Math.round(canvas.clientWidth * densite);
      const h = Math.round(canvas.clientHeight * densite);
      if (canvas.width !== l || canvas.height !== h) {
        canvas.width = l; canvas.height = h;
        gl.viewport(0, 0, l, h);
      }
    }

    // Teintes du cyclo et de la sphère : valeur affichée et valeur visée,
    // pour que le passage d'un thème à l'autre se fasse au rythme du CSS.
    const teintes = {
      haut: [0.72, 0.72, 0.75], bas: [0.90, 0.90, 0.92], sol: [0.36, 0.37, 0.41],
      uPoint: [0.1, 0.12, 0.23], uDos: [0.42, 0.36, 1], uSurvol: [0.1, 0.14, 1],
      sombre: 0
    };
    const NOMS_TEINTES = Object.keys(teintes).filter((n) => n !== 'sombre');
    const vise = JSON.parse(JSON.stringify(teintes));
    let premierTheme = true;

    let retrait = 0, retraitLisse = 0;
    let cote = 1, coteLisse = 1, premierCote = true;
    const point = [0, 0, 0], pointLisse = [0, 0, 0];
    let echelleVisee = 1, echelleViseeLisse = 1, premierVise = true;

    // La dalle du formulaire : ce que la page lui dit de sa carte, image après
    // image. Tant que la force est nulle, le programme n'est même pas lancé.
    const MARGE_DALLE = 56;          // le débord du quadrilatère, pour l'ombre
    const dalleEtat = {
      centre: [0, 0], demi: [0, 0], origine: [0, 0], pose: [0, 0, 0],
      rayon: 30, biseau: 19, force: 0
    };

    let descente = 0, descenteLisse = 0;
    let scroll = 0, scrollLisse = 0;
    // La souris ou le doigt, en coordonnées d'écran. `emprise` dit s'il est là :
    // quand il s'en va, les points se referment sur place, en douceur.
    let sourisX = 0, sourisY = 0, sourisLisseX = 0, sourisLisseY = 0;
    let emprise = 0, empriseVisee = 0;
    // le temps qu'un doigt doit rester posé pour écarter les points, en ms
    const ATTENTE_DOIGT = 140;

    // Le va-et-vient entre la sphère et le symbole </>, en ms : la sphère tient,
    // les points passent au symbole, le symbole tient, ils reviennent.
    const CYCLE = { sphere: 5000, passage: 2600, symbole: 4200 };
    function formeA(ms) {
      const { sphere, passage, symbole } = CYCLE;
      const t = ms % (sphere + symbole + 2 * passage);
      if (t < sphere) return 0;
      if (t < sphere + passage) return (t - sphere) / passage;
      if (t < sphere + passage + symbole) return 1;
      return 1 - (t - sphere - passage - symbole) / passage;
    }
    let ouverture = 0, cible = 0;
    let premier = true, visible = true;
    // Couverte par le sol de la page : rien de ce qu'on dessinerait ne se
    // verrait. La page le dit à chaque défilement (`cacher`).
    let cachee = false;
    // Tout ce dont l'image dépend quand la sphère est absente : si rien n'a
    // bougé, l'image précédente reste affichée telle quelle. Tant que la
    // sphère est là, elle respire, et chaque image est redessinée.
    const releve = new Float64Array(64), precedent = new Float64Array(64).fill(NaN);

    function majScroll() {
      const course = document.body.scrollHeight - window.innerHeight;
      scroll = course > 0 ? Math.min(window.scrollY / course, 1) : 0;
    }
    addEventListener('scroll', majScroll, { passive: true });
    addEventListener('resize', majScroll);
    majScroll();

    if (!calme) {
      const placer = (e) => {
        const r = canvas.getBoundingClientRect();
        sourisX = ((e.clientX - r.left) / r.width) * 2 - 1;
        sourisY = 1 - ((e.clientY - r.top) / r.height) * 2;
        // Revenue d'ailleurs, elle se pose d'un coup : sinon elle traverserait la
        // sphère depuis sa dernière place et l'ouvrirait en deux.
        if (emprise < 0.02) { sourisLisseX = sourisX; sourisLisseY = sourisY; }
      };
      // Un doigt qui se pose commence peut-être un défilement : on attend un
      // instant avant d'écarter les points. S'il glisse, la page le prend avant.
      let attente = 0;
      const lever = () => { clearTimeout(attente); empriseVisee = 0; };
      addEventListener('pointerdown', (e) => {
        placer(e);
        if (e.pointerType === 'mouse') { empriseVisee = 1; return; }
        clearTimeout(attente);
        attente = setTimeout(() => { empriseVisee = 1; }, ATTENTE_DOIGT);
      }, { passive: true });
      addEventListener('pointermove', (e) => {
        placer(e);
        if (e.pointerType === 'mouse') empriseVisee = 1;
      }, { passive: true });
      // Un doigt ne survole pas : quand il se lève, ou que la page défile, il est parti.
      addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') lever(); }, { passive: true });
      addEventListener('pointercancel', lever, { passive: true });
      document.documentElement.addEventListener('pointerleave', lever);
    }
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

    const depart = performance.now();
    let dernier = depart, lentes = 0;

    // Les uniformes communs, versés dans l'un ou l'autre programme.
    function verser(u, maintenant) {
      gl.uniform2f(u.uTaille, canvas.width, canvas.height);
      gl.uniform1f(u.uTemps, calme ? 0.0 : (maintenant - depart) / 1000);
      gl.uniform1f(u.uScroll, scrollLisse);
      gl.uniform2f(u.uSouris, sourisLisseX, sourisLisseY);
      gl.uniform1f(u.uEmprise, emprise);
      gl.uniform1f(u.uOuverture, calme ? 1.0 : ouverture);
      gl.uniform1f(u.uDescente, descenteLisse);
      gl.uniform1f(u.uRetrait, retraitLisse);
      gl.uniform1f(u.uCote, coteLisse);
      gl.uniform3fv(u.uVise, pointLisse);
      gl.uniform1f(u.uEchelleVisee, echelleViseeLisse);
      gl.uniform3fv(u.uFondHaut, teintes.haut);
      gl.uniform3fv(u.uFondBas, teintes.bas);
      gl.uniform3fv(u.uSol, teintes.sol);
      gl.uniform1f(u.uSombre, teintes.sombre);
      if (u.uEchelle) gl.uniform1f(u.uEchelle, 1.0);
      for (const nom of PALETTE) if (u[nom]) gl.uniform3fv(u[nom], teintes[nom]);
    }

    function lisser(dt) {
      scrollLisse += (scroll - scrollLisse) * Math.min(dt * 6.0, 1);
      // à peine lissée : elle doit coller à la molette, pas la suivre de loin
      descenteLisse += (descente - descenteLisse) * Math.min(dt * 9.0, 1);
      // la souris reste vive : les points doivent s'écarter sous le geste
      const ks = Math.min(dt * 7.0, 1);
      sourisLisseX += (sourisX - sourisLisseX) * ks;
      sourisLisseY += (sourisY - sourisLisseY) * ks;
      emprise += (empriseVisee - emprise) * ks;
      if (Math.abs(empriseVisee - emprise) < 0.002) emprise = empriseVisee;
      ouverture += (cible - ouverture) * Math.min(dt * 1.4, 1);
      retraitLisse += (retrait - retraitLisse) * Math.min(dt * 5.0, 1);
      coteLisse += (cote - coteLisse) * Math.min(dt * 2.6, 1);
      const kv = Math.min(dt * 8.0, 1);
      for (let i = 0; i < 3; i++) pointLisse[i] += (point[i] - pointLisse[i]) * kv;
      echelleViseeLisse += (echelleVisee - echelleViseeLisse) * kv;

      const k = Math.min(dt * 4.0, 1);
      for (const nom of NOMS_TEINTES) {
        for (let i = 0; i < 3; i++) teintes[nom][i] += (vise[nom][i] - teintes[nom][i]) * k;
      }
      teintes.sombre += (vise.sombre - teintes.sombre) * k;
    }

    // Faut-il redessiner ? Toujours quand la sphère est à l'écran et vit ;
    // sinon, seulement si quelque chose a changé.
    function aRedessiner(spherePresente) {
      if (premier || (spherePresente && !calme)) return true;
      let n = 0;
      const noter = (v) => { releve[n++] = v; };
      noter(canvas.width); noter(canvas.height);
      noter(scrollLisse); noter(descenteLisse); noter(ouverture); noter(retraitLisse);
      noter(coteLisse); pointLisse.forEach(noter); noter(echelleViseeLisse);
      for (const nom of NOMS_TEINTES) teintes[nom].forEach(noter);
      noter(teintes.sombre);
      noter(dalleEtat.force); dalleEtat.centre.forEach(noter); dalleEtat.demi.forEach(noter);
      dalleEtat.origine.forEach(noter); dalleEtat.pose.forEach(noter);
      noter(dalleEtat.rayon);
      let bouge = false;
      for (let i = 0; i < n && !bouge; i++) bouge = !(Math.abs(releve[i] - precedent[i]) < 1e-5);
      if (bouge) precedent.set(releve.subarray(0, n));
      return bouge;
    }

    function dessiner(maintenant) {
      requestAnimationFrame(dessiner);
      if (!visible) { dernier = maintenant; return; }

      const dt = Math.min((maintenant - dernier) / 1000, 0.1);
      dernier = maintenant;

      // si l'image coûte trop cher, on baisse la définition une seule fois
      if (dt > 0.034 && densite > 0.85) {
        if (++lentes > 45) { densite = Math.max(0.8, densite - 0.35); lentes = 0; redimensionner(); }
      } else if (lentes > 0) { lentes--; }

      redimensionner();
      lisser(dt);

      if (cachee && !premier) return;
      const spherePresente = retraitLisse < 0.995;
      if (!aRedessiner(spherePresente)) return;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (spherePresente) {
        // la nuée, sans tri : chaque point s'ajoute ou se pose, l'ordre
        //    ne change rien à l'œil
        gl.useProgram(progNuee);
        verser(uN, maintenant);
        gl.uniform1f(uN.uForme, calme ? 0.0 : formeA(maintenant - depart));
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.POINTS, 0, nombre);
        gl.bindVertexArray(null);
      }

      // 3. la dalle de verre du formulaire, à plat devant tout le reste de la
      //    scène — mais sous la page, puisque la toile vit sous elle.
      if (dalleEtat.force > 0.002) {
        gl.useProgram(progDalle);
        verser(uD, maintenant);
        gl.uniform2fv(uD.uCentre, dalleEtat.centre);
        gl.uniform2fv(uD.uDemi, dalleEtat.demi);
        gl.uniform2fv(uD.uOrigine, dalleEtat.origine);
        gl.uniform3fv(uD.uPose, dalleEtat.pose);
        // La taille de la toile, pas celle de la fenêtre : innerWidth compte la
        // barre de défilement, que la toile n'occupe pas.
        gl.uniform2f(uD.uEcran, canvas.clientWidth, canvas.clientHeight);
        gl.uniform1f(uD.uMargeDalle, MARGE_DALLE);
        gl.uniform1f(uD.uRayon, dalleEtat.rayon);
        gl.uniform1f(uD.uBiseau, dalleEtat.biseau);
        gl.uniform1f(uD.uForce, dalleEtat.force);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // La nuée est prête dès la première image : l'écran de chargement peut
      // se lever.
      if (premier) {
        premier = false;
        if (auPremierRendu) auPremierRendu();
      }
    }

    redimensionner();
    requestAnimationFrame(dessiner);

    return {
      poser() { cible = 1; },

      // Où en est la pièce de son voyage : 0 elle est à l'accueil, 1 elle est
      // rangée sur le côté. La page calcule cette valeur depuis le scroll.
      descendre(v) { descente = Math.max(0, Math.min(1, v)); },

      // 0 la pièce reste, 1 elle laisse la place à une section qui prend l'écran
      retrait(v) { retrait = Math.max(0, Math.min(1, v)); },

      // true : la toile est entièrement couverte, plus rien n'est dessiné
      cacher(v) { cachee = !!v; },

      // +1 : la pièce se tient à droite. -1 : elle passe à gauche.
      cote(v) {
        cote = v;
        if (premierCote) { premierCote = false; coteLisse = v; }
      },

      // Vise un point de l'écran, en coordonnées du shader, avec une emprise
      // (0 : la pièce suit son ancrage habituel, 1 : elle s'y pose).
      viser(x, y, emprise, echelle) {
        point[0] = x; point[1] = y; point[2] = emprise;
        echelleVisee = echelle;
        // On se cale d'un coup au tout premier relevé — avant cela il n'y a
        // rien à l'écran. Ensuite tout se fait en glissant.
        if (premierVise) {
          premierVise = false;
          pointLisse[0] = x; pointLisse[1] = y; pointLisse[2] = emprise;
          echelleViseeLisse = echelle;
        }
      },

      // La carte de contact dit où elle est et comment elle penche ; la dalle
      // de verre se cale dessous. Tout est en pixels de page.
      //   centre, demi : le rectangle non transformé de la carte
      //   origine      : le point de fuite du CSS
      //   pose         : rx, ry en radians, et l'élévation en pixels
      // L'axe des y du CSS descend, celui du shader monte : rx change de signe.
      dalle(e) {
        if (!e || !e.force) { dalleEtat.force = 0; return; }
        dalleEtat.centre[0] = e.centre[0]; dalleEtat.centre[1] = e.centre[1];
        dalleEtat.demi[0] = e.demi[0];     dalleEtat.demi[1] = e.demi[1];
        dalleEtat.origine[0] = e.origine[0]; dalleEtat.origine[1] = e.origine[1];
        dalleEtat.pose[0] = -e.pose[0]; dalleEtat.pose[1] = e.pose[1]; dalleEtat.pose[2] = e.pose[2];
        if (e.rayon) dalleEtat.rayon = e.rayon;
        dalleEtat.force = Math.max(0, Math.min(1, e.force));
      },

      // Le thème vient du CSS : les trois couleurs du cyclo en 0..1, le témoin
      // sombre, et la palette de la sphère (voir --sphere-*).
      eclairage(haut, bas, sol, sombre, palette) {
        Object.assign(vise, { haut, bas, sol, sombre }, palette || {});
        if (premierTheme) {
          premierTheme = false;
          for (const nom of NOMS_TEINTES) teintes[nom] = vise[nom].slice();
          teintes.sombre = sombre;
        }
      }
    };
  }

  return { demarrer };
})();
