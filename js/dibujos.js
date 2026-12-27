/* Dibujos propios de los ejercicios: un esqueleto articulado con ángulos.
 * Ángulos en grados desde la articulación: 0 abajo, 90 derecha, 180 arriba, -90 izquierda.
 * Postura: { T: tronco (de cadera a hombro), a/b: pierna cercana/lejana [muslo, espinilla],
 *            m/n: brazo cercano/lejano [brazo, antebrazo], en: [articulación fija, x, y] }
 * Un brazo o pierna también puede ser {x, y, d}: alcanza ese punto doblando hacia el lado d. */
(function (root) {
  'use strict';
  const L = { T: 27, C: 12, mu: 19, es: 19, br: 13, an: 12 };
  const R = Math.PI / 180, va = (p, g, l) => [p[0] + l * Math.sin(g * R), p[1] + l * Math.cos(g * R)];

  function alcanzar(p, o, l1, l2) {
    const dx = o.x - p[0], dy = o.y - p[1], d = Math.min(l1 + l2 - 0.01, Math.hypot(dx, dy)), base = Math.atan2(dy, dx);
    const ang = base + (o.d || 1) * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
    const c = [p[0] + l1 * Math.cos(ang), p[1] + l1 * Math.sin(ang)];
    return [c, [p[0] + d * Math.cos(base), p[1] + d * Math.sin(base)]];
  }
  /** Calcula las articulaciones de una postura. */
  function armar(q, frente) {
    const hacer = (cad) => {
      const j = { cad }, w = frente ? 1 : 0, mu = q.mu || L.mu;
      j.hom = va(cad, q.T, L.T); j.cab = va(j.hom, q.C == null ? q.T : q.C, L.C);
      const pata = (o, s) => { const i = [cad[0] + 4.5 * s * w, cad[1]]; if (!Array.isArray(o)) return [i, ...alcanzar(i, o, mu, L.es)]; const r = va(i, o[0], mu); return [i, r, va(r, o[1], L.es)]; };
      const brazo = (o, s) => { const i = [j.hom[0] + 8 * s * w, j.hom[1] + 1.5 * w]; if (!Array.isArray(o)) return [i, ...alcanzar(i, o, L.br, L.an)]; const r = va(i, o[0], L.br); return [i, r, va(r, o[1], L.an)]; };
      const esp = (o) => (frente && Array.isArray(o) ? o.map((g) => -g) : o);
      j.a = pata(q.a, 1); j.b = pata(q.b || esp(q.a), -1); j.m = brazo(q.m, 1); j.n = brazo(q.n || esp(q.m), -1);
      Object.assign(j, { pie: j.a[2], pie2: j.b[2], mano: j.m[2], mano2: j.n[2], rod: j.a[1] });
      return j;
    };
    const [n, x, y] = q.en, p = hacer([0, 0])[n];
    return hacer([x - p[0], y - p[1]]);
  }

  /* ---- posturas de partida que se repiten ---- */
  const PIE = { T: 180, a: [0, 0], m: [-6, 8], en: ['pie', 60, 90] };
  const SEN = { T: 180, a: [90, 0], m: [15, 45], en: ['cad', 48, 71] };
  const SUP = { T: -90, a: [150, 15], m: [90, 90], en: ['hom', 32, 86] };
  const CUA = { T: 97, a: [0, -90], m: [0, 0], en: ['mano2', 85, 90] };
  const de = (b, o) => Object.assign({}, b, o);
  const SQ = { T: 150, a: [88, -22], m: [90, 90], en: ['pie', 62, 90] };
  const PECHO = [45, -62], GUARDIA = [35, 150];

  // id: [inicio, final | null si se mantiene, objetos, frente]
  const D = {
    sentsilla: [de(PIE, { m: [80, 90], en: ['pie', 62, 90] }), de(SQ, { T: 158, a: [85, -12] }), ['silla:46']],
    sentadilla: [de(PIE, { m: [80, 90], en: ['pie', 62, 90] }), SQ],
    goblet: [de(PIE, { m: [15, 145], en: ['pie', 62, 90] }), de(SQ, { m: [10, 135] }), ['pesa']],
    zancada: [de(PIE, { en: ['pie', 72, 90] }), { T: 180, a: [85, 0], b: [-3, -88], m: [30, 80], n: [-30, 40], en: ['pie', 72, 90] }],
    subirstep: [{ T: 172, a: [70, -5], b: [-2, -2], m: [-20, 30], n: [30, 80], en: ['pie', 70, 77] }, de(PIE, { en: ['pie', 70, 77] }), ['escalon']],
    extpierna: [de(SEN, { m: [-12, 5] }), de(SEN, { a: [90, 82], b: [90, 0], m: [-12, 5] }), ['silla:48']],
    abduccion: [{ T: -90, a: [90, 90], m: [75, 100], n: [-95, -80], en: ['cad', 58, 85] }, { T: -90, a: [128, 128], b: [90, 90], m: [75, 100], n: [-95, -80], en: ['cad', 58, 85] }],
    gemelos: [de(PIE, { m: [70, 85] }), de(PIE, { m: [70, 85], en: ['pie', 60, 82], punta: [5, 8] }), ['pared:87']],
    puente: [SUP, de(SUP, { T: -52, C: -90, a: [98, 5] })],
    puentesolo: [de(SUP, { b: [125, 125] }), de(SUP, { T: -52, C: -90, a: [98, 5], b: [112, 112] })],
    rumano: [de(PIE, { m: [4, 4] }), { T: 108, a: [14, 0], m: [0, 0], en: ['pie', 58, 90] }, ['pesa']],
    swing: [{ T: 118, a: [32, -12], m: [-32, -32], en: ['pie', 56, 90] }, de(PIE, { m: [86, 86], en: ['pie', 56, 90] }), ['rusa']],
    patada: [de(PIE, { m: [70, 85], en: ['pie2', 60, 90] }), { T: 174, a: [-32, -32], b: [0, 0], m: [66, 85], en: ['pie2', 60, 90] }, ['pared:88']],
    almeja: [{ T: -90, a: [50, 110], m: [60, 100], n: [-95, -80], en: ['cad', 55, 70] }, { T: -90, a: [130, 45], b: [50, 110], m: [60, 100], n: [-95, -80], en: ['cad', 55, 70] }, ['suelo']],
    flexpared: [{ T: 160, a: [-20, -20], m: [90, 90], en: ['pie', 40, 90] }, { T: 150, a: [-30, -30], m: { x: 87, y: 29, d: 1 }, en: ['pie', 40, 90] }, ['pared:89']],
    flexrod: [{ T: 120, a: [-60, -115], m: [0, 0], en: ['mano', 85, 90] }, { T: 104, a: [-74, -115], m: [-62, 62], en: ['mano', 85, 90] }],
    flexion: [{ T: 112.6, a: [-67.4, -67.4], m: [0, 0], en: ['mano', 92, 90] }, { T: 101, a: [-79, -79], m: [-62, 62], en: ['mano', 92, 90] }],
    presssuelo: [de(SUP, { m: [100, 180] }), de(SUP, { m: [180, 180] }), ['pesa']],
    presshombro: [de(SEN, { m: [30, 172] }), de(SEN, { m: [176, 180] }), ['silla:48', 'pesa']],
    pressgoma: [de(PIE, { m: [-35, 88] }), de(PIE, { m: [88, 90] }), ['gomaesp']],
    punos: [de(PIE, { a: [16, 4], b: [-14, -18], m: GUARDIA, n: GUARDIA }), de(PIE, { a: [16, 4], b: [-14, -18], m: [90, 90], n: GUARDIA })],
    remogoma: [de(PIE, { m: [82, 86], en: ['pie', 44, 90] }), de(PIE, { m: [-45, 88], en: ['pie', 44, 90] }), ['gomapared:108']],
    remomanc: [{ T: 110, a: [4, 0], b: [-14, -14], m: [0, 0], n: [8, 0], en: ['pie', 48, 90] }, { T: 110, a: [4, 0], b: [-14, -14], m: [-88, 0], n: [8, 0], en: ['pie', 48, 90] }, ['apoyo', 'pesa']],
    abregoma: [de(PIE, { a: [7, 2], m: PECHO }), de(PIE, { a: [7, 2], m: [88, 92] }), ['gomamanos'], 1],
    dominada: [{ T: 180, a: [8, -78], m: [178, 180], en: ['mano', 60, 14] }, { T: 184, a: [8, -78], m: [50, 192], en: ['mano', 60, 14] }, ['barra']],
    superman: [{ T: 90, a: [-90, -90], m: [90, 90], en: ['cad', 50, 87] }, { T: 104, C: 112, a: [-103, -103], m: [106, 108], en: ['cad', 50, 87] }],
    angelpared: [de(PIE, { a: [7, 2], m: [82, 180] }), de(PIE, { a: [7, 2], m: [150, 176] }), ['fondo'], 1],
    retraccion: [de(PIE, { m: [18, 40] }), de(PIE, { T: 183, m: [-42, 15] })],
    deadbug: [de(SUP, { a: [176, 90], m: [180, 180] }), de(SUP, { a: [102, 98], b: [176, 90], m: [180, 180], n: [-112, -108] })],
    birddog: [CUA, de(CUA, { a: [0, -90], b: [-93, -93], m: [96, 96], n: [0, 0] })],
    plancharod: [{ T: 101, a: [-66, -112], m: [0, 90], en: ['mano', 97, 90] }, null],
    plancha: [{ T: 101.5, a: [-78.5, -78.5], m: [0, 90], en: ['mano', 104, 90] }, null],
    lateral: [{ T: 96, a: [-72, -90], m: [100, 120], n: [0, 90], en: ['mano2', 97, 90] }, { T: 108, a: [-68, -90], m: [180, 180], n: [0, 90], en: ['mano2', 97, 90] }],
    fitplancha: [{ T: 128, a: [-52, -52], m: [0, 90], en: ['mano', 92, 63] }, null, ['pelota']],
    vacio: [de(SEN, { m: [-25, 68] }), null, ['silla:48']],
    marcha: [de(PIE, { a: [80, 0], b: [0, 0], m: [-35, 40], n: [35, 110], en: ['pie2', 58, 90] }), de(PIE, { a: [0, 0], b: [80, 0], m: [35, 110], n: [-35, 40], en: ['pie', 58, 90] })],
    pasolat: [de(PIE, { a: [6, 2], m: PECHO, en: ['cad', 60, 52] }), { T: 176, a: [42, 6], b: [-24, -20], m: [40, 60], n: [-50, 40], en: ['cad', 64, 56] }, ['flechas'], 1],
    boxeo: [de(SEN, { m: GUARDIA, n: GUARDIA }), de(SEN, { m: [90, 92], n: GUARDIA }), ['silla:48']],
    bici: [{ T: 158, a: { x: 62, y: 86, d: -1 }, b: { x: 58, y: 70, d: -1 }, m: { x: 80, y: 42, d: 1 }, en: ['cad', 46, 51] }, { T: 158, a: { x: 58, y: 70, d: -1 }, b: { x: 62, y: 86, d: -1 }, m: { x: 80, y: 42, d: 1 }, en: ['cad', 46, 51] }, ['bici']],
    cinta: [{ T: 174, a: [26, 12], b: [-14, -42], m: [-35, 40], n: [35, 100], en: ['cad', 55, 48] }, { T: 174, a: [-14, -42], b: [26, 12], m: [35, 100], n: [-35, 40], en: ['cad', 55, 48] }, ['cinta']],
    comba: [de(PIE, { m: [-8, 62] }), de(PIE, { m: [-8, 62], en: ['pie', 60, 80], punta: [4, 5] }), ['comba']],
    jacks: [de(PIE, { a: [3, 0], m: [10, 5] }), { T: 180, a: [30, 26], m: [148, 160], en: ['cad', 60, 54] }, null, 1],
    escalador: [{ T: 112.6, a: [62, -72], b: [-67.4, -67.4], m: [0, 0], en: ['mano', 92, 90] }, { T: 112.6, a: [-67.4, -67.4], b: [62, -72], m: [0, 0], en: ['mano', 92, 90] }],
    brazoscirc: [{ T: 165, a: [12, -8], m: [82, 86], en: ['pie', 54, 90] }, { T: 178, a: [8, -6], m: [-50, 80], en: ['pie', 54, 90] }],
    respira: [de(PIE, { a: [7, 2], m: PECHO }), de(PIE, { a: [7, 2], m: [105, 112] }), null, 1],
    circhombro: [de(PIE, { a: [7, 2], m: [14, 4] }), null, ['giro:44:27', 'giro:76:27'], 1],
    gato: [de(CUA, { C: 45, curva: -11 }), de(CUA, { C: 125, curva: 8 })],
    circcadera: [{ T: 187, a: [12, 6], b: [2, 0], m: [48, -58], en: ['cad', 55, 53] }, { T: 173, a: [-2, 0], b: [-12, -6], m: [48, -58], en: ['cad', 65, 53] }, ['flechas'], 1],
    tobillos: [de(SEN, { a: [85, 55], b: [90, 0], m: [-12, 5] }), null, ['silla:48', 'giro:84:83']],
    giros: [{ T: 180, mu: 7, a: [40, 0], m: [70, -70], n: [-88, -92], en: ['pie', 69, 90] }, { T: 180, mu: 7, a: [40, 0], m: [88, 92], n: [-70, 70], en: ['pie', 69, 90] }, ['banco'], 1],
    isquios: [de(SEN, { a: [62, 62], b: [90, 0], m: [15, 45] }), de(SEN, { T: 138, a: [62, 62], b: [90, 0], m: [48, 55] }), ['silla:48']],
    pecho: [de(PIE, { a: [7, 2], m: [90, 180], n: [-12, 0] }), { T: 187, a: [4, 0], b: [-10, -4], m: [100, 180], n: [-14, 0], en: ['mano', 81, 14.5] }, ['pared:84'], 1],
    nino: [{ T: 178, a: [62, -90], m: [18, 45], en: ['pie', 40, 88] }, { T: 84, C: 72, a: [62, -90], m: [88, 78], en: ['pie', 40, 88] }],
    calma: [de(SEN, { m: [-25, 68] }), null, ['silla:48']],
    abrazo: [SUP, de(SUP, { a: [204, 82], m: { x: 53, y: 72, d: 1 } })],
  };
  const ALTOS = ['subirstep', 'gemelos', 'dominada', 'comba']; // necesitan aire por arriba
  // Búsquedas cuyo nombre en español daría resultados confusos
  const BUSCAR = { deadbug: 'dead bug abdominales', birddog: 'bird dog', gato: 'gato camello espalda', almeja: 'clamshell glúteo', nino: 'postura del niño yoga', goblet: 'sentadilla goblet', escalador: 'mountain climbers', vacio: 'activar transverso abdominal sentado', angelpared: 'wall angels', calma: 'respiración diafragmática relajación', respira: 'respiración con apertura de brazos', brazoscirc: 'remo de pie sin material', punos: 'shadow boxing principiantes', retraccion: 'retracción escapular', patada: 'extensión de cadera de pie glúteo', superman: 'superman lumbares' };

  const f = (n) => n.toFixed(1), M = (ps) => 'M' + ps.map((p) => f(p[0]) + ' ' + f(p[1])).join('L');
  const linea = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}"/>`;
  function objetos(l, js) {
    let fijo = '', movil = []; const suelo = !l.includes('suelo');
    for (const o of l) {
      const [n, x, y] = o.split(':').map((v, i) => (i ? +v : v));
      if (n === 'silla') fijo += linea(x - 11, 76, x + 9, 76) + linea(x - 11, 46, x - 11, 91) + linea(x + 8, 76, x + 8, 91);
      if (n === 'apoyo') fijo += linea(74, 73, 98, 73) + linea(77, 73, 77, 91) + linea(95, 73, 95, 91);
      if (n === 'banco') fijo += linea(44, 74, 76, 74) + linea(47, 74, 47, 91) + linea(73, 74, 73, 91);
      if (n === 'escalon') fijo += '<path d="M60 91V80H92V91"/>';
      if (n === 'pared') fijo += linea(x, 4, x, 91);
      if (n === 'fondo') fijo += '<path d="M28 91V4H92V91" opacity=".45"/>';
      if (n === 'suelo') fijo += '<path d="M14 88L26 58H112L100 88Z" opacity=".6"/>';
      if (n === 'barra') fijo += '<circle cx="60" cy="14" r="2.5"/>' + linea(34, 14, 86, 14);
      if (n === 'pelota') fijo += '<circle cx="86" cy="78" r="13"/>';
      if (n === 'bici') fijo += '<circle cx="60" cy="78" r="8"/><path d="M36 54H54M46 54L60 78L80 60M80 42L82 62L88 91M60 78L40 91M74 42H84"/>';
      if (n === 'cinta') fijo += '<path d="M20 88H88L98 40H88"/>';
      if (n === 'giro') fijo += `<path d="M${x - 7} ${y - 4}A8 8 0 1 1 ${x - 6} ${y + 6}M${x - 11} ${y + 3}L${x - 6} ${y + 6}L${x - 4} ${y + 1}"/>`;
      if (n === 'flechas') fijo += '<path d="M22 50H12L16 46M12 50L16 54M98 50H108L104 46M108 50L104 54"/>';
      if (n === 'pesa') movil.push(js.map((j) => { const [a, b] = j.mano; return M([[a - 5, b], [a + 5, b]]) + M([[a - 5, b - 3], [a - 5, b + 3]]) + M([[a + 5, b - 3], [a + 5, b + 3]]); }));
      if (n === 'rusa') movil.push(js.map((j) => { const p = j.mano, q = [p[0] + (p[0] - j.hom[0]) * 0.22, p[1] + (p[1] - j.hom[1]) * 0.22]; return M([[q[0] - 3, q[1]], [q[0], q[1] + 3], [q[0] + 3, q[1]], [q[0], q[1] - 3], [q[0] - 3, q[1]]]); }));
      if (n === 'gomaesp') movil.push(js.map((j) => M([[j.hom[0] - 4, j.hom[1] + 5], j.mano])));
      if (n === 'gomapared') { fijo += linea(x, 4, x, 91); movil.push(js.map((j) => M([j.mano, [x, 32]]))); }
      if (n === 'gomamanos') movil.push(js.map((j) => M([j.mano2, j.mano])));
      if (n === 'comba') movil.push(js.map((j) => { const [a, b] = j.mano, h = j.pie[1] < 85 ? 104 : -14; return `M${f(a)} ${f(b)}C${f(a + 34)} ${h} ${f(a - 46)} ${h} ${f(a - 6)} ${f(b)}`; }));
    }
    return { fijo: (suelo ? '<path class="s" d="M6 93H114"/>' : '') + fijo, movil };
  }
  const anima = (at, vs) => (vs.length > 1 ? `<animate attributeName="${at}" values="${vs[0]};${vs[0]};${vs[1]};${vs[1]};${vs[0]}" keyTimes="0;.15;.45;.6;1" dur="3.6s" repeatCount="indefinite"/>` : '');

  /** SVG de una lista de posturas: una = fija; dos = animada entre ambas. */
  function pintar(id, qs, titulo) {
    const [, , ob, fr] = D[id], js = qs.map((q) => armar(q, fr)), o = objetos(ob || [], js);
    const trazo = (cl, ds) => `<path class="${cl}" d="${ds[0]}">${anima('d', ds)}</path>`;
    const brazo = (k) => js.map((j) => M(j[k]));
    // La punta del pie se dibuja de lado y solo si el pie apoya (espinilla casi vertical)
    const pierna = (k) => js.map((j, i) => { const [, ro, pi] = j[k], recta = Math.abs(Math.atan2(pi[0] - ro[0], pi[1] - ro[1])) < 0.65, v = fr || !recta ? [0, 0] : qs[i].punta || [6, 0]; return M([...j[k], [pi[0] + v[0], pi[1] + v[1]]]); });
    const tronco = js.map((j, i) => (fr ? M([j.m[0], j.n[0], j.b[0], j.a[0], j.m[0]]) + 'Z'
      : `M${f(j.hom[0])} ${f(j.hom[1])}Q${f((j.hom[0] + j.cad[0]) / 2)} ${f((j.hom[1] + j.cad[1]) / 2 + 2 * (qs[i].curva || 0))} ${f(j.cad[0])} ${f(j.cad[1])}`));
    return `<svg class="fig" viewBox="${ALTOS.includes(id) ? '-10 -16 140 112' : '0 0 120 96'}" role="img" aria-label="${titulo}"><g class="o">${o.fijo}</g>
      ${trazo(fr ? 'c' : 'l', pierna('b'))}${trazo(fr ? 'c' : 'l', brazo('n'))}${trazo(fr ? 't f' : 't', tronco)}${trazo('c', pierna('a'))}
      <circle class="k" cx="${f(js[0].cab[0])}" cy="${f(js[0].cab[1])}" r="6.5">${anima('cx', js.map((j) => f(j.cab[0])))}${anima('cy', js.map((j) => f(j.cab[1])))}</circle>
      <g class="o">${o.movil.map((ds) => trazo('', ds)).join('')}</g>${trazo('c', brazo('m'))}</svg>`;
  }
  /** Dos viñetas fijas (inicio y final), o una si la postura se mantiene. */
  function vinetas(e) {
    const [a, b] = D[e.id];
    return `<div class="vinetas">${(b ? [[a, 'Inicio'], [b, 'Final']] : [[a, 'Mantén']]).map(([q, t]) => `<figure>${pintar(e.id, [q], `${e.nombre}: ${t.toLowerCase()}`)}<figcaption>${t}</figcaption></figure>`).join('')}</div>`;
  }
  const animado = (e) => { const [a, b] = D[e.id]; return b ? pintar(e.id, [a, b], e.nombre) : pintar(e.id, [a], e.nombre); };
  const video = (e) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`cómo hacer ${BUSCAR[e.id] || e.nombre.toLowerCase()} ejercicio`);
  root.Dibujos = { D, ALTOS, armar, vinetas, animado, video };
})(window);
