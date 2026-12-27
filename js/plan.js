/* Cálculos del plan: energía, ritmo seguro, fecha meta y tendencia del peso. Sin interfaz. */
(function (root) {
  'use strict';
  const KCAL_KG = 7700;
  const ACTIVIDAD = { sed: 1.2, lig: 1.375, mod: 1.55, alt: 1.725 };
  const SUELO = { h: 1500, m: 1200, n: 1350 };   // nunca se propone comer menos
  /** Parte del déficit máximo que se usa como poco, aunque la fecha meta permita ir más despacio. */
  const RITMO = { fecha: 0, medio: 0.75, rapido: 1 };
  const IMC_MIN = 18.5;
  const DIA = 86400000;

  const aFecha = (iso) => { const [a, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(a, m - 1, d)); };
  const aIso = (d) => d.toISOString().slice(0, 10);
  const hoy = () => { const d = new Date(); return aIso(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))); };
  const sumar = (iso, n) => aIso(new Date(aFecha(iso).getTime() + n * DIA));
  const dias = (a, b) => Math.round((aFecha(b) - aFecha(a)) / DIA);
  const lunes = (iso) => sumar(iso, -((aFecha(iso).getUTCDay() + 6) % 7));

  const edad = (p) => new Date().getFullYear() - p.nacimiento;
  const imc = (p, kg) => kg / Math.pow(p.altura / 100, 2);
  const pesoMin = (p) => Math.ceil(IMC_MIN * Math.pow(p.altura / 100, 2) * 10) / 10;
  /** Mifflin-St Jeor. Con «n» (sin indicar) usa el punto medio entre las dos fórmulas. */
  const basal = (p, kg) => 10 * kg + 6.25 * p.altura - 5 * edad(p) + ({ h: 5, m: -161, n: -78 })[p.sexo];
  const gasto = (p, kg) => basal(p, kg) * ACTIVIDAD[p.actividad];

  /** Motivo por el que NO se debe proponer déficit de calorías, o null. */
  function sinDeficit(p, kg) {
    const s = p.salud || {};
    if (edad(p) < 18) return 'menor';
    if (s.embarazo) return 'embarazo';
    if (s.tca) return 'tca';
    if (imc(p, kg) < IMC_MIN) return 'bajo';
    return null;
  }

  /** Déficit diario más alto que se permite: 0,75 % del peso por semana, 25 % del gasto, 750 kcal y el suelo. */
  function deficitMax(p, kg) {
    const g = gasto(p, kg);
    return Math.max(0, Math.min(0.0075 * kg * KCAL_KG / 7, 0.25 * g, 750, g - SUELO[p.sexo]));
  }

  /** Simula día a día aplicando una fracción (0-1) del déficit máximo. Devuelve los pesos, o null si no llega. */
  function simular(p, kg0, meta, frac, tope) {
    const curva = [kg0]; let kg = kg0;
    for (let d = 1; d <= (tope || 1460); d++) {
      const def = frac * deficitMax(p, kg);
      if (def < 20) return null;
      kg -= def / KCAL_KG; curva.push(Math.max(kg, meta));
      if (kg <= meta) return curva;
    }
    return null;
  }

  /** Plan desde un peso y un día hasta la fecha meta. */
  function calcular(p, kg, desde) {
    const g = gasto(p, kg);
    const motivo = sinDeficit(p, kg);
    const base = { gasto: g, basal: basal(p, kg), imc: imc(p, kg), motivo };
    if (motivo) return Object.assign(base, { modo: 'cuidar', kcal: g });
    const meta = Math.max(p.meta, pesoMin(p));
    if (kg <= meta) return Object.assign(base, { modo: 'mantener', kcal: g });
    const plazo = dias(desde, p.fechaMeta);
    const tope = simular(p, kg, meta, 1);
    if (!tope) return Object.assign(base, { modo: 'lejos', kcal: g - deficitMax(p, kg), deficit: deficitMax(p, kg) });
    let frac = 1, curva = tope;
    const llega = tope.length - 1 <= plazo;
    if (llega) {
      let a = 0, b = 1;
      for (let i = 0; i < 18; i++) {
        const m = (a + b) / 2, c = simular(p, kg, meta, m, plazo);
        if (c) { b = m; curva = c; } else a = m;
      }
      frac = b;
      const min = RITMO[p.ritmo] === undefined ? RITMO.medio : RITMO[p.ritmo], c = min > frac && simular(p, kg, meta, min); if (c) { frac = min; curva = c; }
    }
    const deficit = frac * deficitMax(p, kg);
    return Object.assign(base, {
      modo: 'bajar', llega, deficit, kcal: g - deficit, curva,
      fechaReal: sumar(desde, curva.length - 1), ritmo: deficit * 7 / KCAL_KG,
    });
  }

  /** Media suavizada: quita el ruido del agua y la sal. pesos = [{f, kg}] por fecha. */
  function tendencia(pesos) {
    let t = null, prev = null;
    return pesos.map(({ f, kg }) => {
      if (t === null) t = kg; else t += (1 - Math.pow(0.9, Math.max(1, dias(prev, f)))) * (kg - t);
      prev = f; return { f, kg: t };
    });
  }

  /** Kilos por semana en los últimos 28 días (negativo = baja), o null si faltan datos. */
  function ritmoReal(pesos, fin) {
    const u = pesos.filter((x) => dias(x.f, fin) <= 28 && dias(x.f, fin) >= 0);
    if (u.length < 4 || dias(u[0].f, u[u.length - 1].f) < 10) return null;
    const xs = u.map((x) => dias(u[0].f, x.f)), n = u.length;
    const mx = xs.reduce((a, b) => a + b) / n, my = u.reduce((a, b) => a + b.kg, 0) / n;
    let num = 0, den = 0;
    u.forEach((x, i) => { num += (xs[i] - mx) * (x.kg - my); den += (xs[i] - mx) ** 2; });
    return 7 * num / den;
  }

  /** Proteína orientativa (g/día), con el peso limitado al de IMC 27. null si hay enfermedad renal. */
  function proteina(p, kg) {
    if (p.salud && p.salud.rinon) return null;
    return Math.round(1.3 * Math.min(kg, 27 * Math.pow(p.altura / 100, 2)) / 5) * 5;
  }

  /** Reparto orientativo del día en gramos: grasa el 30 % de las calorías e hidratos el resto. null sin dato de proteína. */
  function macros(kcal, prot) {
    if (!prot) return null;
    const f = 0.3 * kcal / 9; return { p: prot, f: Math.round(f / 5) * 5, h: Math.round((kcal - 4 * prot - 9 * f) / 20) * 5 };
  }
  /** Vasos de 250 ml al día (EFSA: 2 l mujeres y 2,5 l hombres en total, de los que un 20 % viene de la comida). null si puede haber límite de líquidos. */
  const vasos = (p) => (p.salud && (p.salud.rinon || p.salud.corazon) ? null : { m: 6, h: 8 }[p.sexo] || 7);

  root.Plan = { RITMO, hoy, sumar, dias, lunes, aFecha, edad, imc, pesoMin, basal, gasto, sinDeficit, deficitMax, simular, calcular, tendencia, ritmoReal, proteina, macros, vasos, SUELO, KCAL_KG };
})(window);
