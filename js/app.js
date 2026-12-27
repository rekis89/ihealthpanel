(function () {
  'use strict';
  const { Datos, Nube, limpio } = Boveda, P = Plan, $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nf = (n, d = 0) => Number(n).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
  const kg = (n) => `${nf(n, 1)} kg`;
  const fecha = (iso, op) => P.aFecha(iso).toLocaleDateString('es-ES', Object.assign({ timeZone: 'UTC', day: 'numeric', month: 'long' }, op));
  const larga = (iso) => fecha(iso, { year: 'numeric' });
  const DSEM = ['L', 'M', 'X', 'J', 'V', 'S', 'D'], DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const HABITOS = [['agua', 'Beber agua en cada comida', '💧'], ['verdura', 'Verdura en comida y cena', '🥦'], ['pasos', 'Caminar 30 minutos', '👟'], ['sueno', 'Dormir 7 horas o más', '😴'], ['pantalla', 'Comer sin pantallas', '📵']];
  const CARAS = ['😣', '🙁', '😐', '🙂', '😄'];
  const ANIMOS = ['Muy mal', 'Mal', 'Normal', 'Bien', 'Genial'];
  const icono = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const SECCIONES = [['hoy', 'Hoy', 'M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15V15H9v5.5H5.5A1.5 1.5 0 0 1 4 19z'], ['plan', 'Plan', 'M4 5v13.5A1.5 1.5 0 0 0 5.5 20H20M8 15l3.5-4 3 2.5L20 7'], ['comer', 'Comer', 'M7 3.5V20.5M4 3.5V8a3 3 0 0 0 6 0V3.5M17 20.5V13M17 13c-2 0-3-1.8-3-4.5s1.2-5 3-5z'], ['entrenar', 'Entrenar', 'M8 12h8M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5'], ['coach', 'Coach', 'M12 20s-8-4.7-8-10.5A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.5C20 15.3 12 20 12 20z']];
  const AJUSTE = icono('M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8v4.4M9 14.8v4.4');
  const ficha = (e, c) => `<span class="ficha ${c || ''}" aria-hidden="true">${e}</span>`;
  const TOMA_E = { desayuno: '🥐', comida: '🥗', snack: '🍎', cena: '🍲' };
  const AYUDA = `<p><strong>Si estás pensando en hacerte daño, llama al 024</strong> (España, gratuito, 24 horas). En una emergencia, al 112.</p><p>Si te das atracones, vomitas, ayunas para compensar o la comida ocupa casi todos tus pensamientos, habla con tu médico de cabecera. Tiene tratamiento, y pedir ayuda pronto lo hace más fácil.</p>`;

  let borrador = null, paso = 0, diaMenu = null, diaDiario = null, apunte = null, acceso = null, variante = 0;
  const vista = $('#vista'), dlg = $('#dlg');
  const perfil = () => Datos.get('perfil');
  const avisar = (t) => { const a = $('#aviso'); a.textContent = t; clearTimeout(avisar.t); avisar.t = setTimeout(() => { a.textContent = ''; }, 4500); };
  const pesos = () => Datos.lista('peso').map(([f, v]) => ({ f, kg: v }));

  /** Todo lo que las pantallas necesitan, calculado una vez. */
  function contexto() {
    const p = perfil(), hoy = P.hoy(), ps = pesos(), ten = P.tendencia(ps);
    const actual = ten.length ? ten[ten.length - 1].kg : p.pesoInicial;
    const plan = P.calcular(p, actual, hoy), entrenos = Datos.lista('entreno'), animos = Datos.lista('animo');
    const act = new Set([...entrenos.map((x) => x[0]), ...Datos.lista('habitos').filter((x) => Object.values(x[1]).filter(Boolean).length >= 2).map((x) => x[0])]);
    const fs = [...act].sort(), ult = fs.filter((f) => f < hoy).pop();
    const dow = (P.aFecha(hoy).getUTCDay() + 6) % 7, diasE = Entreno.DIAS[p.diasEntreno || 3], ritmo = P.ritmoReal(ps, hoy);
    const an = Datos.get('animo/' + hoy);
    return {
      p, hoy, ps, ten, actual, plan, entrenos, act, dow, ritmo, numeros: !p.sinNumeros && !(p.salud || {}).tca,
      kcal: Math.round(plan.kcal / 50) * 50, prot: P.proteina(p, actual),
      nombre: p.nombre, porque: p.porque, animo: an && an.n, entrenadoHoy: !!Datos.get('entreno/' + hoy), tocaEntreno: diasE.includes(dow),
      rapido: ritmo !== null && P.dias(p.fechaInicio, hoy) > 14 && -ritmo > actual * 0.01,
      activos: fs.filter((f) => P.dias(f, hoy) < 28 && f <= hoy).length, ausente: ult ? P.dias(ult, hoy) : 0,
      totalActivos: fs.length, animos: animos.length, regreso: fs.some((f, i) => i && P.dias(fs[i - 1], f) >= 5),
      bloqueo: bloqueoEntreno(p),
    };
  }
  function bloqueoEntreno(p) {
    const s = p.salud || {};
    if (s.embarazo) return 'Durante el embarazo y el posparto, tu matrona o tu ginecólogo deben decirte qué ejercicio te conviene. Mientras tanto, camina a un ritmo cómodo si no te lo han desaconsejado.';
    if (s.corazon && !p.vistoBueno) return 'Has indicado un problema de corazón o tensión. Pide el visto bueno a tu médico y márcalo en Ajustes para activar las rutinas.';
    return null;
  }
  const claveSesion = (c) => { const i = Entreno.DIAS[c.p.diasEntreno || 3].indexOf(c.dow); return `${Math.floor(P.aFecha(c.hoy) / 86400000 / 28)}-${Math.max(0, i) % 2}-${variante}`; };
  const semanaMenu = (c, l) => Comida.semana(c.p, c.plan.kcal, l, (Datos.get('menu/' + l) || {}));

  /* ---------- formularios del perfil ---------- */
  const op = (v, l, s) => `<option value="${v}"${String(v) === String(s) ? ' selected' : ''}>${l}</option>`;
  const campo = (n, l, v, at, ayuda) => `<div class="campo"><label for="f-${n}">${l}</label><input id="f-${n}" name="${n}" value="${esc(v)}" ${at || ''}>${ayuda ? `<span class="peq suave">${ayuda}</span>` : ''}</div>`;
  const selec = (n, l, v, ops) => `<div class="campo"><label for="f-${n}">${l}</label><select id="f-${n}" name="${n}">${ops.map(([a, b]) => op(a, b, v)).join('')}</select></div>`;
  const checks = (n, l, ops, sel, ayuda) => `<fieldset><legend>${l}</legend>${ayuda ? `<p class="peq suave">${ayuda}</p>` : ''}<div class="chips">${ops.map(([a, b]) => `<label><input type="checkbox" name="${n}" value="${a}"${sel.includes(a) ? ' checked' : ''}>${b}</label>`).join('')}</div></fieldset>`;
  const PASOS = [
    ['Sobre ti', (b) => `<div class="rejilla">${campo('nombre', '¿Cómo te llamas?', b.nombre, 'autocomplete="given-name" maxlength="30"')}
      ${campo('nacimiento', 'Año de nacimiento', b.nacimiento, `type="number" inputmode="numeric" min="1920" max="${new Date().getFullYear() - 14}" required`)}
      ${selec('sexo', 'Sexo para el cálculo', b.sexo || 'n', [['n', 'Prefiero no indicarlo'], ['m', 'Mujer'], ['h', 'Hombre']])}
      ${campo('altura', 'Altura (cm)', b.altura, 'type="number" inputmode="numeric" min="130" max="220" required')}
      ${selec('actividad', 'Tu día a día', b.actividad || 'sed', [['sed', 'Casi siempre sentado'], ['lig', 'Camino un poco cada día'], ['mod', 'De pie o en movimiento'], ['alt', 'Trabajo físico intenso']])}</div>
      ${checks('salud', '¿Te afecta algo de esto?', [['embarazo', 'Embarazo o lactancia'], ['tca', 'Trastorno alimentario, ahora o antes'], ['corazon', 'Corazón o tensión alta'], ['diabetes', 'Diabetes con medicación'], ['rinon', 'Enfermedad renal']], Object.keys(b.salud || {}).filter((k) => b.salud[k]), 'Sirve para no proponerte nada que pueda perjudicarte.')}
      <div class="chips"><label><input type="checkbox" name="vistoBueno"${b.vistoBueno ? ' checked' : ''}>Mi médico me ha dado el visto bueno para hacer ejercicio</label></div>`],
    ['Tu meta', (b) => `<div class="rejilla">${campo('pesoInicial', b.fechaInicio ? 'Peso al empezar (kg)' : 'Peso actual (kg)', b.pesoInicial, 'type="number" inputmode="decimal" step="0.1" min="35" max="300" required')}
      ${campo('meta', 'Peso que quieres alcanzar (kg)', b.meta, 'type="number" inputmode="decimal" step="0.1" min="35" max="300" required')}
      ${campo('fechaMeta', 'Fecha meta', b.fechaMeta || P.sumar(P.hoy(), 120), `type="date" min="${P.sumar(P.hoy(), 7)}" required`)}</div>
      <div id="previo" class="nota" aria-live="polite"></div>
      ${campo('porque', '¿Por qué quieres hacerlo?', b.porque, 'maxlength="140" placeholder="Por ejemplo: jugar con mis hijos sin ahogarme"', 'Te lo recordaré los días difíciles.')}`],
    ['Tu cuerpo y tu casa', (b) => `<fieldset><legend>¿Te duele algo?</legend><p class="peq suave">Con «Molesta» quito los ejercicios que cargan mucho esa zona. Con «Duele» quito todos los que la cargan.</p><div class="rejilla">${Object.entries(Entreno.ZONAS).map(([z, l]) => selec('dolor-' + z, l, (b.dolores || {})[z] || 0, [[0, 'Bien'], [1, 'Molesta'], [2, 'Duele']])).join('')}</div></fieldset>
      <p class="nota peq">Consulta a un médico antes de entrenar si el dolor es fuerte, viene de un golpe, hay hinchazón, hormigueo o pérdida de fuerza. Si notas dolor en el pecho, para y llama al 112.</p>
      ${checks('equipo', '¿Qué tienes en casa?', Object.entries(Entreno.EQUIPO), b.equipo || ['silla'], 'Si no tienes nada, también hay rutina.')}
      <div class="rejilla">${selec('nivel', 'Experiencia', b.nivel || 1, [[1, 'Empiezo de cero'], [2, 'Entreno a veces'], [3, 'Entreno a menudo']])}
      ${selec('diasEntreno', 'Días por semana', b.diasEntreno || 3, [[2, '2 días'], [3, '3 días'], [4, '4 días'], [5, '5 días']])}
      ${selec('minutos', 'Tiempo por sesión', b.minutos || 25, [[15, '15 minutos'], [25, '25 minutos'], [35, '35 minutos'], [45, '45 minutos']])}</div>`],
    ['Tu comida', (b) => `<div class="rejilla">${selec('dieta', '¿Cómo comes?', b.dieta || 'todo', [['todo', 'De todo'], ['pesc', 'Sin carne, con pescado'], ['vege', 'Vegetariana'], ['vega', 'Vegana']])}
      ${campo('personas', 'Personas para la compra', b.personas || 1, 'type="number" inputmode="numeric" min="1" max="8" required')}</div>
      ${checks('alergias', 'Quitar de los menús', Comida.ALERGENOS.map((a) => [a, a === 'frutos' ? 'Frutos secos' : a[0].toUpperCase() + a.slice(1)]), b.alergias || [], 'Si tienes alergia, comprueba siempre las etiquetas: puede haber trazas.')}
      <div class="chips"><label><input type="checkbox" name="sinNumeros"${b.sinNumeros ? ' checked' : ''}>Prefiero no ver calorías ni peso</label></div>`],
  ];
  function leerForm(f, b, cuales) {
    const d = new FormData(f), num = (k) => Number(String(d.get(k)).replace(',', '.'));
    if (cuales.includes(0)) Object.assign(b, { nombre: d.get('nombre').trim(), nacimiento: num('nacimiento'), sexo: d.get('sexo'), altura: num('altura'), actividad: d.get('actividad'), vistoBueno: d.has('vistoBueno'), salud: Object.fromEntries(d.getAll('salud').map((k) => [k, true])) });
    if (cuales.includes(1)) Object.assign(b, { pesoInicial: num('pesoInicial'), meta: num('meta'), fechaMeta: d.get('fechaMeta'), porque: d.get('porque').trim() });
    if (cuales.includes(2)) Object.assign(b, { dolores: Object.fromEntries(Object.keys(Entreno.ZONAS).map((z) => [z, num('dolor-' + z)]).filter((x) => x[1])), equipo: d.getAll('equipo'), nivel: num('nivel'), diasEntreno: num('diasEntreno'), minutos: num('minutos') });
    if (cuales.includes(3)) Object.assign(b, { dieta: d.get('dieta'), personas: num('personas'), alergias: d.getAll('alergias'), sinNumeros: d.has('sinNumeros') });
    return b;
  }
  const TXT_MOTIVO = {
    menor: 'Con menos de 18 años no propongo comer menos: tu cuerpo aún está creciendo. Tendrás menús, ejercicio y hábitos. Si te preocupa tu peso, habla con tu pediatra o médico.',
    embarazo: 'En el embarazo y la lactancia no propongo comer menos. Tendrás menús equilibrados y hábitos.',
    tca: 'Por tu historia con la comida, no te propondré calorías ni metas de peso. Tendrás menús, movimiento y apoyo. Lo mejor es llevar este proceso con tu equipo sanitario.',
    bajo: 'Tu peso ya está por debajo de lo saludable para tu altura, así que no propongo perder más. Coméntalo con tu médico.',
  };
  function previo() {
    const c = $('#previo'), f = c && c.closest('form'); if (!c) return;
    const todos = !!$('[name=altura]', f), b = leerForm(f, Object.assign({}, borrador), todos ? [0, 1] : [1]);
    if (!b.pesoInicial || !b.altura || !b.nacimiento) { c.textContent = 'Escribe tu peso y tu meta para ver si la fecha es realista.'; return; }
    const ps = pesos(), ten = P.tendencia(ps), ahora = b.fechaInicio && ten.length ? ten[ten.length - 1].kg : b.pesoInicial;
    const m = P.sinDeficit(b, ahora);
    if (m) { c.textContent = TXT_MOTIVO[m]; return; }
    if (!b.meta || !b.fechaMeta) { c.textContent = 'Escribe tu meta para ver si la fecha es realista.'; return; }
    if (b.meta < P.pesoMin(b)) { c.innerHTML = `Para tu altura, bajar de ${kg(P.pesoMin(b))} no es saludable. Elige una meta igual o superior. <button type="button" class="enlace" data-a="usar-meta" data-v="${P.pesoMin(b)}">Usar ${kg(P.pesoMin(b))}</button>`; return; }
    const r = P.calcular(b, ahora, P.hoy());
    if (r.modo === 'mantener') c.textContent = 'Ya estás en ese peso o por debajo. Te ayudaré a mantenerlo.';
    else if (r.modo === 'lejos') c.textContent = 'A un ritmo seguro esta meta tardaría más de cuatro años. Elige una meta intermedia: cada etapa cuenta.';
    else if (r.llega) c.textContent = `Es realista: unos ${nf(r.ritmo, 2)} kg por semana al principio. Llegarías el ${larga(r.fechaReal)}.`;
    else c.innerHTML = `Esa fecha exigiría ir demasiado rápido. A un ritmo seguro llegarías el ${larga(r.fechaReal)}. <button type="button" class="enlace" data-a="usar-fecha" data-v="${r.fechaReal}">Usar esa fecha</button>`;
  }

  /* ---------- pantallas ---------- */
  const verVideo = (e, a) => `<a href="${Dibujos.video(e)}" target="_blank" rel="noopener noreferrer"${a ? ` data-a="${a}"` : ''} aria-label="Ver vídeo de ${e.nombre} en YouTube">Ver vídeo</a>`;
  const V = {};
  V.bienvenida = () => `<section class="pista"><h1>Pierde peso a buen ritmo, sin castigarte</h1><p>Pon una fecha. iHealthPanel calcula si es realista y te prepara menús, rutinas en casa y apoyo para los días difíciles. Gratis y sin registro.</p>
      <div class="fila"><button class="fuerte" data-a="empezar">Crear mi plan</button>${acceso ? '<button data-a="entrar">Entrar con mi contraseña</button>' : ''}</div></section>
      <section class="hoja"><h2>Tus datos son tuyos</h2><p>Se guardan en este navegador. Si quieres verlos en varios dispositivos, puedes conectarlos cifrados a tu propio repositorio privado de GitHub.</p>
      <p class="suave">iHealthPanel da orientación general para personas adultas y no sustituye a tu médico, dietista o psicólogo.</p>
      <div class="fila"><button data-a="importar">Recuperar una copia</button>${acceso ? '' : '<button data-a="nube">Conectar con GitHub</button>'}</div></section>`;
  V.alta = () => `<section class="hoja"><p class="suave">Paso ${paso + 1} de ${PASOS.length}</p><h1>${PASOS[paso][0]}</h1><form data-f="alta" style="display:grid;gap:1.4rem">${PASOS[paso][1](borrador)}
      <div class="fila"><button type="button" data-a="atras">Atrás</button><button class="fuerte">${paso < PASOS.length - 1 ? 'Continuar' : 'Ver mi plan'}</button></div></form></section>`;

  const marca = (n, v, pct, pie, m) => `<div><p>${n}</p><p class="num">${v}</p><div class="barrita"><i style="width:${Math.min(100, Math.max(4, pct))}%${m ? `;--m:${m}` : ''}"></i></div><small>${pie}</small></div>`;
  V.hoy = (c) => {
    const { p, plan } = c, [t, s] = Coach.mensaje(c), h = Datos.get('habitos/' + c.hoy) || {}, an = Datos.get('animo/' + c.hoy) || {}, hoyPeso = Datos.get('peso/' + c.hoy);
    const conMeta = c.numeros && !plan.motivo, total = P.dias(p.fechaInicio, p.fechaMeta), van = P.dias(p.fechaInicio, c.hoy), faltan = P.dias(c.hoy, p.fechaMeta);
    const dia = apuntes(c.hoy), comidas = semanaMenu(c, P.lunes(c.hoy))[c.dow], muestra = !c.bloqueo && Entreno.sesion(p, plan.imc, claveSesion(c)).principal[0], hora = new Date().getHours();
    return `<section class="pista"><p>${hora < 13 ? 'Buenos días' : hora < 21 ? 'Buenas tardes' : 'Buenas noches'}${p.nombre ? `, ${esc(p.nombre)}` : ''} · ${fecha(c.hoy, { weekday: 'long', month: undefined })}</p><h1>${esc(t)}</h1><p>${esc(s)}</p>
      <div class="macros" style="margin-top:.8rem">${conMeta ? marca('Peso', kg(c.actual), 100 * (p.pesoInicial - c.actual) / Math.max(0.1, p.pesoInicial - p.meta), `Meta ${kg(p.meta)}`) + marca('Fecha meta', faltan > 0 ? `${faltan} días` : 'Cumplida', 100 * van / Math.max(1, total), fecha(p.fechaMeta, { month: 'short' }), '#ff9a80') : ''}${marca('Constancia', `${c.activos} de 28`, 100 * c.activos / 28, 'días activos', '#c3b5ff')}</div></section>
      <div class="dos"><div class="col"><section class="hoja"><div class="fila sep junto"><h2>Comidas</h2><a class="enlace" href="#diario">Ver diario</a></div>${!c.numeros ? '' : dia.length ? barra(c, Diario.total(dia)) : `<p><span class="num grande">${nf(c.kcal)}</span> kcal orientativas${c.prot ? ` y unos ${c.prot} g de proteína` : ''}</p>`}<button class="fuerte" data-a="anotar">Apuntar lo que como</button>
        <div class="fila sep junto"><h3>Menú de hoy</h3><a class="enlace" href="#comer">Ver recetas</a></div><ul class="lista">${TOMAS.map(([k]) => comidas.find((x) => x.tipo === k)).map((x) => `<li class="fila junto ${x.tipo}">${ficha(x.receta ? Diario.emoji(x.receta.nombre) : TOMA_E[x.tipo])}<div><span class="peq suave">${x.nombre}</span><br><b>${x.receta ? esc(x.receta.nombre) : 'Sin receta para tus filtros'}</b></div></li>`).join('')}</ul></section></div>
      <div class="col"><section class="hoja"><h2>Entreno</h2>${c.bloqueo ? `<p>${c.bloqueo}</p>` : `<div class="muestra">${matchMedia('(prefers-reduced-motion: reduce)').matches ? Dibujos.vinetas(muestra) : Dibujos.animado(muestra)}</div>${c.entrenadoHoy ? `<p>Hecho: ${Datos.get('entreno/' + c.hoy).min} minutos. ¡Bien!</p>` : `<p>${c.tocaEntreno ? `Hoy toca sesión de ${p.minutos} minutos, adaptada a lo que tienes en casa.` : 'Hoy es día de recuperación. Si te apetece, puedes entrenar igual.'}</p><button class="${c.tocaEntreno ? 'fuerte' : ''}" data-a="iniciar">Empezar entreno</button><div class="fila enlaces"><a class="enlace" href="#entrenar">Ver ejercicios</a><button class="enlace" data-a="nike">He entrenado con Nike</button></div>`}`}</section>
      ${c.numeros ? `<section class="hoja"><h2>Peso de hoy</h2><form class="pesaje" data-f="peso"><input name="kg" type="number" inputmode="decimal" step="0.1" min="30" max="300" required aria-label="Peso en kilos" value="${hoyPeso || ''}" placeholder="${nf(c.actual, 1)}"><button>${hoyPeso ? 'Corregir' : 'Guardar'}</button></form><p class="peq suave">Mejor por la mañana y en ayunas. Con una o dos veces por semana basta.</p></section>` : ''}</div></div>
      <div class="dos"><section class="hoja"><h2>¿Cómo estás?</h2><div class="animo">${ANIMOS.map((a, i) => `<button data-a="animo" data-v="${i + 1}" aria-pressed="${an.n === i + 1}"><span aria-hidden="true">${CARAS[i]}</span>${a}</button>`).join('')}</div>${an.n && an.n <= 2 ? '<p>Siento que sea un día así. <a href="#coach">Mira qué puede ayudarte ahora</a>.</p>' : ''}</section>
      <section class="hoja"><h2>Hábitos</h2><div>${HABITOS.map(([k, l, e]) => `<label class="habito">${ficha(e, 'chica')}<span>${l}</span><input type="checkbox" data-h="${k}"${h[k] ? ' checked' : ''}></label>`).join('')}</div></section></div>`;
  };

  function grafica(c) {
    const { p, ps, ten } = c, ini = p.fechaInicio, W = Math.min(980, Math.max(300, innerWidth - 72)), H = 270, m = { l: 34, r: 14, t: 12, b: 28 };
    const curva = (P.calcular(p, p.pesoInicial, ini).curva || []), fin = Math.max(P.dias(ini, c.hoy), curva.length - 1, 14);
    const datos = ps.filter((x) => x.f >= ini), tds = ten.filter((x) => x.f >= ini), vals = [...datos.map((x) => x.kg), p.pesoInicial, ...(curva.length ? [p.meta] : [])];
    const lo = Math.floor(Math.min(...vals) - 1), hi = Math.ceil(Math.max(...vals) + 1), salto = Math.max(1, Math.ceil((hi - lo) / 5));
    const x = (d) => m.l + (W - m.l - m.r) * d / fin, y = (v) => m.t + (H - m.t - m.b) * (hi - v) / (hi - lo);
    const linea = (a) => a.map(([d, v], i) => `${i ? 'L' : 'M'}${x(d).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    let g = ''; for (let v = lo; v <= hi; v += salto) g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--raya)"/><text x="0" y="${y(v) + 4}">${v}</text>`;
    return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del peso. Ahora ${kg(c.actual)}, meta ${kg(p.meta)}.">${g}
      <path d="${linea(curva.map((v, i) => [i, v]).filter((q, i) => i % 7 === 0 || i === curva.length - 1))}" fill="none" stroke="var(--suave)" stroke-width="2" stroke-dasharray="5 5"/>
      ${datos.map((q) => `<circle cx="${x(P.dias(ini, q.f))}" cy="${y(q.kg)}" r="3.5" fill="#7c8f86"><title>${fecha(q.f)}: ${kg(q.kg)}</title></circle>`).join('')}
      <path d="${linea(tds.map((q) => [P.dias(ini, q.f), q.kg]))}" fill="none" stroke="var(--acento)" stroke-width="3" stroke-linejoin="round"/>
      <text x="${m.l}" y="${H - 6}">${fecha(ini, { month: 'short' })}</text><text x="${W - m.r}" y="${H - 6}" text-anchor="end">${fecha(P.sumar(ini, fin), { month: 'short', year: '2-digit' })}</text></svg>
      <div class="ley"><span><i></i>Tendencia</span><span><i class="p"></i>Pesajes</span>${curva.length ? '<span><i class="d"></i>Plan</span>' : ''}</div>`;
  }
  function estadoPlan(c) {
    const { p, plan, ritmo } = c, out = [];
    if (c.rapido) out.push('Bajas más de un 1 % de tu peso por semana. Come algo más y, si te encuentras mal, consulta a tu médico.');
    if (plan.modo === 'mantener') out.push('Has llegado a tu meta. Ahora el objetivo es mantenerte: come según tu gasto y conserva los hábitos.');
    if (plan.modo === 'lejos') out.push('A un ritmo seguro esta meta queda a más de cuatro años. Pon una meta intermedia en Ajustes.');
    if (plan.modo === 'bajar') out.push(plan.llega ? `Vas a tiempo para el ${larga(p.fechaMeta)}.` : `Para el ${larga(p.fechaMeta)} habría que ir demasiado rápido. A un ritmo seguro llegarías el ${larga(plan.fechaReal)}.`);
    if (ritmo !== null && plan.modo === 'bajar') out.push(ritmo < -0.05 ? `Tu ritmo real de las últimas semanas es de ${nf(-ritmo, 2)} kg por semana.` : 'En las últimas semanas tu peso está estable. Si llevas más de tres así, mira «La báscula no baja» en Coach.');
    return out;
  }
  V.plan = (c) => {
    const { p, plan } = c;
    if (!c.numeros || plan.motivo) return `<section class="hoja"><h1>Tu plan</h1><p>${plan.motivo ? TXT_MOTIVO[plan.motivo] : 'Has elegido no ver números. Tu avance se mide en hábitos y entrenos.'}</p></section>${logros(c)}`;
    const cambio = plan.modo === 'bajar' && !plan.llega;
    return `<section class="hoja"><h1>Tu plan</h1>${estadoPlan(c).map((t) => `<p>${t}</p>`).join('')}${cambio ? `<div><button data-a="mover-fecha" data-v="${plan.fechaReal}">Mover mi fecha al ${fecha(plan.fechaReal)}</button></div>` : ''}
      ${grafica(c)}</section>
      <section class="hoja"><h2>Tus números</h2><dl class="datos"><div><dt>Comer al día</dt><dd>${nf(c.kcal)} <small>kcal</small></dd></div><div><dt>Gasto estimado</dt><dd>${nf(Math.round(plan.gasto / 50) * 50)} <small>kcal</small></dd></div>${c.prot ? `<div><dt>Proteína</dt><dd>${c.prot} <small>g</small></dd></div>` : ''}<div><dt>IMC</dt><dd>${nf(plan.imc, 1)}</dd></div></dl>
      <details><summary>Cómo se calcula</summary><p>El gasto sale de la fórmula de Mifflin-St Jeor y tu actividad diaria. Es una estimación: tu gasto real puede variar bastante. El plan nunca baja de ${nf(P.SUELO[p.sexo])} kcal, ni recorta más de un 25 % de tu gasto, ni pasa del 0,75 % de tu peso por semana. Se recalcula con cada pesaje.</p></details>
      ${(p.salud || {}).diabetes ? '<p class="nota">Con medicación para la diabetes, comer menos o moverte más puede provocar bajadas de azúcar. Revisa la dosis con tu médico antes de empezar.</p>' : ''}${(p.salud || {}).rinon ? '<p class="nota">Con enfermedad renal, la proteína la debe fijar tu médico o dietista. Los menús de iHealthPanel no están adaptados a ella.</p>' : ''}</section>
      ${logros(c)}<section class="hoja"><details><summary>Pesajes guardados (${c.ps.length})</summary><ul class="lista">${c.ps.slice().reverse().slice(0, 60).map((x) => `<li class="fila sep"><span>${fecha(x.f)}</span><span class="fila"><b>${kg(x.kg)}</b><button class="enlace" data-a="borrar-peso" data-v="${x.f}" aria-label="Borrar el pesaje del ${fecha(x.f)}">Borrar</button></span></li>`).join('')}</ul></details></section>`;
  };
  function logros(c) {
    const ctx = Object.assign({}, c, { entrenos: c.entrenos.length }), ok = Coach.LOGROS.filter((l) => l[2](ctx)), sig = Coach.LOGROS.find((l) => !l[2](ctx));
    return `<section class="hoja"><h2>Logros</h2>${ok.length ? `<div class="logros">${ok.map((l) => `<span>${l[1]}</span>`).join('')}</div>` : '<p>El primero está a un entreno de distancia.</p>'}${sig && ok.length ? `<p class="suave">Siguiente: ${sig[1].toLowerCase()}.</p>` : ''}</section>`;
  }

  const subnav = (r) => `<div class="sub">${[['diario', 'Diario'], ['comer', 'Menú y compra']].map(([k, l]) => `<a class="boton" href="#${k}"${k === r ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</div>`;
  const apuntes = (f) => Datos.lista('diario/' + f).map(([id, e]) => Object.assign({ id }, Diario.completar(e)));
  const medida = (e) => (e.u === 'g' ? `${nf(e.q)} g` : e.q === 1 ? e.u : `${nf(e.q, e.q % 1 ? 1 : 0)} × ${e.u}`);
  const redondo = (n) => nf(Math.round(n / 5) * 5);
  function barra(c, t) {
    const pct = Math.min(100, 100 * t.k / c.kcal), quedan = c.kcal - t.k;
    return `<p><span class="num grande">${redondo(t.k)}</span> de unas ${nf(c.kcal)} kcal${c.prot ? ` · ${nf(t.p)} de ${c.prot} g de proteína` : ''}</p><div class="barrita"><i style="width:${pct}%"></i></div>
      <p class="peq suave">${t.sin ? `Hay ${t.sin} ${t.sin > 1 ? 'apuntes' : 'apunte'} sin calorías, así que el total es mayor. ` : ''}${quedan > 50 ? `Te quedan unas ${redondo(quedan)}.` : quedan >= -100 ? 'Estás en lo previsto.' : 'Has comido más de lo previsto. Un día no cambia nada: mañana, normal.'}</p>`;
  }
  const TOMAS = ['desayuno', 'comida', 'snack', 'cena'].map((k) => Comida.TIPOS.find((x) => x[0] === k));
  const nombreToma = (k) => TOMAS.find((x) => x[0] === k)[1];
  /** Margen orientativo de una comida según el reparto del plan. */
  const margen = (c, k) => { const x = c.kcal * TOMAS.find((t) => t[0] === k)[2]; return `${nf(Math.round(x * 0.85 / 10) * 10)}–${nf(Math.round(x * 1.15 / 10) * 10)} kcal`; };
  const VASO = '<svg viewBox="0 0 24 30" aria-hidden="true"><path class="ag" d="M5.2 11h13.6L17.4 26H6.6z"/><path d="M3.5 3h17l-2.2 24H5.7z"/></svg>';
  const CORAZON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.6 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.3-8.5 11.2-8.5 11.2z"/></svg>';
  /** Círculo del día: comidas, lo que queda y entreno; debajo, el reparto. */
  function panel(c, f, t) {
    const quedan = c.kcal - t.k, en = Datos.get('entreno/' + f), m = P.macros(c.kcal, c.prot), L = 2 * Math.PI * 52;
    const macro = (n, v, o, m) => `<div><p>${n}</p><div class="barrita"><i style="width:${o ? Math.min(100, 100 * v / o) : 0}%;--m:${m}"></i></div><p><span class="num">${nf(v)}</span>${o ? ` / ${o}` : ''} g</p></div>`;
    return `<section class="pista panel"><div class="aro"><div><b class="num">${redondo(t.k)}</b><span>kcal comidas</span></div>
      <div class="disco"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" stroke-dasharray="${(L * Math.min(1, t.k / c.kcal)).toFixed(1)} 400"${t.k < 5 ? ' visibility="hidden"' : ''}/></svg><p><b class="num">${redondo(Math.abs(quedan))}</b><span>${quedan >= 0 ? 'kcal quedan' : 'kcal de más'}</span></p></div>
      <div><b class="num">${en ? en.min : 0}</b><span>min de entreno</span></div></div>
      <div class="macros">${macro('Hidratos', t.h, m && m.h, '#ffcf3f')}${macro('Proteína', t.p, m && m.p, '#ff9a80')}${macro('Grasas', t.f, m && m.f, '#c3b5ff')}</div>
      ${t.sin || t.parcial || quedan < -100 ? `<p class="peq">${quedan < -100 ? 'Un día no cambia nada: mañana, normal. ' : ''}${t.sin ? `Hay ${t.sin} ${t.sin > 1 ? 'apuntes' : 'apunte'} sin calorías, así que el total es mayor. ` : ''}${t.parcial ? `El reparto no incluye ${t.parcial} ${t.parcial > 1 ? 'apuntes' : 'apunte'} a mano.` : ''}</p>` : ''}</section>`;
  }
  function agua(c, f) {
    const n = Datos.get('agua/' + f) || 0, meta = P.vasos(c.p);
    return `<section class="hoja"><div class="fila sep"><h2>Agua</h2><span class="num">${nf(n * 0.25, 2)} l</span></div><div class="vasos">${Array.from({ length: Math.min(20, Math.max(meta || 6, n + 1)) }, (_, i) => `<button data-a="vaso" data-v="${i + 1}" aria-pressed="${i < n}" aria-label="Vaso ${i + 1}">${VASO}</button>`).join('')}</div>
      <p class="peq suave">${meta ? `Cada vaso son 250 ml. ${n >= meta ? 'Ya has llegado a lo orientativo.' : `Lo orientativo para ti son unos ${meta}; más si hace calor o entrenas.`}` : 'Cada vaso son 250 ml. Pregunta a tu médico cuánto te conviene beber.'}</p></section>`;
  }
  V.diario = (c) => {
    const f = diaDiario || c.hoy, es = apuntes(f), t = Diario.total(es), menu = f >= P.lunes(c.hoy) ? semanaMenu(c, P.lunes(f))[(P.aFecha(f).getUTCDay() + 6) % 7] : [], ayer = apuntes(P.sumar(f, -1));
    const sem = Array.from({ length: 7 }, (_, i) => P.sumar(c.hoy, -1 - i)).map(apuntes), m = c.numeros && Diario.media(sem), l = P.lunes(f), sig = P.sumar(l, 7);
    return `${subnav('diario')}<section class="hoja"><div class="fila sep junto"><h1>${f === c.hoy ? 'Hoy' : f === P.sumar(c.hoy, -1) ? 'Ayer' : fecha(f, { weekday: 'long', month: 'short' })}</h1><div class="fila junto"><button class="mas ant" data-a="dia-diario" data-v="${P.sumar(f, -7)}" aria-label="Semana anterior">‹</button><button class="mas sig" data-a="dia-diario" data-v="${P.sumar(f, 7) > c.hoy ? c.hoy : P.sumar(f, 7)}" aria-label="Semana siguiente"${sig > c.hoy ? ' disabled' : ''}>›</button></div></div>
      <div class="dias semana">${DSEM.map((x, i) => { const d = P.sumar(l, i); return `<button data-a="dia-diario" data-v="${d}" aria-pressed="${d === f}" aria-label="${fecha(d, { weekday: 'long' })}"${d > c.hoy ? ' disabled' : ''}><span>${x}</span><b class="num">${+d.slice(8)}</b><i${Datos.lista('diario/' + d).length ? ' class="si"' : ''}></i></button>`; }).join('')}</div>${c.numeros ? '' : '<p class="suave">Apunta lo que comes, sin calorías. Sirve para ver costumbres, no para juzgarte.</p>'}</section>
      ${c.numeros ? panel(c, f, t) : ''}
      <div class="dos">${TOMAS.map(([k, n]) => { const xs = es.filter((e) => e.c === k), me = menu.find((x) => x.tipo === k && x.receta), ay = ayer.filter((e) => e.c === k); return `<section class="hoja toma ${k}"><div class="fila sep junto"><div class="fila junto">${ficha(TOMA_E[k])}<div><h2>${n}</h2>${c.numeros ? `<p class="peq suave">${xs.length ? `<b class="num">${redondo(Diario.total(xs).k)}</b> de ${margen(c, k)}` : `Orientativo: ${margen(c, k)}`}</p>` : ''}</div></div><button class="mas fuerte" data-a="anotar" data-v="${k}" aria-label="Añadir a ${n.toLowerCase()}">+</button></div>
        ${xs.length ? `<ul class="lista">${xs.map((e) => `<li class="fila junto">${ficha(Diario.emoji(e.n), 'chica')}<button class="enlace izq" style="flex:1" data-a="editar-apunte" data-v="${e.id}">${esc(e.n)}<span class="peq suave">${esc(medida(e))}</span></button>${c.numeros ? `<span class="num">${e.kb == null ? 'sin dato' : `${redondo(Diario.kcal(e))} kcal`}</span>` : ''}</li>`).join('')}</ul>${xs.length > 1 ? `<div><button class="enlace" data-a="guardar-plato" data-v="${k}">Guardar como comida habitual</button></div>` : ''}`
          : me || ay.length ? `<div class="fila enlaces">${me ? `<button class="enlace" data-a="del-menu" data-v="${k}">He comido lo del menú: ${esc(me.receta.nombre.toLowerCase())}</button>` : ''}${ay.length ? `<button class="enlace" data-a="de-ayer" data-v="${k}">Repetir lo del día anterior</button>` : ''}</div>` : ''}</section>`; }).join('')}
      ${agua(c, f)}
      ${c.numeros ? `<section class="hoja"><h2>Últimos siete días</h2>${m ? `<p>De media, unas ${redondo(m.k)} kcal al día en ${m.n} ${m.n > 1 ? 'días completos' : 'día completo'}. Tu plan son unas ${nf(c.kcal)}.</p>${m.n >= 3 && m.k < P.SUELO[c.p.sexo] * 0.9 ? '<p class="nota">Es muy poco. Si lo has apuntado todo, come más: quedarte corto te cansa, te hace perder músculo y favorece los atracones. Si te cuesta comer más, habla con tu médico.</p>' : ''}` : '<p>Cuando tengas días con al menos tres comidas apuntadas, aquí verás tu media.</p>'}<p class="peq suave">Las calorías son aproximadas y casi todo el mundo se olvida de algo. Fíjate en la tendencia, no en el número exacto. El entreno no suma calorías para comer: tu plan ya cuenta con tu actividad diaria.</p></section>` : ''}</div>`;
  };

  V.comer = (c) => {
    const l = P.lunes(c.hoy), d = diaMenu == null ? c.dow : diaMenu, sem = semanaMenu(c, l), hoy = sem[d], tot = hoy.reduce((a, x) => a + (x.kcal || 0), 0), pr = hoy.reduce((a, x) => a + (x.prot || 0), 0);
    const lista = Comida.compra(sem, c.p.personas || 1), marc = Datos.get('compra/' + l) || {};
    return `${subnav('comer')}<section class="hoja"><h1>${DIAS[d]}</h1><div class="dias">${DSEM.map((x, i) => `<button data-a="dia" data-v="${i}" aria-pressed="${i === d}" aria-label="${DIAS[i]}">${x}</button>`).join('')}</div>${c.numeros ? `<p class="suave">Este día suma unas ${nf(Math.round(tot / 10) * 10)} kcal y ${nf(pr)} g de proteína.</p>` : ''}
      <ul class="lista">${TOMAS.map(([k]) => hoy.find((x) => x.tipo === k)).map((x) => !x.receta ? `<li><b>${x.nombre}</b><br>Ninguna receta encaja con tus filtros.</li>` : `<li class="plato ${x.tipo}">${ficha(Diario.emoji(x.receta.nombre))}<div><span class="peq suave">${x.nombre} · ${x.receta.min} min${c.numeros ? ` · ${nf(Math.round(x.kcal / 10) * 10)} kcal` : ''}</span><h3>${esc(x.receta.nombre)}</h3>
      <details><summary>Ingredientes y pasos</summary><p>${Object.entries(x.receta.ing).map(([k, g]) => `${Comida.I[k][0]}: ${Comida.cantidad(k, g * x.factor)}`).join('<br>')}</p><ol>${x.receta.pasos.map((s) => `<li>${s}</li>`).join('')}</ol></details>${Comida.aptas(c.p, x.tipo).length > 1 ? `<button class="enlace" data-a="cambiar" data-v="${d}-${x.tipo}" data-r="${x.receta.id}">Cambiar por otra</button>` : ''}</div></li>`).join('')}</ul></section>
      <section class="hoja"><h2>Lista de la compra</h2><p class="suave">Semana del ${fecha(l)}, para ${c.p.personas || 1} ${(c.p.personas || 1) > 1 ? 'personas' : 'persona'}. Pesos en crudo; legumbres ya cocidas.</p><div class="rejilla">${Object.entries(lista).map(([pas, xs]) => `<div><h3>${pas}</h3>${xs.map(([k, n, q]) => `<label class="habito"><input type="checkbox" data-c="${k}"${marc[k] ? ' checked' : ''}><span class="${marc[k] ? 'hecho' : ''}">${n}, ${q}</span></label>`).join('')}</div>`).join('')}</div></section>`;
  };

  V.entrenar = (c) => {
    if (c.bloqueo) return `<section class="hoja"><h1>Entrenar</h1><p>${c.bloqueo}</p><div><button data-a="ajustes">Abrir Ajustes</button></div></section>`;
    const s = Entreno.sesion(c.p, c.plan.imc, claveSesion(c)), ex = Entreno.excluidos(c.p, c.plan.imc), dol = ex.filter((x) => x.m.tipo === 'dolor' || x.m.tipo === 'vetado'), otros = ex.filter((x) => !dol.includes(x));
    const li = (a) => `<ul class="lista">${a.map((x) => `<li>${x.e.nombre}: <span class="suave">${x.m.txt}</span>${x.m.tipo === 'vetado' ? ` <button class="enlace" data-a="desvetar" data-v="${x.e.id}">Recuperar</button>` : ''}</li>`).join('')}</ul>`;
    return `<section class="pista"><h1>${s.min} minutos, ${s.principal.length} ejercicios</h1><p>${s.vueltas} vueltas: ${s.on} segundos de trabajo y ${s.off} de descanso. Las dos rutinas se repiten cuatro semanas para que notes el progreso.</p><div class="fila"><button class="fuerte" data-a="iniciar">Empezar</button><button data-a="otra">Proponme otra</button></div></section>
      <section class="hoja"><h2>La sesión</h2><p class="suave">Antes, movilidad: ${s.movilidad.map((e) => e.nombre.toLowerCase()).join(', ')}. «Ver vídeo» abre una búsqueda en YouTube.</p><ul class="lista">${s.principal.map((e) => `<li class="ejer">${Dibujos.vinetas(e)}<div><h3>${e.nombre}</h3><p>${e.como}</p><div class="fila enlaces">${verVideo(e)}<button class="enlace" data-a="vetar" data-v="${e.id}">No me va bien, quítalo</button></div></div></li>`).join('')}</ul></section>
      <section class="hoja"><h2>¿Hoy prefieres Nike Training Club?</h2><p>Entrena con su app y apúntalo aquí: cuenta igual para tu constancia y tus logros.${dol.length ? ' Nike no conoce tus dolores, así que sáltate lo que cargue esas zonas.' : ''}</p><div class="fila"><button data-a="nike">He entrenado con Nike</button><a href="https://www.nike.com/es/ntc-app" target="_blank" rel="noopener noreferrer">Ir a la app de Nike</a></div></section>
      <section class="hoja"><h2>Fuera de tu rutina</h2><p>${dol.length ? `He quitado ${dol.length} ejercicios por tus dolores o porque lo has pedido.` : 'No has marcado dolores, así que no he quitado ninguno por ese motivo.'}</p>${dol.length ? `<details><summary>Ver cuáles y por qué</summary>${li(dol)}</details>` : ''}<details><summary>Otros ${otros.length} que podrás desbloquear</summary>${li(otros)}</details><div><button data-a="ajustes">Cambiar dolores o material</button></div></section>`;
  };

  V.coach = (c) => {
    const n = Datos.lista('nota').pop(), si = Datos.get('sientonces') || {};
    return `<section class="hoja lisa"><h1>¿Qué necesitas ahora?</h1><div class="guias">${Coach.GUIAS.map((g, i) => `<button class="guia ${['desayuno', 'comida', 'cena', 'snack'][[0, 3, 1, 2, 3, 0][i]]}" data-a="guia" data-v="${g.id}"><i aria-hidden="true">${{ antojo: '🍩', atracon: '🌱', ganas: '🛋️', bascula: '⚖️', espejo: '💛', evento: '🥂' }[g.id]}</i><b>${g.t}</b><span>${g.s}</span></button>`).join('')}</div></section>
      <div class="dos"><section class="hoja"><h2>Tu plan para los momentos difíciles</h2><p>Decidirlo ahora te ahorra decidirlo cansado.</p><form data-f="si" style="display:grid;gap:.9rem">${campo('si', 'Si pasa esto…', si.si, 'maxlength="120" required placeholder="llego a casa agotado y con hambre"')}${campo('entonces', '…entonces haré esto', si.entonces, 'maxlength="120" required placeholder="cenaré lo que dejé preparado antes de sentarme"')}<div><button>Guardar</button></div></form></section>
      <section class="hoja">${n ? `<h2>Lo que te dijiste</h2><p>«${esc(n[1])}»</p><p class="peq suave">${fecha(n[0])}</p>` : ''}<h2>Cuando hace falta más</h2><p>Este coach son ejercicios de autoayuda, no terapia. No hay nadie leyendo al otro lado.</p>${AYUDA}</section></div>`;
  };

  V.ajustes = (c) => {
    borrador = JSON.parse(JSON.stringify(c.p)); const n = Nube.cfg;
    return `<section class="hoja"><h1>Ajustes</h1><h2>Ver mis datos en otros dispositivos</h2>${n ? `<p>${Nube.estado === 'error' ? `<span class="error">${esc(Nube.error)}</span>` : 'Conectado. Cada cambio se guarda cifrado en'} ${esc(n.owner)}/${esc(n.repo)}.</p>
        <p class="suave">Para entrar en otro dispositivo solo con la contraseña, descarga <b>acceso.json</b> y súbelo a la raíz del repositorio de la web.</p><div class="fila"><button data-a="sincronizar">Sincronizar ahora</button><button data-a="bajar-acceso">Descargar acceso.json</button><button class="peligro" data-a="desconectar">Desconectar aquí</button></div>`
      : `<p>${Nube.estado === 'cerrada' ? 'La conexión de este navegador se ha perdido. Vuelve a conectarla; tus datos siguen aquí. ' : ''}Gratis, cifrados con tu contraseña y en un repositorio privado tuyo.</p><div class="fila"><button data-a="nube">Conectar con GitHub</button>${acceso ? '<button data-a="entrar">Entrar con mi contraseña</button>' : ''}</div>`}
      <h2>Copia de seguridad</h2><p class="suave">El fichero no va cifrado: guárdalo en un sitio de confianza.</p><div class="fila"><button data-a="exportar">Descargar copia</button><button data-a="importar">Recuperar una copia</button></div></section>
      <form class="hoja" data-f="perfil" style="gap:1.4rem">${PASOS.map(([t, f]) => `<h2>${t}</h2>${f(borrador)}`).join('')}<div><button class="fuerte">Guardar cambios</button></div></form>
      <section class="hoja"><h2>Borrar mis datos</h2><p>Se borran de este navegador. Lo que haya en GitHub no se toca.</p><div><button class="peligro" data-a="borrar">Borrar de este navegador</button></div></section>`;
  };

  /* ---------- pintar ---------- */
  const ruta = () => location.hash.slice(1) || 'hoy';
  function botonNube() { const mal = Nube.estado === 'error' || Nube.estado === 'cerrada', b = $('#nube'), t = mal ? 'Revisar conexión' : 'Ajustes'; b.innerHTML = `${AJUSTE}<span class="txt">${t}</span>`; b.setAttribute('aria-label', t); b.classList.toggle('mal', mal); }
  function pintar(arriba) {
    const p = perfil(); let r = ruta();
    if (!V[r] || !p) r = p ? 'hoy' : borrador ? 'alta' : 'bienvenida';
    if (p && (r === 'alta' || r === 'bienvenida')) r = 'hoy';
    const nav = $('#nav'); nav.hidden = !p;
    nav.innerHTML = SECCIONES.map(([k, l, d]) => `<a href="#${k}"${k === (r === 'diario' ? 'comer' : r) ? ' aria-current="page"' : ''}>${icono(d)}${l}</a>`).join('');
    $('#nube').hidden = !p; botonNube();
    vista.innerHTML = V[r](p ? contexto() : null); previo();
    if (arriba) { vista.classList.add('entra'); clearTimeout(pintar.t); pintar.t = setTimeout(() => vista.classList.remove('entra'), 1100); scrollTo(0, 0); vista.focus({ preventScroll: true }); }
  }

  /* ---------- diálogos ---------- */
  const abrir = (html, clase) => { dlg.className = clase || ''; dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); };
  const CERRAR = '<button type="button" data-a="cerrar">Cerrar</button>';
  const D = {
    nube: () => abrir(`<form data-f="nube"><h2>Conectar con GitHub</h2><ol style="margin:0;padding-left:1.2rem"><li>Crea un repositorio <b>privado</b>, por ejemplo <b>ihealthpanel-datos</b>. <a href="https://github.com/new" target="_blank" rel="noopener">Abrir GitHub</a></li><li>Crea una llave con acceso solo a ese repositorio y permiso <b>Contents: Read and write</b>. <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Crear la llave</a></li></ol>
      ${campo('owner', 'Tu usuario de GitHub', '', 'required autocomplete="off" autocapitalize="none" spellcheck="false"')}${campo('repo', 'Repositorio privado', 'ihealthpanel-datos', 'required autocomplete="off" autocapitalize="none" spellcheck="false"')}${campo('token', 'Llave', '', 'type="password" required autocomplete="off"')}
      ${campo('clave', 'Contraseña para cifrar', '', 'type="password" minlength="12" required autocomplete="new-password"', 'Mínimo 12 caracteres y distinta de otras que uses. Si la olvidas, nadie puede recuperarla. Si ya usas iHealthPanel en otro dispositivo, pon la misma.')}
      <p class="error" role="alert"></p><div class="fila"><button class="fuerte">Conectar</button>${CERRAR}</div></form>`),
    entrar: () => abrir(`<form data-f="entrar"><h2>Entrar</h2>${campo('clave', 'Tu contraseña de iHealthPanel', '', 'type="password" required autocomplete="current-password"')}<p class="error" role="alert"></p><div class="fila"><button class="fuerte">Entrar</button>${CERRAR}</div></form>`),
    borrar: () => abrir(`<div class="cuerpo"><h2>¿Borrar todo de este navegador?</h2><p>${Nube.cfg ? 'Podrás recuperarlo desde GitHub con tu contraseña.' : 'No hay copia en GitHub. Si no has descargado una, no se podrá recuperar.'}</p><div class="fila"><button class="peligro" data-a="borrar-si">Borrar</button>${CERRAR}</div></div>`),
  };
  const PREGUNTAS = () => `${selec('sens', '¿Qué tal el esfuerzo?', 2, [[1, 'Fácil'], [2, 'Justo'], [3, 'Muy duro']])}${selec('dolor', '¿Te ha dolido algo?', '', [['', 'No'], ...Object.entries(Entreno.ZONAS)])}<p class="peq suave">Si marcas una zona, tus próximas rutinas de aquí la tendrán en cuenta.</p>`;
  D.nike = () => abrir(`<form data-f="fin"><h2>Entreno con Nike</h2><input type="hidden" name="con" value="nike">${campo('min', '¿Cuántos minutos?', '', 'type="number" inputmode="numeric" min="1" max="240" required')}${PREGUNTAS()}<div class="fila"><button class="fuerte">Guardar entreno</button>${CERRAR}</div></form>`);
  /* ---------- diario ---------- */
  const tomaAhora = () => { const h = new Date().getHours(); return h < 11 ? 'desayuno' : h < 17 ? 'comida' : h < 20 ? 'snack' : 'cena'; };
  const diaApunte = () => (ruta() === 'diario' && diaDiario) || P.hoy();
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const guardarApunte = (e, id, f) => { const i = id || nuevoId(); Datos.set(`diario/${f || diaApunte()}/${i}`, e); return i; };
  const mil = (v) => (v == null ? null : Math.round(v * 1000) / 1000);
  const limpiar = (e, c) => ({ c: c || e.c, n: e.n, q: e.q, u: e.u, kb: mil(e.kb), pb: mil(e.pb), hb: mil(e.hb), fb: mil(e.fb) });
  const clave = (n) => Diario.llano(n).replace(/[^a-z0-9]/g, '') || 'x' + [...n].map((x) => x.codePointAt(0).toString(36)).join('');
  const propios = () => Datos.lista('propio').map(([propio, x]) => Object.assign({}, x, { propio }));
  const platos = () => Datos.lista('plato').map(([id, x]) => Object.assign({ plato: id }, x));
  const alimento = (n) => propios().find((x) => x.n === n) || Diario.TODO.find((x) => x.n === n);
  const TABS = [['rec', 'Recientes'], ['fav', 'Favoritos'], ['mis', 'Mis comidas']];

  /** Apunte listo para añadir, con la última cantidad usada si ya se ha comido antes. */
  function propuesta(x) {
    const ms = Diario.medidas(x), ya = apunte.previos.get(Diario.llano(x.n)), m = (ya && ms.find((y) => y.u === ya.u)) || ms[0];
    return Object.assign({ n: x.n }, m, { q: ya && m.u === ya.u ? ya.q : m.q });
  }
  function filasDe(txt) {
    const dePlato = (x) => ({ n: x.n, plato: x }), deX = (x) => ({ n: x.n, e: propuesta(x) }), ll = Diario.llano(txt.trim());
    if (ll) return [...platos().filter((x) => Diario.llano(x.n).includes(ll)).map(dePlato), ...Diario.buscar(txt, 25, propios()).map(deX)];
    if (apunte.tab === 'fav') return Datos.lista('favorito').map(([, e]) => ({ n: e.n, e })).sort((a, b) => a.n.localeCompare(b.n, 'es'));
    if (apunte.tab === 'mis') return [...platos().map(dePlato), ...propios().map(deX)];
    const h = Diario.habituales(apunte.todos, apunte.c, 15).map((e) => ({ n: e.n, e })), hay = new Set(h.map((x) => Diario.llano(x.n)));
    return h.length >= 6 ? h : [...h, ...Diario.ideas(apunte.c).filter((x) => !hay.has(x.b)).map((x) => Object.assign(deX(x), { idea: 1 }))];
  }
  function resultados(txt) {
    const num = contexto().numeros, fs = apunte.filas = filasDe(txt), b = txt.trim(); let idea = false;
    const html = fs.map((x, i) => {
      const k = x.plato ? Diario.total(x.plato.es).k : x.e.kb == null ? null : Diario.kcal(x.e), cab = x.idea && !idea ? '<li class="suave peq">Ideas para esta comida</li>' : ''; idea = idea || !!x.idea;
      const sub = x.plato ? x.plato.es.map((e) => e.n).join(', ') : medida(x.e) + (x.e.g > 1 ? ` (${nf(x.e.g * x.e.q)} g)` : '');
      return `${cab}<li class="alim"><span class="ficha chica ${apunte.c}" aria-hidden="true">${x.plato ? '🍽️' : Diario.emoji(x.n)}</span><button type="button" class="opcion" data-a="elegir" data-v="${i}"><span>${esc(x.n)}</span><span class="peq suave">${num && k != null ? `${redondo(k)} kcal · ` : ''}${esc(sub)}</span></button><button type="button" class="mas" data-a="rapido" data-v="${i}" aria-pressed="false" aria-label="Añadir ${esc(x.n)}">+</button></li>`;
    }).join('');
    const vacio = b ? 'No está en la lista. Puedes crearlo o apuntarlo a mano.' : { fav: 'Aún no tienes favoritos. Abre un alimento y pulsa «Favorito».', mis: 'Aquí salen las comidas que guardes enteras y los alimentos que crees tú.' }[apunte.tab];
    return `${html || `<li class="suave">${vacio}</li>`}<li class="fila enlaces"><button type="button" class="enlace" data-a="crear">Crear alimento</button><button type="button" class="enlace" data-a="a-mano">Apuntar a mano</button></li>`;
  }
  function cuenta() {
    const c = contexto(), es = apuntes(diaApunte()).filter((e) => e.c === apunte.c), k = c.numeros ? ` · ${redondo(Diario.total(es).k)} kcal` : '';
    return es.length ? `<b>${es.length} ${es.length > 1 ? 'alimentos' : 'alimento'}${k}</b>${c.numeros ? `<br><span class="peq suave">Orientativo: ${margen(c, apunte.c)}</span>` : ''}` : `<span class="suave">Nada apuntado aún${c.numeros ? `<br><span class="peq">Orientativo: ${margen(c, apunte.c)}</span>` : ''}</span>`;
  }
  const refrescar = () => { $('#res').innerHTML = resultados($('#f-buscar').value); $('#res').scrollTop = 0; $('#cuenta').innerHTML = cuenta(); $('#tabs').hidden = !!$('#f-buscar').value.trim(); dlg.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === apunte.tab)); };
  /** Lista para añadir varios alimentos seguidos. */
  function listar(txt) {
    apunte.todos = Datos.lista('diario').slice(-400).map((x) => Diario.completar(x[1])); apunte.previos = new Map(apunte.todos.map((e) => [Diario.llano(e.n), e]));
    Object.assign(apunte, { id: null, ms: null, lista: true });
    abrir(`<form data-f="nada"><div class="fila sep"><select id="f-toma" name="toma" aria-label="Comida del día">${TOMAS.map(([k, n]) => op(k, n, apunte.c)).join('')}</select><button type="button" class="enlace" data-a="cerrar">Cerrar</button></div>
      <input id="f-buscar" type="search" aria-label="Buscar alimento, plato o receta" autocomplete="off" maxlength="60" placeholder="Buscar alimento, plato o receta" value="${esc(txt || '')}"><div class="tabs" id="tabs">${TABS.map(([k, n]) => `<button type="button" data-a="tab" data-v="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
      <ul class="lista" id="res"></ul><div class="fila sep pie"><p id="cuenta" aria-live="polite"></p><button type="button" class="fuerte" data-a="cerrar">Hecho</button></div></form>`, 'registro');
    refrescar();
  }
  D.anotar = (c) => { apunte = { c: c || tomaAhora(), tab: 'rec' }; listar(); $('#f-buscar').focus(); };
  const volver = () => { if (apunte.lista) listar(apunte.txt); else dlg.close(); };
  const ATRAS = () => `<button type="button" data-a="volver">${apunte.lista ? 'Volver' : 'Cerrar'}</button>`;
  /** Ficha con la cantidad. ms = formas de medir; vacío = apunte a mano. */
  function cantidad(n, ms, i, id) {
    const num = contexto().numeros, m = ms && ms[i], x = ms && alimento(n); if ($('#f-buscar')) apunte.txt = $('#f-buscar').value; Object.assign(apunte, { n, ms, id });
    const toma = selec('toma', 'Comida', apunte.c, TOMAS.map((t) => [t[0], t[1]]));
    abrir(`<form data-f="cantidad"><div class="fila sep">${ATRAS()}${ms ? `<button type="button" class="fav" data-a="favorito" aria-pressed="${!!Datos.get('favorito/' + clave(n))}">${CORAZON}Favorito</button>` : ''}</div><h2>${ms ? esc(n) : 'Apuntar a mano'}</h2>
      ${ms ? `${num && m.kb != null ? '<div id="calc" aria-live="polite"></div>' : ''}<div class="paso"><button type="button" class="mas menos" data-a="sumar" data-v="-1" aria-label="Menos">−</button><input name="q" type="number" inputmode="decimal" step="any" min="0.1" max="3000" required aria-label="Cantidad" value="${m.q}"><button type="button" class="mas" data-a="sumar" data-v="1" aria-label="Más">+</button></div>
        <div class="rejilla">${ms.length > 1 ? selec('u', 'Medida', i, ms.map((y, k) => [k, y.u === 'g' ? 'gramos' : `${y.u} (${nf(y.g)} g)`])) : `<div class="campo"><b>Medida</b><p style="padding:.6rem 0">${esc(m.u)}</p></div>`}${toma}</div>`
      : `${campo('n', '¿Qué era?', n, 'maxlength="60" required')}${num ? campo('k', 'Calorías, si las sabes', '', 'type="number" inputmode="numeric" min="0" max="5000"', 'Si no lo sabes, déjalo vacío.') : ''}${toma}`}
      <div class="fila"><button class="fuerte">${id ? 'Guardar cambios' : 'Añadir'}</button>${id ? '<button type="button" class="peligro" data-a="borrar-apunte">Borrar</button>' : ''}${!id && x && x.propio ? `<button type="button" class="enlace peligro" data-a="borrar-propio" data-v="${x.propio}">Quitar de mis alimentos</button>` : ''}</div></form>`);
    calcular();
  }
  function calcular() {
    const e = $('#calc'), f = e && e.closest('form'); if (!e) return; const m = apunte.ms[f.u ? +f.u.value : 0], q = Number(f.q.value) || 0, g = (v) => (v == null ? '–' : `${nf(v * q, v * q < 10 ? 1 : 0)} g`);
    e.innerHTML = `<p><b class="num">${redondo(m.kb * q)}</b> kcal</p><dl class="datos"><div><dt>Hidratos</dt><dd>${g(m.hb)}</dd></div><div><dt>Proteína</dt><dd>${g(m.pb)}</dd></div><div><dt>Grasas</dt><dd>${g(m.fb)}</dd></div></dl>`;
  }
  function crear(n) {
    const num = contexto().numeros, dato = (k, l, at) => campo(k, l, '', `type="number" inputmode="decimal" step="any" min="0" ${at}`);
    abrir(`<form data-f="propio"><div>${ATRAS()}</div><h2>Crear alimento</h2>${campo('n', 'Nombre', n, 'maxlength="60" required')}${num ? `<p class="suave">Copia los datos de la etiqueta. Se guarda para otras veces.</p><div class="rejilla">${selec('por', 'Los datos son por', 'g', [['g', '100 gramos'], ['r', 'Una ración entera']])}${dato('g', 'Gramos de tu ración', 'max="3000" value="100"')}</div>
      <div class="rejilla cuatro">${dato('k', 'Calorías (kcal)', 'max="5000" required')}${dato('h', 'Hidratos (g)', 'max="1000"')}${dato('p', 'Proteína (g)', 'max="1000"')}${dato('f', 'Grasas (g)', 'max="1000"')}</div>` : ''}<p class="error" role="alert"></p><div><button class="fuerte">Guardar</button></div></form>`);
    $('#f-n').focus();
  }
  function verPlato(x) {
    const num = contexto().numeros; apunte.txt = $('#f-buscar').value; apunte.plato = x;
    abrir(`<div class="cuerpo"><div>${ATRAS()}</div><h2>${esc(x.n)}</h2>${num ? `<p class="num">${redondo(Diario.total(x.es).k)} kcal</p>` : ''}<ul class="lista">${x.es.map((e) => `<li>${esc(e.n)} <span class="peq suave">${esc(medida(e))}</span></li>`).join('')}</ul><div class="fila"><button class="fuerte" data-a="poner-plato">Añadir todo</button><button class="peligro" data-a="borrar-plato">Borrar esta comida</button></div></div>`);
  }
  const poner = (x) => (x.plato ? x.plato.es : [x.e]).map((e) => guardarApunte(limpiar(e, apunte.c)));
  let G = null;
  function guia(id) { G = { g: Coach.GUIAS.find((x) => x.id === id), i: 0 }; pasoGuia(); }
  function pasoGuia() {
    clearInterval(G.t); const { g, i } = G, [t, s, seg] = g.pasos[i], ult = i === g.pasos.length - 1; let extra = '';
    if (g.datos && i === 0 && contexto().numeros) { const c = contexto(); extra = `<p class="nota">${c.ritmo === null ? 'Aún no hay pesajes suficientes para ver tu ritmo: hacen falta al menos cuatro repartidos en diez días.' : `Tu tendencia de las últimas cuatro semanas es de ${c.ritmo > 0 ? '+' : ''}${nf(c.ritmo, 2)} kg por semana.`}</p>`; }
    abrir(`<form data-f="guia"><p class="suave">${g.t} · ${i + 1} de ${g.pasos.length}</p><h2>${t}</h2><p>${s}</p>${extra}${seg ? `<div class="fila"><b class="num" id="crono" style="font-size:3rem">${Math.floor(seg / 60)}:00</b><button type="button" data-a="crono" data-v="${seg}">Poner en marcha</button></div>` : ''}
      ${g.escribe && i !== 1 ? `<textarea name="txt" rows="3" maxlength="400" aria-label="${t}"></textarea><p class="peq suave">${ult ? 'Esta frase se guarda para que puedas releerla.' : 'Esto no se guarda.'}</p>` : ''}${g.escribe || g.id === 'atracon' ? `<details><summary>Esto me supera</summary>${AYUDA}</details>` : ''}
      <div class="fila"><button class="fuerte">${ult ? 'Terminar' : 'Siguiente'}</button>${CERRAR}</div></form>`);
  }

  /* ---------- sesión guiada ---------- */
  let S = null, audio = null;
  function pitido(hz) { try { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(0.15, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.25); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.25); } catch (e) { /* sin sonido */ } }
  const pantalla = () => { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').then((w) => { if (S) S.w = w; else w.release(); }).catch(() => {}); };
  function iniciar() {
    const c = contexto(); if (c.bloqueo) return;
    const s = Entreno.sesion(c.p, c.plan.imc, claveSesion(c));
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { /* sin sonido */ }
    S = { pasos: [{ e: null, seg: 8, tipo: 'Prepárate' }, ...s.pasos], i: -1, hecho: 0, pausa: false }; pantalla(); avanzar();
    S.t = setInterval(tic, 200);
  }
  function avanzar() {
    if (S.i >= 0) S.hecho += S.pasos[S.i].seg - Math.max(0, S.resta);
    S.i++; if (S.i >= S.pasos.length) return fin();
    const x = S.pasos[S.i], sig = S.pasos.slice(S.i + 1).find((q) => q.e); const v = x.e || (sig && sig.e), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches; S.resta = x.seg; S.hasta = Date.now() + x.seg * 1000; pitido(x.trabajo ? 880 : 520);
    abrir(`<div class="cuerpo"><div><div class="avance"><i style="width:${100 * S.i / S.pasos.length}%"></i></div><p style="margin-top:1rem">${x.tipo}</p></div><div><h2>${x.e ? x.e.nombre : sig ? 'Ahora viene: ' + sig.e.nombre : 'Descansa'}</h2><p style="margin-top:.6rem">${(x.e || (sig && sig.e) || { como: '' }).como}</p>${v ? `<p style="margin-top:.4rem">${verVideo(v, 'video')}</p>` : ''}</div>${v ? (quieto ? Dibujos.vinetas(v) : Dibujos.animado(v)) : ''}<div class="reloj" id="reloj">${x.seg}</div>
      <div><p class="peq" style="margin-bottom:.8rem">Si algo te duele, para. Notar esfuerzo está bien; notar dolor, no.</p><div class="fila"><button class="fuerte" data-a="pausa">${S.pausa ? 'Seguir' : 'Pausa'}</button><button data-a="saltar">Saltar</button><button data-a="fin">Terminar</button></div></div></div>`, 'sesion' + (S.pausa ? ' pausa' : ''));
  }
  function tic() {
    if (!S || S.pausa) return; const antes = Math.ceil(S.resta); S.resta = (S.hasta - Date.now()) / 1000; const n = Math.ceil(S.resta);
    if (n <= 0) return avanzar();
    if (n !== antes) { $('#reloj').textContent = n; if (n <= 3) pitido(440); }
  }
  function pausa() { S.pausa = !S.pausa; if (!S.pausa) S.hasta = Date.now() + S.resta * 1000; dlg.classList.toggle('pausa', S.pausa); $('[data-a=pausa]').textContent = S.pausa ? 'Seguir' : 'Pausa'; }
  function parar() { if (S) { clearInterval(S.t); if (S.w) S.w.release().catch(() => {}); S = null; } }
  function fin() {
    if (S.i < S.pasos.length) S.hecho += S.pasos[S.i].seg - Math.max(0, S.resta);
    const min = Math.max(1, Math.round(S.hecho / 60)), corta = S.hecho < 60; parar();
    if (corta) { dlg.close(); return; }
    abrir(`<form data-f="fin"><h2>${min} ${min === 1 ? 'minuto' : 'minutos'} hechos</h2><input type="hidden" name="min" value="${min}">${PREGUNTAS()}<button class="fuerte">Guardar entreno</button></form>`);
  }

  /* ---------- acciones ---------- */
  const cambiarPerfil = (o) => Datos.set('perfil', Object.assign({}, perfil(), o));
  function bajar(nombre, obj) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(obj)], { type: 'application/json' })); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  function importar() {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = async () => { try { const o = limpio(JSON.parse(await i.files[0].text()).datos); if (!Object.keys(o).length) throw 0; Datos.fusionar(o); Nube.programar(); borrador = null; pintar(true); avisar('Copia recuperada'); } catch (e) { avisar('Ese fichero no es una copia de iHealthPanel.'); } };
    i.click();
  }
  const A = {
    empezar() { borrador = {}; paso = 0; pintar(true); }, atras() { if (paso) paso--; else borrador = null; pintar(true); },
    'usar-fecha'(b) { $('[name=fechaMeta]').value = b.dataset.v; previo(); }, 'usar-meta'(b) { $('[name=meta]').value = b.dataset.v; previo(); },
    'mover-fecha'(b) { cambiarPerfil({ fechaMeta: b.dataset.v }); pintar(); avisar('Fecha cambiada'); },
    ajustes() { location.hash = 'ajustes'; }, nube: D.nube, entrar: D.entrar, nike: () => D.nike(),
    anotar: (b) => D.anotar(b.dataset.v), 'dia-diario'(b) { diaDiario = b.dataset.v; pintar(); },
    tab(b) { apunte.tab = b.dataset.v; refrescar(); }, volver, crear() { apunte.txt = $('#f-buscar').value; crear(apunte.txt.trim()); },
    elegir(b) {
      const { e, plato } = apunte.filas[+b.dataset.v]; if (plato) return verPlato(plato);
      const x = alimento(e.n), ms = x ? Diario.medidas(x) : null, i = ms ? ms.findIndex((m) => m.u === e.u) : -1; if (i >= 0 && x.g) { ms[i].q = e.q; cantidad(e.n, ms, i); } else cantidad(e.n, [e], 0);
    },
    /** Añade con un toque; otro toque lo deshace. */
    rapido(b) {
      const x = apunte.filas[+b.dataset.v]; if (x.ids) { x.ids.forEach((id) => Datos.set(`diario/${diaApunte()}/${id}`, null)); x.ids = null; } else x.ids = poner(x);
      b.setAttribute('aria-pressed', !!x.ids); b.setAttribute('aria-label', `${x.ids ? 'Quitar' : 'Añadir'} ${x.n}`); $('#cuenta').innerHTML = cuenta(); pintar();
    },
    sumar(b) { const q = b.closest('form').q, m = apunte.ms[q.form.u ? +q.form.u.value : 0], s = m.u === 'g' ? 10 : 0.5, v = Number(q.value) || 0; q.value = Math.max(s, Math.round((v + s * b.dataset.v) * 100) / 100); calcular(); },
    favorito(b) { const k = 'favorito/' + clave(apunte.n), si = !Datos.get(k), f = b.closest('form'), m = apunte.ms[f.u ? +f.u.value : 0], e = limpiar(Object.assign({}, m, { n: apunte.n, q: Number(f.q.value) || m.q }), 'x'); delete e.c; if (m.g) e.g = m.g; Datos.set(k, si ? e : null); b.setAttribute('aria-pressed', si); },
    'a-mano'() { cantidad($('#f-buscar').value.trim(), null); },
    'del-menu'(b) { const f = diaApunte(), x = semanaMenu(contexto(), P.lunes(f))[(P.aFecha(f).getUTCDay() + 6) % 7].find((y) => y.tipo === b.dataset.v), r = x.receta; guardarApunte(limpiar({ c: x.tipo, n: r.nombre, q: 1, u: 'ración', kb: x.kcal, pb: x.prot, hb: r.hid * x.factor, fb: r.grasa * x.factor })); pintar(); avisar('Apuntado'); },
    'de-ayer'(b) { apuntes(P.sumar(diaApunte(), -1)).filter((e) => e.c === b.dataset.v).forEach((e) => guardarApunte(limpiar(e))); pintar(); avisar('Apuntado'); },
    'editar-apunte'(b) { const v = Datos.get(`diario/${diaApunte()}/${b.dataset.v}`); if (!v) return; const e = Diario.completar(v), x = alimento(e.n), ms = x && x.g ? Diario.medidas(x) : null, i = ms ? ms.findIndex((m) => m.u === e.u) : -1; apunte = { c: e.c }; if (i >= 0) { ms[i].q = e.q; cantidad(e.n, ms, i, b.dataset.v); } else cantidad(e.n, [e], 0, b.dataset.v); },
    'borrar-apunte'() { Datos.set(`diario/${diaApunte()}/${apunte.id}`, null); dlg.close(); pintar(); avisar('Apunte borrado'); },
    'borrar-propio'(b) { Datos.set('propio/' + b.dataset.v, null); volver(); avisar('Quitado. Lo que ya apuntaste sigue en el diario.'); },
    'guardar-plato'(b) { apunte = { c: b.dataset.v }; abrir(`<form data-f="plato"><h2>Guardar comida</h2>${campo('n', '¿Cómo la llamas?', `Mi ${nombreToma(b.dataset.v).toLowerCase()}`, 'maxlength="60" required', 'Podrás añadirla entera con un toque desde «Mis comidas».')}<div class="fila"><button class="fuerte">Guardar</button>${CERRAR}</div></form>`); $('#f-n').select(); },
    'poner-plato'() { poner({ plato: apunte.plato }); pintar(); volver(); avisar('Apuntado'); },
    'borrar-plato'() { Datos.set('plato/' + apunte.plato.plato, null); volver(); avisar('Comida borrada'); },
    vaso(b) { const k = 'agua/' + diaApunte(), n = +b.dataset.v; Datos.set(k, Datos.get(k) === n ? n - 1 : n); pintar(); const z = $(`[data-a=vaso][data-v="${n}"]`); if (z) z.focus({ preventScroll: true }); },
    borrar: D.borrar, importar, cerrar: () => dlg.close(),
    animo(b) { const k = 'animo/' + P.hoy(); Datos.set(k, { n: +b.dataset.v }); pintar(); },
    dia(b) { diaMenu = +b.dataset.v; pintar(); },
    cambiar(b) { const l = P.lunes(P.hoy()), t = b.dataset.v.slice(2), xs = Comida.aptas(perfil(), t), i = xs.findIndex((r) => r.id === b.dataset.r); Datos.set('menu/' + l, Object.assign({}, Datos.get('menu/' + l), { [b.dataset.v]: xs[(i + 1) % xs.length].id })); pintar(); },
    vetar(b) { cambiarPerfil({ vetados: [...new Set([...(perfil().vetados || []), b.dataset.v])] }); pintar(); avisar('Quitado de tus rutinas'); },
    desvetar(b) { cambiarPerfil({ vetados: (perfil().vetados || []).filter((x) => x !== b.dataset.v) }); pintar(); },
    otra() { variante++; pintar(true); }, iniciar, pausa, saltar: () => avanzar(), fin, video() { if (S && !S.pausa) pausa(); },
    guia: (b) => guia(b.dataset.v),
    crono(b) { const h = Date.now() + b.dataset.v * 1000; b.hidden = true; G.t = setInterval(() => { const s = Math.max(0, Math.ceil((h - Date.now()) / 1000)), e = $('#crono'); if (!e || !dlg.open) return clearInterval(G.t); e.textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Hecho'; if (!s) clearInterval(G.t); }, 250); },
    'borrar-peso'(b) { Datos.set('peso/' + b.dataset.v, null); pintar(); avisar('Pesaje borrado'); },
    exportar() { bajar(`ihealthpanel-${P.hoy()}.json`, { app: 'ihealthpanel', datos: Datos.todo() }); },
    async 'bajar-acceso'() { bajar('acceso.json', await Nube.acceso()); },
    async sincronizar(b) { b.disabled = true; await Nube.sincronizar(); pintar(); avisar(Nube.estado === 'ok' ? 'Todo sincronizado' : Nube.error); },
    async desconectar() { await Nube.desconectar(); pintar(); avisar('Desconectado. Tus datos siguen en este navegador.'); },
    async 'borrar-si'() { await Nube.desconectar(); Datos.borrar(); borrador = null; dlg.close(); location.hash = ''; pintar(true); },
  };
  const guardarPerfil = (b) => { if (!b.fechaInicio) b.fechaInicio = P.hoy(); if (b.pesoInicial && b.meta < P.pesoMin(b) && !P.sinDeficit(b, b.pesoInicial)) { avisar(`La meta tiene que ser de ${kg(P.pesoMin(b))} o más.`); $('[name=meta]').focus(); return false; } Datos.set('perfil', b); return true; };
  const F = {
    nada() { const b = $('#res button'); if (b && apunte.filas.length && $('#f-buscar').value.trim()) b.click(); },
    cantidad(f) {
      const m = apunte.ms && apunte.ms[f.u ? +f.u.value : 0], c = f.toma.value; apunte.c = c;
      guardarApunte(limpiar(m ? Object.assign({}, m, { c, n: apunte.n, q: Number(f.q.value) }) : { c, n: f.n.value.trim(), q: 1, u: 'ración', kb: f.k && f.k.value !== '' ? Number(f.k.value) : null }), apunte.id);
      apunte.txt = ''; pintar(); volver(); avisar(apunte.id ? 'Guardado' : 'Apuntado');
    },
    propio(f) {
      const n = f.n.value.trim(), v = (k) => (f[k] && f[k].value !== '' ? Number(f[k].value) : null), por = f.por && f.por.value === 'g', k = v('k'), h = v('h'), p = v('p'), g = v('f'), en = 4 * (h || 0) + 4 * (p || 0) + 9 * (g || 0);
      if (!n) return; if (k != null && en > k * 1.25 + 15) { $('.error', f).textContent = `Los hidratos, la proteína y las grasas suman unas ${nf(en)} kcal, más de las ${nf(k)} que has puesto. Revisa los datos.`; return; }
      Datos.set('propio/' + clave(n), por ? { n, k, p, h, f: g, g: v('g') || 100, r: 'ración' } : { n, kr: k, pr: p, hr: h, fr: g });
      const ms = Diario.medidas(alimento(n)); cantidad(n, ms, 0); avisar('Alimento guardado');
    },
    plato(f) { const n = f.n.value.trim(); if (!n) return; Datos.set('plato/' + clave(n), { n, es: apuntes(diaApunte()).filter((e) => e.c === apunte.c).map((e) => limpiar(e)) }); dlg.close(); avisar('Guardada en «Mis comidas»'); },
    alta(f) {
      leerForm(f, borrador, [paso]);
      if (paso === 1 && borrador.meta < P.pesoMin(borrador) && !P.sinDeficit(borrador, borrador.pesoInicial)) { $('[name=meta]').focus(); return avisar(`La meta tiene que ser de ${kg(P.pesoMin(borrador))} o más.`); }
      if (paso < PASOS.length - 1) { paso++; return pintar(true); }
      if (guardarPerfil(borrador)) { Datos.set('peso/' + P.hoy(), borrador.pesoInicial); borrador = null; location.hash = 'hoy'; pintar(true); }
    },
    perfil(f) { if (guardarPerfil(leerForm(f, borrador, [0, 1, 2, 3]))) { location.hash = 'hoy'; avisar('Cambios guardados'); } },
    peso(f) { Datos.set('peso/' + P.hoy(), Number(f.kg.value)); pintar(); avisar('Peso guardado'); },
    si(f) { Datos.set('sientonces', { si: f.si.value.trim(), entonces: f.entonces.value.trim() }); avisar('Guardado'); },
    fin(f) {
      const z = f.dolor.value, k = 'entreno/' + P.hoy(), ya = Datos.get(k); Datos.set(k, { min: +f.min.value + (ya ? ya.min : 0), sens: +f.sens.value, dolor: z || undefined, con: f.con ? f.con.value : (ya && ya.con) || undefined });
      if (z) { const d = Object.assign({}, perfil().dolores); d[z] = Math.min(2, (d[z] || 0) + 1); cambiarPerfil({ dolores: d }); }
      dlg.close(); pintar(true); avisar(z ? `Guardado. Cuidaremos esa zona: ${Entreno.ZONAS[z].toLowerCase()}.` : 'Entreno guardado');
    },
    guia(f) { const ult = G.i === G.g.pasos.length - 1; if (ult) { if (f.txt && f.txt.value.trim()) Datos.set('nota/' + P.hoy(), f.txt.value.trim()); dlg.close(); pintar(); } else { G.i++; pasoGuia(); } },
    nube: (f) => conRed(f, () => Nube.conectar({ owner: f.owner.value.trim(), repo: f.repo.value.trim(), token: f.token.value.trim() }, f.clave.value)),
    entrar: (f) => conRed(f, () => Nube.entrar(acceso, f.clave.value)),
  };
  async function conRed(f, op) {
    const b = $('.fuerte', f), t = b.textContent, e = $('.error', f); b.disabled = true; b.textContent = 'Un momento…'; e.textContent = '';
    try { await op(); dlg.close(); borrador = null; pintar(true); avisar(perfil() ? 'Conectado' : 'Conectado. Ahora crea tu plan.'); } catch (x) { e.textContent = x.message; b.disabled = false; b.textContent = t; }
  }

  document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && A[b.dataset.a]) A[b.dataset.a](b); });
  document.addEventListener('submit', (e) => { const n = e.target.dataset.f; if (F[n]) { e.preventDefault(); F[n](e.target); } });
  document.addEventListener('input', (e) => { if (e.target.id === 'f-buscar') refrescar(); if ($('#calc')) { if (e.target.name === 'u') { const m = apunte.ms[+e.target.value]; e.target.form.q.value = m.q; } calcular(); } if (e.target.closest('form') && $('#previo')) previo(); });
  document.addEventListener('change', (e) => {
    const d = e.target.dataset; if (e.target.id === 'f-toma') { apunte.c = e.target.value; if ($('#res')) refrescar(); }
    if (d.h) { const k = 'habitos/' + P.hoy(); Datos.set(k, Object.assign({}, Datos.get(k), { [d.h]: e.target.checked })); }
    if (d.c) { const k = 'compra/' + P.lunes(P.hoy()); Datos.set(k, Object.assign({}, Datos.get(k), { [d.c]: e.target.checked })); e.target.nextElementSibling.classList.toggle('hecho', e.target.checked); }
  });
  dlg.addEventListener('close', () => { parar(); if (G) clearInterval(G.t); dlg.innerHTML = ''; });
  dlg.addEventListener('cancel', (e) => { if (S) { e.preventDefault(); if (!S.pausa) pausa(); } });
  addEventListener('hashchange', () => { diaMenu = null; diaDiario = null; pintar(true); });
  let diaPintado = P.hoy();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return; if (S) pantalla();
    if (diaPintado !== P.hoy() && !diaDiario && !dlg.open && ruta() !== 'ajustes') { diaPintado = P.hoy(); pintar(); }
    Nube.sincronizar();
  });
  addEventListener('online', () => Nube.sincronizar());
  Datos.escuchar(() => Nube.programar());
  Nube.alSincronizar = (cambio) => {
    const ocupado = dlg.open || ruta() === 'ajustes' || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName);
    if (cambio && !ocupado) pintar(); botonNube();
  };
  (async () => {
    pintar();
    await Nube.iniciar();
    if (!Nube.cfg) try { const r = await fetch('acceso.json', { cache: 'no-cache' }); if (r.ok) { const j = await r.json(); if (j.app === 'ihealthpanel' && j.ct) acceso = j; } } catch (e) { /* sin acceso.json */ }
    if (!dlg.open && !borrador) pintar();
    Nube.sincronizar();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  })();
})();
