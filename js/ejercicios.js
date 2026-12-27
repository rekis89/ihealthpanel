/* Ejercicios y generador de rutinas. Cada ejercicio declara qué zonas carga: 1 = algo, 2 = mucho.
 * Con «molestia» se quitan los de carga 2; con «dolor», todos los que tocan la zona. */
(function (root) {
  'use strict';
  const ZONAS = { cuello: 'Cuello', hombro: 'Hombros', codo: 'Codos', muneca: 'Muñecas', lumbar: 'Zona lumbar', cadera: 'Caderas', rodilla: 'Rodillas', tobillo: 'Tobillos y pies' };
  const EQUIPO = { mancuernas: 'Mancuernas', gomas: 'Gomas elásticas', kettlebell: 'Kettlebell', silla: 'Silla estable', escalon: 'Escalón o step', comba: 'Comba', fitball: 'Pelota grande', barra: 'Barra de dominadas', bici: 'Bici estática', cinta: 'Cinta de correr' };
  // id, nombre, patrón, nivel mínimo, equipo, impacto, cargas, instrucciones
  const E = [
    ['sentsilla', 'Sentadilla a la silla', 'pierna', 1, 'silla', 0, { rodilla: 1, cadera: 1 }, 'Siéntate despacio hasta rozar la silla y levántate empujando con los talones.'],
    ['sentadilla', 'Sentadilla', 'pierna', 2, '', 0, { rodilla: 2, cadera: 1, lumbar: 1, tobillo: 1 }, 'Pies al ancho de los hombros. Baja como si te sentaras, con el pecho alto.'],
    ['goblet', 'Sentadilla con mancuerna', 'pierna', 2, 'mancuernas', 0, { rodilla: 2, cadera: 1, lumbar: 1, muneca: 1, tobillo: 1 }, 'Sujeta la mancuerna pegada al pecho. Baja controlando y sube fuerte.'],
    ['zancada', 'Zancada atrás', 'pierna', 2, '', 0, { rodilla: 2, cadera: 2, tobillo: 1 }, 'Da un paso atrás y baja en vertical. Alterna las piernas.'],
    ['subirstep', 'Subidas al escalón', 'pierna', 1, 'escalon', 0, { rodilla: 2, cadera: 1, tobillo: 1 }, 'Sube apoyando todo el pie. Baja despacio y alterna.'],
    ['extpierna', 'Extensión de rodilla sentado', 'pierna', 1, 'silla', 0, { rodilla: 1 }, 'Sentado, estira una pierna, aguanta 2 segundos y baja. Alterna.'],
    ['abduccion', 'Elevación lateral de pierna tumbado', 'pierna', 1, '', 0, { cadera: 1 }, 'Tumbado de lado, sube la pierna de arriba sin girar la cadera. Cambia a la mitad.'],
    ['gemelos', 'Elevación de talones', 'pierna', 1, '', 0, { tobillo: 2 }, 'De pie, sube a las puntas y baja lento. Apóyate en la pared si quieres.'],
    ['puente', 'Puente de glúteos', 'cadera', 1, '', 0, { lumbar: 1 }, 'Boca arriba, pies apoyados. Sube la cadera apretando glúteos y baja despacio.'],
    ['puentesolo', 'Puente a una pierna', 'cadera', 3, '', 0, { lumbar: 2, cadera: 1 }, 'Como el puente, con una pierna estirada. Cambia a la mitad.'],
    ['rumano', 'Peso muerto rumano', 'cadera', 2, 'mancuernas', 0, { lumbar: 2, cadera: 1 }, 'Lleva la cadera atrás con la espalda recta y las mancuernas pegadas a las piernas.'],
    ['swing', 'Swing con kettlebell', 'cadera', 3, 'kettlebell', 0, { lumbar: 2, hombro: 1, cadera: 1, codo: 1 }, 'Impulsa la pesa con la cadera, no con los brazos. Espalda recta siempre.'],
    ['patada', 'Extensión de cadera de pie', 'cadera', 1, '', 0, { cadera: 1 }, 'De pie y con apoyo, lleva una pierna atrás sin arquear la espalda. Alterna.'],
    ['almeja', 'Almeja', 'cadera', 1, '', 0, {}, 'Tumbado de lado y rodillas dobladas, separa las rodillas con los pies juntos. Cambia a la mitad.'],
    ['flexpared', 'Flexiones en la pared', 'empuje', 1, '', 0, { hombro: 1, muneca: 1, codo: 1 }, 'Manos en la pared a la altura del pecho. Acerca el pecho y empuja.'],
    ['flexrod', 'Flexiones con rodillas apoyadas', 'empuje', 2, '', 0, { hombro: 1, muneca: 2, codo: 1, rodilla: 1 }, 'Cuerpo recto de rodillas a cabeza. Baja el pecho y empuja el suelo.'],
    ['flexion', 'Flexiones', 'empuje', 3, '', 0, { hombro: 2, muneca: 2, codo: 1, lumbar: 1 }, 'Cuerpo en tabla. Codos a 45 grados, baja y empuja.'],
    ['presssuelo', 'Press de pecho en el suelo', 'empuje', 1, 'mancuernas', 0, { hombro: 1, codo: 1, muneca: 1 }, 'Boca arriba, baja hasta que el brazo toque el suelo y empuja al techo.'],
    ['presshombro', 'Press de hombros sentado', 'empuje', 2, 'mancuernas', 0, { hombro: 2, cuello: 1, codo: 1, muneca: 1 }, 'Sube las mancuernas sin encoger los hombros.'],
    ['pressgoma', 'Press de pecho con goma', 'empuje', 1, 'gomas', 0, { hombro: 1, codo: 1 }, 'Goma por detrás de la espalda. Empuja al frente y vuelve lento.'],
    ['punos', 'Puñetazos suaves al aire', 'empuje', 1, '', 0, { hombro: 1, codo: 1 }, 'Rodillas blandas. Lanza golpes al frente a ritmo, sin bloquear el codo.'],
    ['remogoma', 'Remo con goma', 'tiron', 1, 'gomas', 0, { hombro: 1, codo: 1 }, 'Engancha la goma a algo firme. Tira llevando los codos atrás.'],
    ['remomanc', 'Remo con mancuerna y apoyo', 'tiron', 1, 'mancuernas', 0, { lumbar: 1, codo: 1, muneca: 1 }, 'Apoya una mano, espalda recta. Lleva el codo a la cadera. Cambia a la mitad.'],
    ['abregoma', 'Aperturas con goma', 'tiron', 1, 'gomas', 0, { hombro: 1 }, 'Brazos al frente. Separa las manos juntando los omóplatos.'],
    ['dominada', 'Dominadas', 'tiron', 3, 'barra', 0, { hombro: 2, codo: 2, muneca: 1, cuello: 1 }, 'Sube llevando el pecho a la barra. Baja controlando.'],
    ['superman', 'Superman', 'tiron', 2, '', 0, { lumbar: 2, cuello: 1, hombro: 1 }, 'Boca abajo, eleva brazos y piernas un poco. Aguanta 2 segundos.'],
    ['angelpared', 'Ángeles en la pared', 'tiron', 1, '', 0, { hombro: 1 }, 'Espalda en la pared. Sube y baja los brazos sin despegarlos.'],
    ['retraccion', 'Juntar omóplatos', 'tiron', 1, '', 0, {}, 'De pie, junta los omóplatos 3 segundos y suelta. Hombros lejos de las orejas.'],
    ['deadbug', 'Bicho muerto', 'core', 1, '', 0, {}, 'Boca arriba, baja brazo y pierna contrarios con la lumbar pegada al suelo.'],
    ['birddog', 'Perro de caza', 'core', 1, '', 0, { muneca: 1, rodilla: 1 }, 'A cuatro patas, estira brazo y pierna contrarios sin mover la cadera.'],
    ['plancharod', 'Plancha con rodillas', 'core', 1, '', 0, { hombro: 1, rodilla: 1 }, 'Apoya antebrazos y rodillas. Abdomen firme y respira.'],
    ['plancha', 'Plancha', 'core', 2, '', 0, { hombro: 1, lumbar: 1 }, 'Antebrazos y puntas de los pies. Línea recta, sin hundir la cadera.'],
    ['lateral', 'Plancha lateral con rodilla', 'core', 2, '', 0, { hombro: 2 }, 'Apoya antebrazo y rodilla. Sube la cadera. Cambia a la mitad.'],
    ['fitplancha', 'Plancha sobre pelota', 'core', 3, 'fitball', 0, { hombro: 2, lumbar: 1 }, 'Antebrazos en la pelota, cuerpo recto.'],
    ['vacio', 'Abdomen firme sentado', 'core', 1, '', 0, {}, 'Espalda larga. Aprieta el abdomen 5 segundos al soltar el aire y relaja.'],
    ['marcha', 'Marcha en el sitio', 'cardio', 1, '', 0, { cadera: 1 }, 'Camina en el sitio moviendo los brazos. Sube el ritmo poco a poco.'],
    ['pasolat', 'Pasos laterales', 'cardio', 1, '', 0, { rodilla: 1, tobillo: 1 }, 'Paso a un lado y al otro, rodillas blandas y brazos activos.'],
    ['boxeo', 'Boxeo sentado', 'cardio', 1, 'silla', 0, { hombro: 1, codo: 1 }, 'Sentado y con la espalda recta, golpea al frente a ritmo rápido.'],
    ['bici', 'Bici estática', 'cardio', 1, 'bici', 0, { rodilla: 1 }, 'Pedalea a un ritmo que te permita hablar con frases cortas.'],
    ['cinta', 'Caminar rápido en la cinta', 'cardio', 1, 'cinta', 0, { rodilla: 1, tobillo: 1, cadera: 1 }, 'Paso vivo, con algo de inclinación si vas cómodo.'],
    ['comba', 'Saltar a la comba', 'cardio', 2, 'comba', 1, { rodilla: 2, tobillo: 2, cadera: 1, lumbar: 1, muneca: 1 }, 'Saltos bajos, aterrizando suave con las puntas.'],
    ['jacks', 'Saltos de tijera', 'cardio', 2, '', 1, { rodilla: 2, tobillo: 2, hombro: 1, cadera: 1, lumbar: 1 }, 'Abre y cierra brazos y piernas con aterrizaje blando.'],
    ['escalador', 'Escaladores', 'cardio', 3, '', 1, { muneca: 2, hombro: 2, rodilla: 1, lumbar: 1, cadera: 1 }, 'En plancha, lleva las rodillas al pecho alternando.'],
    ['brazoscirc', 'Remar en el aire', 'cardio', 1, '', 0, { hombro: 1 }, 'De pie, rema con los dos brazos a ritmo vivo, con el abdomen firme.'],
    ['respira', 'Respiración con brazos', 'movilidad', 1, '', 0, {}, 'Abre los brazos al coger aire y ciérralos al soltarlo.'],
    ['circhombro', 'Círculos de hombros', 'movilidad', 1, '', 0, { hombro: 1 }, 'Círculos grandes y lentos, hacia atrás.'],
    ['gato', 'Gato y vaca', 'movilidad', 1, '', 0, { muneca: 1, rodilla: 1 }, 'A cuatro patas, redondea y arquea la espalda con la respiración.'],
    ['circcadera', 'Círculos de cadera', 'movilidad', 1, '', 0, { cadera: 1 }, 'Manos en la cintura, dibuja círculos lentos. Cambia de sentido.'],
    ['tobillos', 'Círculos de tobillo sentado', 'movilidad', 1, '', 0, { tobillo: 1 }, 'Dibuja círculos con el pie. Cambia a la mitad.'],
    ['giros', 'Giros suaves de tronco sentado', 'movilidad', 1, '', 0, { lumbar: 1 }, 'Gira a un lado y a otro sin forzar.'],
    ['isquios', 'Estirar la parte de atrás del muslo', 'estira', 1, '', 0, { lumbar: 1 }, 'Sentado al borde, estira una pierna e inclínate con la espalda recta. Cambia a la mitad.'],
    ['pecho', 'Estirar el pecho en la pared', 'estira', 1, '', 0, { hombro: 1 }, 'Apoya el antebrazo en la pared y gira el cuerpo. Cambia a la mitad.'],
    ['nino', 'Postura del niño', 'estira', 1, '', 0, { rodilla: 1, hombro: 1, cadera: 1 }, 'Siéntate sobre los talones y estira los brazos al frente.'],
    ['calma', 'Respiración 4-6', 'estira', 1, '', 0, {}, 'Coge aire 4 segundos y suéltalo en 6. Relaja la mandíbula.'],
    ['abrazo', 'Abrazo de rodillas tumbado', 'estira', 1, '', 0, { rodilla: 1 }, 'Boca arriba, lleva las rodillas al pecho sujetando por detrás del muslo.'],
  ].map(([id, nombre, patron, nivel, equipo, impacto, carga, como]) => ({ id, nombre, patron, nivel, equipo, impacto: !!impacto, carga, como }));

  /** Motivo de exclusión, o null si se puede hacer. */
  function motivo(e, p, imc) {
    const d = p.dolores || {};
    for (const z of Object.keys(e.carga)) {
      if (d[z] === 2) return { tipo: 'dolor', txt: `carga ${ZONAS[z].toLowerCase()} (dolor)` };
      if (d[z] === 1 && e.carga[z] === 2) return { tipo: 'dolor', txt: `carga mucho ${ZONAS[z].toLowerCase()} (molestia)` };
    }
    if ((p.vetados || []).includes(e.id)) return { tipo: 'vetado', txt: 'lo has quitado tú' };
    if (e.equipo && !(p.equipo || []).includes(e.equipo)) return { tipo: 'equipo', txt: `necesita ${EQUIPO[e.equipo].toLowerCase()}` };
    if (e.nivel > (p.nivel || 1)) return { tipo: 'nivel', txt: 'más adelante, al subir de nivel' };
    if (e.impacto && imc >= 30) return { tipo: 'impacto', txt: 'saltos: de momento mejor sin impacto' };
    return null;
  }
  const ORDEN = ['pierna', 'empuje', 'cadera', 'tiron', 'cardio', 'core', 'pierna', 'cardio'];
  // Con colesterol, más trabajo aeróbico sin dejar la fuerza
  const AEROBICO = ['cardio', 'pierna', 'empuje', 'cardio', 'cadera', 'tiron', 'cardio', 'core'];
  const NUM = { 15: 5, 25: 6, 35: 7, 45: 8 };
  const TIEMPOS = { 1: [30, 30], 2: [40, 20], 3: [45, 15] };

  /** Sesión guiada: lista de pasos {e, seg, tipo, vuelta}. clave cambia la selección cada día. */
  function sesion(p, imc, clave) {
    const ok = E.filter((e) => !motivo(e, p, imc));
    const de = (pat) => Comida.barajar(ok.filter((e) => e.patron === pat), clave + pat);
    const usados = new Set(), min = p.minutos || 25, n = NUM[min], principal = [];
    const pilas = {}; ['pierna', 'empuje', 'cadera', 'tiron', 'cardio', 'core'].forEach((k) => {
      pilas[k] = de(k).sort((a, b) => (b.equipo ? 1 : 0) + b.nivel - (a.equipo ? 1 : 0) - a.nivel);
    });
    const saca = (k) => { const e = pilas[k].find((x) => !usados.has(x.id)); if (e) { usados.add(e.id); principal.push(e); } return !!e; };
    for (const k of ((p.salud || {}).colesterol ? AEROBICO : ORDEN).slice(0, n)) saca(k);
    // Si faltan huecos por dolores, se rellenan con lo que sí se puede hacer
    let sigue = true;
    while (principal.length < n && sigue) { sigue = false; for (const k of ['core', 'cadera', 'tiron', 'cardio', 'empuje', 'pierna']) if (principal.length < n && saca(k)) sigue = true; }
    const [on, off] = TIEMPOS[p.nivel || 1], pasos = [];
    de('movilidad').slice(0, 3).forEach((e) => pasos.push({ e, seg: 40, tipo: 'Calentamiento' }));
    const vueltas = principal.length ? Math.max(1, Math.floor((min - 4) / principal.length)) : 0;
    for (let v = 1; v <= vueltas; v++) for (const e of principal) {
      pasos.push({ e, seg: on, tipo: `Vuelta ${v} de ${vueltas}`, trabajo: true });
      pasos.push({ e: null, seg: off, tipo: 'Descanso' });
    }
    de('estira').slice(0, 2).forEach((e) => pasos.push({ e, seg: 40, tipo: 'Vuelta a la calma' }));
    return { principal, pasos, vueltas, on, off, min: Math.round(pasos.reduce((a, x) => a + x.seg, 0) / 60), movilidad: pasos.filter((x) => x.tipo === 'Calentamiento').map((x) => x.e) };
  }
  const excluidos = (p, imc) => E.map((e) => ({ e, m: motivo(e, p, imc) })).filter((x) => x.m);
  /** Días de la semana (0 = lunes) con entrenamiento, repartidos. */
  const DIAS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 2, 4, 5] };
  root.Entreno = { E, ZONAS, EQUIPO, motivo, sesion, excluidos, DIAS };
})(window);
