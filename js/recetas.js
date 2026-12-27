/* Ingredientes (kcal y proteína por 100 g en crudo, valores orientativos) y recetas para 1 persona.
 * Calorías, dieta y alérgenos de cada receta se deducen de sus ingredientes. */
(function (root) {
  'use strict';
  // nombre, kcal, proteína, pasillo, origen (c carne, p pescado, a derivado animal, v vegetal), alérgenos, [gramos por unidad, unidad]
  const I = {
    avena: ['Copos de avena', 370, 13, 'Despensa', 'v', ['gluten']],
    panint: ['Pan integral', 247, 10, 'Panadería', 'v', ['gluten']],
    tortmaiz: ['Tortillas de maíz (100 %)', 218, 5.7, 'Panadería', 'v', [], [25, 'ud']],
    arroz: ['Arroz integral', 360, 7.5, 'Despensa', 'v', []],
    quinoa: ['Quinoa', 368, 14, 'Despensa', 'v', []],
    pasta: ['Pasta integral', 350, 13, 'Despensa', 'v', ['gluten']],
    lentejas: ['Lentejas cocidas', 105, 8, 'Despensa', 'v', []],
    garbanzos: ['Garbanzos cocidos', 130, 7.5, 'Despensa', 'v', []],
    alubias: ['Alubias cocidas', 110, 7.5, 'Despensa', 'v', []],
    tomatefrito: ['Tomate triturado', 32, 1.5, 'Despensa', 'v', []],
    aceite: ['Aceite de oliva', 884, 0, 'Despensa', 'v', []],
    nueces: ['Nueces', 654, 15, 'Despensa', 'v', ['frutos']],
    semillas: ['Semillas de calabaza', 560, 30, 'Despensa', 'v', []],
    humus: ['Hummus', 230, 7.5, 'Refrigerados', 'v', ['sésamo']],
    chocolate: ['Chocolate negro 85 % sin leche', 600, 10, 'Despensa', 'v', []],
    cocoleche: ['Leche de coco ligera', 70, 0.7, 'Despensa', 'v', []],
    bebsoja: ['Bebida de soja sin azúcar', 35, 3.3, 'Refrigerados', 'v', ['soja']],
    yogsoja: ['Yogur de soja natural', 50, 4, 'Refrigerados', 'v', ['soja']],
    tofu: ['Tofu firme', 125, 13.5, 'Refrigerados', 'v', ['soja']],
    huevo: ['Huevos', 143, 12.6, 'Refrigerados', 'a', ['huevo'], [55, 'ud']],
    yogur: ['Yogur griego natural 2 %', 73, 9, 'Refrigerados', 'a', ['lácteos']],
    batido: ['Queso fresco batido 0 %', 46, 8, 'Refrigerados', 'a', ['lácteos']],
    qfresco: ['Queso fresco', 175, 12, 'Refrigerados', 'a', ['lácteos']],
    feta: ['Queso feta', 265, 14, 'Refrigerados', 'a', ['lácteos']],
    pollo: ['Pechuga de pollo', 110, 23, 'Carnicería', 'c', []],
    pavo: ['Pechuga de pavo', 107, 23, 'Carnicería', 'c', []],
    ternera: ['Ternera magra', 135, 21, 'Carnicería', 'c', []],
    merluza: ['Merluza', 78, 17, 'Pescadería', 'p', ['pescado']],
    salmon: ['Salmón', 200, 20, 'Pescadería', 'p', ['pescado']],
    atun: ['Atún al natural (lata)', 110, 25, 'Despensa', 'p', ['pescado']],
    gambas: ['Gambas peladas', 85, 19, 'Pescadería', 'p', ['marisco']],
    platano: ['Plátano', 89, 1.1, 'Fruta y verdura', 'v', [], [110, 'ud']],
    manzana: ['Manzana', 52, 0.3, 'Fruta y verdura', 'v', [], [170, 'ud']],
    frutos: ['Frutos rojos', 45, 1, 'Fruta y verdura', 'v', []],
    naranja: ['Naranja', 47, 0.9, 'Fruta y verdura', 'v', [], [180, 'ud']],
    aguacate: ['Aguacate', 160, 2, 'Fruta y verdura', 'v', []],
    tomate: ['Tomate', 18, 0.9, 'Fruta y verdura', 'v', []],
    pepino: ['Pepino', 15, 0.7, 'Fruta y verdura', 'v', []],
    pimiento: ['Pimiento', 28, 1, 'Fruta y verdura', 'v', []],
    cebolla: ['Cebolla', 40, 1.1, 'Fruta y verdura', 'v', []],
    zanahoria: ['Zanahoria', 41, 0.9, 'Fruta y verdura', 'v', []],
    calabacin: ['Calabacín', 17, 1.2, 'Fruta y verdura', 'v', []],
    berenjena: ['Berenjena', 25, 1, 'Fruta y verdura', 'v', []],
    brocoli: ['Brócoli', 34, 2.8, 'Fruta y verdura', 'v', []],
    espinacas: ['Espinacas', 23, 2.9, 'Fruta y verdura', 'v', []],
    champi: ['Champiñones', 22, 3.1, 'Fruta y verdura', 'v', []],
    lechuga: ['Ensalada variada', 17, 1.4, 'Fruta y verdura', 'v', []],
    judias: ['Judías verdes', 31, 1.8, 'Fruta y verdura', 'v', []],
    calabaza: ['Calabaza', 26, 1, 'Fruta y verdura', 'v', []],
    patata: ['Patata', 77, 2, 'Fruta y verdura', 'v', []],
    boniato: ['Boniato', 86, 1.6, 'Fruta y verdura', 'v', []],
  };
  // Grasa por 100 g; los hidratos salen de restar proteína y grasa a las calorías
  const GRASA = { avena: 7, panint: 3.3, tortmaiz: 2.9, arroz: 2.8, quinoa: 6, pasta: 2.5, lentejas: 0.4, garbanzos: 2.4, alubias: 0.5, tomatefrito: 0.3, aceite: 98.2, nueces: 65, semillas: 48, humus: 16, chocolate: 48, cocoleche: 6.8, bebsoja: 1.7, yogsoja: 2.3, tofu: 7.5, huevo: 10, yogur: 2, batido: 0.1, qfresco: 13, feta: 22, pollo: 1.9, pavo: 1.5, ternera: 5.5, merluza: 1, salmon: 13, atun: 1, gambas: 0.9, platano: 0.3, manzana: 0.2, frutos: 0.3, naranja: 0.1, aguacate: 14.7, tomate: 0.2, pepino: 0.1, pimiento: 0.3, cebolla: 0.1, zanahoria: 0.2, calabacin: 0.3, berenjena: 0.2, brocoli: 0.4, espinacas: 0.4, champi: 0.3, lechuga: 0.2, judias: 0.2, calabaza: 0.1, patata: 0.1, boniato: 0.1 };
  const R = [
    // desayunos
    ['porridge', 'Gachas de avena con plátano', 'desayuno', 8, { avena: 50, bebsoja: 250, platano: 110, nueces: 10 }, 'Cuece la avena con la bebida de soja 5 minutos, removiendo.|Añade el plátano en rodajas y las nueces.'],
    ['tostahuevo', 'Tostada con huevo y tomate', 'desayuno', 10, { panint: 70, huevo: 110, tomate: 100, aceite: 5 }, 'Tuesta el pan y ralla el tomate encima con el aceite.|Haz los huevos a la plancha o cocidos y colócalos encima.'],
    ['bolyogur', 'Bol de yogur, frutos rojos y avena', 'desayuno', 4, { yogur: 250, frutos: 120, avena: 35, semillas: 10 }, 'Pon el yogur en un bol.|Añade los frutos rojos, la avena y las semillas.'],
    ['tostaguacate', 'Tostada de aguacate y garbanzos', 'desayuno', 8, { panint: 70, aguacate: 60, garbanzos: 70, tomate: 80 }, 'Aplasta el aguacate con los garbanzos y una pizca de sal y limón.|Unta el pan tostado y cubre con tomate.'],
    ['tortiespin', 'Tortilla de espinacas con naranja', 'desayuno', 10, { huevo: 110, espinacas: 80, aceite: 5, naranja: 180, tortmaiz: 50 }, 'Saltea las espinacas 2 minutos.|Añade los huevos batidos y cuaja a fuego medio.|Acompaña con las tortillas y la naranja.'],
    ['tacotofu', 'Revuelto de tofu en tortillas', 'desayuno', 12, { tofu: 130, pimiento: 80, cebolla: 40, tortmaiz: 50, aceite: 5 }, 'Saltea la cebolla y el pimiento.|Desmiga el tofu, añade cúrcuma y pimentón y cocina 5 minutos.|Sirve en las tortillas calientes.'],
    ['quinoadulce', 'Quinoa templada con manzana y canela', 'desayuno', 18, { quinoa: 50, cocoleche: 100, manzana: 170, semillas: 15 }, 'Lava la quinoa y cuécela 15 minutos con la leche de coco y un poco de agua.|Añade la manzana en dados, canela y las semillas.'],
    ['boniatodes', 'Boniato asado con frutos rojos y semillas', 'desayuno', 12, { boniato: 220, frutos: 100, semillas: 25 }, 'Pincha el boniato y hazlo en el microondas 7-8 minutos.|Ábrelo y rellénalo con los frutos rojos y las semillas.'],
    // comidas
    ['pollarroz', 'Pollo al limón con arroz y brócoli', 'comida', 25, { pollo: 150, arroz: 65, brocoli: 200, aceite: 10 }, 'Cuece el arroz.|Dora el pollo en tiras con ajo y limón.|Cuece el brócoli al vapor 5 minutos y mezcla.'],
    ['lentejas', 'Lentejas con verduras', 'comida', 25, { lentejas: 280, zanahoria: 80, pimiento: 80, cebolla: 60, patata: 100, aceite: 10 }, 'Sofríe la verdura picada 8 minutos.|Añade la patata en dados, agua y pimentón, y cuece 12 minutos.|Incorpora las lentejas y deja 5 minutos más.'],
    ['garbespin', 'Garbanzos con espinacas', 'comida', 15, { garbanzos: 250, espinacas: 150, tomatefrito: 100, cebolla: 60, aceite: 10 }, 'Pocha la cebolla con ajo y comino.|Añade el tomate y las espinacas.|Agrega los garbanzos y cocina 5 minutos.'],
    ['pastaatun', 'Pasta con atún y calabacín', 'comida', 18, { pasta: 75, atun: 110, calabacin: 200, tomatefrito: 120, aceite: 8 }, 'Cuece la pasta.|Saltea el calabacín y añade el tomate.|Mezcla con la pasta y el atún.'],
    ['bolquinoa', 'Bol de quinoa, alubias y aguacate', 'comida', 20, { quinoa: 60, alubias: 150, aguacate: 60, tomate: 120, pimiento: 80 }, 'Cuece la quinoa 15 minutos y enfríala.|Mezcla con el resto en dados y aliña con lima y comino.'],
    ['terneraboni', 'Ternera salteada con boniato', 'comida', 25, { ternera: 150, boniato: 220, judias: 180, aceite: 10 }, 'Asa el boniato en dados 20 minutos a 200 °C.|Saltea la ternera en tiras a fuego fuerte.|Añade las judías cocidas y mezcla.'],
    ['currytofu', 'Curry de tofu con arroz', 'comida', 25, { tofu: 160, arroz: 60, cocoleche: 120, pimiento: 100, zanahoria: 80, aceite: 5 }, 'Cuece el arroz.|Dora el tofu en dados.|Añade la verdura, el curry y la leche de coco, y cocina 10 minutos.'],
    ['ensagriega', 'Ensalada griega con garbanzos', 'comida', 10, { garbanzos: 180, feta: 50, tomate: 200, pepino: 150, cebolla: 30, aceite: 10 }, 'Corta las verduras en trozos grandes.|Mezcla con los garbanzos y el feta, y aliña con orégano.'],
    ['salmonpat', 'Salmón al horno con patata', 'comida', 30, { salmon: 140, patata: 250, calabacin: 150, aceite: 5 }, 'Asa la patata en rodajas 15 minutos a 200 °C.|Añade el calabacín y el salmón y hornea 12 minutos más.'],
    ['tacospavo', 'Tacos de pavo con ensalada', 'comida', 18, { pavo: 150, tortmaiz: 100, aguacate: 50, tomate: 120, lechuga: 60, cebolla: 30, aceite: 5 }, 'Saltea el pavo en tiras con comino y pimentón.|Calienta las tortillas y rellena con todo.'],
    // cenas
    ['merluzav', 'Merluza con judías y patata', 'cena', 20, { merluza: 200, judias: 200, patata: 180, aceite: 10 }, 'Cuece la patata y las judías 12 minutos.|Haz la merluza a la plancha 3 minutos por lado.|Aliña con ajo y pimentón.'],
    ['tortpat', 'Tortilla de calabacín con ensalada', 'cena', 18, { huevo: 165, calabacin: 200, cebolla: 60, lechuga: 100, panint: 40, aceite: 10 }, 'Pocha el calabacín y la cebolla.|Añade los huevos batidos y cuaja.|Sirve con la ensalada y el pan.'],
    ['cremacal', 'Crema de calabaza con tofu crujiente', 'cena', 25, { calabaza: 350, zanahoria: 80, cebolla: 60, tofu: 140, aceite: 10 }, 'Cuece la calabaza, la zanahoria y la cebolla 15 minutos, y tritura.|Dora el tofu en dados con pimentón.|Sirve el tofu por encima.'],
    ['fajitas', 'Salteado de pollo y pimientos', 'cena', 15, { pollo: 150, pimiento: 180, cebolla: 80, tortmaiz: 75, aceite: 8 }, 'Saltea el pollo en tiras a fuego fuerte.|Añade la verdura y cocina 6 minutos.|Sirve con las tortillas.'],
    ['gambasarroz', 'Gambas salteadas con arroz y verduras', 'cena', 20, { gambas: 180, arroz: 50, brocoli: 150, zanahoria: 60, aceite: 10 }, 'Cuece el arroz.|Saltea la verdura 5 minutos.|Añade las gambas 3 minutos y mezcla.'],
    ['berenjena', 'Berenjena rellena de lentejas', 'cena', 30, { berenjena: 300, lentejas: 180, tomatefrito: 120, cebolla: 50, aceite: 10 }, 'Asa la berenjena abierta 20 minutos a 200 °C.|Saltea la cebolla con las lentejas y el tomate.|Rellena y hornea 5 minutos.'],
    ['ensaalubias', 'Ensalada templada de alubias y champiñones', 'cena', 12, { alubias: 220, champi: 200, espinacas: 80, tomate: 120, aceite: 12 }, 'Dora los champiñones con ajo.|Añade las alubias y las espinacas 2 minutos.|Sirve con el tomate y un poco de vinagre.'],
    ['salmonens', 'Salmón a la plancha con ensalada', 'cena', 12, { salmon: 140, lechuga: 120, tomate: 120, pepino: 100, panint: 40, aceite: 5 }, 'Haz el salmón 3-4 minutos por lado.|Sirve con la ensalada aliñada y el pan.'],
    ['revuelto', 'Revuelto de champiñones con patata', 'cena', 18, { huevo: 110, champi: 200, patata: 200, espinacas: 60, aceite: 10 }, 'Cuece la patata en dados en el microondas 6 minutos.|Saltea los champiñones y las espinacas.|Añade la patata y los huevos y remueve.'],
    ['pavocrema', 'Pavo con crema de calabacín', 'cena', 20, { pavo: 160, calabacin: 300, patata: 100, qfresco: 30, aceite: 8 }, 'Cuece el calabacín y la patata 12 minutos y tritura con el queso.|Haz el pavo a la plancha con hierbas.'],
    // tentempiés
    ['manznuez', 'Manzana con nueces', 'snack', 1, { manzana: 170, nueces: 12 }, 'Corta la manzana y acompáñala con las nueces.'],
    ['batidofr', 'Queso batido con frutos rojos', 'snack', 2, { batido: 200, frutos: 100 }, 'Mezcla y listo.'],
    ['humuszan', 'Palitos de zanahoria con hummus', 'snack', 4, { zanahoria: 120, humus: 45 }, 'Corta la zanahoria en palitos y moja en el hummus.'],
    ['platchoc', 'Plátano con chocolate negro', 'snack', 2, { platano: 110, chocolate: 10 }, 'Trocea el plátano y ralla el chocolate por encima.'],
    ['yogsojafr', 'Yogur de soja con manzana', 'snack', 2, { yogsoja: 150, manzana: 120 }, 'Trocea la manzana, mezcla y añade canela.'],
    ['naransem', 'Naranja con semillas de calabaza', 'snack', 2, { naranja: 180, semillas: 12 }, 'Pela la naranja y acompáñala con las semillas.'],
  ].map(([id, nombre, tipo, min, ing, pasos]) => {
    const r = { id, nombre, tipo, min, ing, pasos: pasos.split('|'), kcal: 0, prot: 0, hid: 0, grasa: 0, origen: new Set(), alerg: new Set() };
    for (const [k, g] of Object.entries(ing)) {
      r.kcal += I[k][1] * g / 100; r.prot += I[k][2] * g / 100; r.grasa += GRASA[k] * g / 100;
      r.hid += Math.max(0, I[k][1] - 4 * I[k][2] - 9 * GRASA[k]) / 4 * g / 100;
      r.origen.add(I[k][4]); I[k][5].forEach((a) => r.alerg.add(a));
    }
    return r;
  });

  const TIPOS = [['desayuno', 'Desayuno', 0.25], ['comida', 'Comida', 0.35], ['cena', 'Cena', 0.3], ['snack', 'Tentempié', 0.1]];
  const ALERGENOS = ['gluten', 'lácteos', 'huevo', 'pescado', 'marisco', 'frutos', 'soja', 'sésamo'];
  const DIETA = { todo: 'capv', pesc: 'apv', vege: 'av', vega: 'v' };

  const aptas = (p, tipo) => R.filter((r) => r.tipo === tipo
    && [...r.origen].every((o) => DIETA[p.dieta || 'todo'].includes(o))
    && !((p.salud || {}).colesterol && ['feta', 'cocoleche', 'chocolate'].some((k) => r.ing[k]))
    && ![...r.alerg].some((a) => (p.alergias || []).includes(a)));

  function semilla(txt) { let h = 2166136261; for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
  function barajar(lista, txt) {
    const a = lista.slice(); let s = semilla(txt);
    for (let i = a.length - 1; i > 0; i--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const j = Math.floor(s / 4294967296 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /** Menú de 7 días ajustado a las calorías. cambios = {'2-cena': idReceta}. */
  function semana(p, kcal, lunes, cambios) {
    const orden = {};
    for (const [t] of TIPOS) orden[t] = barajar(aptas(p, t), lunes + t);
    return Array.from({ length: 7 }, (_, d) => TIPOS.map(([t, nombre, parte]) => {
      const l = orden[t]; if (!l.length) return { tipo: t, nombre, receta: null };
      const r = l.find((x) => x.id === (cambios || {})[`${d}-${t}`]) || l[d % l.length];
      const f = Math.min(1.8, Math.max(0.6, kcal * parte / r.kcal));
      return { tipo: t, nombre, receta: r, factor: f, kcal: r.kcal * f, prot: r.prot * f };
    }));
  }

  function cantidad(k, g) {
    const u = I[k][6];
    if (u) { const n = Math.max(0.5, Math.round(g / u[0] * 2) / 2); return `${String(n).replace('.', ',')} ${u[1]}`; }
    if (k === 'aceite') return `${Math.max(1, Math.round(g / 5))} cdta.`;
    return g >= 1000 ? `${(g / 1000).toFixed(1).replace('.', ',')} kg` : `${Math.max(5, Math.round(g / 5) * 5)} g`;
  }

  /** Lista de la compra: {pasillo: [[clave, nombre, cantidad]]}. */
  function compra(sem, personas) {
    const t = {};
    sem.flat().forEach((c) => { if (c.receta) for (const [k, g] of Object.entries(c.receta.ing)) t[k] = (t[k] || 0) + g * c.factor * personas; });
    const out = {};
    Object.keys(t).sort((a, b) => I[a][0].localeCompare(I[b][0], 'es')).forEach((k) => { (out[I[k][3]] = out[I[k][3]] || []).push([k, I[k][0], cantidad(k, t[k])]); });
    return out;
  }
  root.Comida = { I, GRASA, R, TIPOS, ALERGENOS, aptas, semana, compra, cantidad, barajar };
})(window);
