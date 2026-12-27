/* Diario de comidas: alimentos habituales (tal como se comen, valores orientativos por 100 g o ml) y resúmenes.
 * Apunte: { c: comida, n: nombre, q: cantidad, u: unidad, kb, pb, hb, fb: kcal, proteína, hidratos y grasa por unidad | null }
 * Alimento: por 100 g { n, k, p, h, f, g: gramos de la ración, r: su nombre } o por ración { n, kr, pr, hr, fr }. */
(function (root) {
  'use strict';
  // nombre | kcal | proteína | gramos de la ración | nombre de la ración | grasa | [hidratos, solo si hay alcohol; en el resto salen de las calorías]
  const A = `Café solo|2|0.1|50|taza|0
Café con leche|32|1.8|200|taza|1.5
Café cortado|22|1.2|70|taza|1
Té o infusión|1|0|200|taza|0
Cacao con leche|80|3.4|200|vaso|2
Leche entera|63|3.2|200|vaso|3.6
Leche semidesnatada|46|3.3|200|vaso|1.6
Leche desnatada|35|3.4|200|vaso|0.2
Bebida de avena|45|1|200|vaso|1.3
Bebida de soja|38|3.3|200|vaso|1.8
Proteína en polvo|385|77|30|cacito|6
Bebida de almendra 0 %|16|0.53|150|vaso|1.47
Bebida de soja vainilla 0 %|32|3|100|chorro|1.5
Zumo de naranja|45|0.7|200|vaso|0.1
Refresco azucarado|42|0|330|lata|0
Refresco sin azúcar|1|0|330|lata|0
Cerveza|43|0.4|330|lata|0|3.5
Cerveza sin alcohol|22|0.3|330|lata|0
Vino|83|0.1|150|copa|0|1
Copa con refresco|85|0|250|copa|0|7
Pan blanco|265|9|40|rebanada|2
Pan integral|247|10|40|rebanada|3.3
Pan de molde|260|8|28|rebanada|3.8
Barrita de pan|270|9|80|barrita|1.8
Tostada con tomate y aceite|230|5|90|tostada|9
Tostada con mantequilla y mermelada|330|6|60|tostada|12
Cruasán|406|8|60|unidad|21
Napolitana de chocolate|420|7|90|unidad|22
Magdalena|400|6|40|unidad|20
Churros|400|5|100|ración|21
Galletas maría|440|7|24|cuatro galletas|13
Galletas de chocolate|490|6|30|dos galletas|23
Cereales de desayuno|380|7|40|bol|2.5
Copos de avena|370|13|40|bol|7
Granola o muesli|430|10|45|bol|14
Yogur natural|61|3.8|125|unidad|3.3
Yogur griego|115|5.5|125|unidad|9
Yogur de sabores|90|3.3|125|unidad|2.6
Yogur desnatado|42|4.3|125|unidad|0.2
Queso fresco batido|46|8|200|bol|0.1
Kéfir|60|3.5|200|vaso|3.3
Queso curado|400|25|30|loncha gruesa|33
Queso fresco|175|12|60|porción|13
Queso en lonchas|300|20|20|loncha|24
Mozzarella|255|18|60|media bola|20
Mantequilla|740|0.7|10|nuez|81.5
Aceite de oliva|884|0|10|cucharada|98.2
Mayonesa|690|1|15|cucharada|75
Kétchup|105|1.2|15|cucharada|0.2
Azúcar|400|0|8|sobre|0
Miel|310|0.3|15|cucharada|0
Mermelada|250|0.4|20|cucharada|0
Crema de cacao|540|6|20|cucharada|31
Crema de cacahuete|600|25|20|cucharada|50
Huevo cocido|150|12.6|55|unidad|10.6
Huevo frito|200|13|60|unidad|16
Tortilla francesa|170|12|120|dos huevos|13
Tortilla de patatas|195|6.5|150|porción|13
Jamón serrano|240|31|40|ración|12.5
Jamón cocido|110|18|40|dos lonchas|3.5
Pavo en lonchas|100|18|40|dos lonchas|2
Chorizo|440|22|30|rodajas|38
Salchichón|430|25|30|rodajas|36
Lomo embuchado|230|35|30|rodajas|9.5
Pechuga de pollo a la plancha|155|30|130|filete|3.6
Muslo de pollo asado|210|25|130|muslo|12
Pollo empanado|255|20|130|filete|13
Alitas de pollo|270|24|150|ración|19
Filete de ternera|190|28|130|filete|8.5
Lomo de cerdo a la plancha|190|28|120|dos filetes|8.5
Hamburguesa de ternera (solo carne)|245|22|110|unidad|17
Salchichas|280|12|80|dos salchichas|24
Albóndigas en salsa|180|12|200|plato|11
Merluza a la plancha|100|21|150|rodaja|1.7
Salmón a la plancha|220|23|130|lomo|14
Bacalao|105|23|150|lomo|1.3
Atún en lata al natural|110|25|56|lata|1
Atún en lata en aceite, escurrido|195|26|52|lata|10
Sardinas en lata|210|24|80|lata|12.5
Gambas a la plancha|105|22|120|ración|1.5
Calamares a la romana|230|12|150|ración|13
Boquerones en vinagre|150|20|60|ración|7
Tofu|125|13.5|120|ración|7.5
Arroz blanco cocido|130|2.7|180|plato|0.3
Arroz integral cocido|125|2.8|180|plato|1
Arroz a la cubana|170|5|350|plato|6.5
Paella|155|8|350|plato|5
Pasta cocida|155|5.5|200|plato|0.9
Pasta boloñesa|150|7.5|350|plato|5
Pasta carbonara|210|8.5|300|plato|10
Lasaña|150|8|350|porción|7.5
Macarrones con tomate|140|4.5|300|plato|3.5
Fideuá|165|8.5|300|plato|5.5
Patata cocida|80|2|200|unidad grande|0.1
Patatas fritas|310|3.5|120|ración|15
Patatas bravas|190|2.5|200|ración|11
Puré de patatas|105|2|200|plato|4
Boniato asado|90|2|200|unidad|0.1
Lentejas estofadas|115|7|350|plato|3.5
Garbanzos cocidos|140|8|200|plato|2.6
Cocido completo|140|9|450|plato|6.5
Fabada|170|9|350|plato|9
Alubias cocidas|120|8|200|plato|0.6
Hummus|240|7.5|40|dos cucharadas|17
Ensalada verde sin aliñar|18|1.3|150|plato|0.2
Ensalada mixta aliñada|75|3|250|plato|5.5
Ensaladilla rusa|190|4|200|ración|15
Gazpacho|45|0.8|250|vaso|3
Salmorejo|95|2|250|cuenco|6
Crema de verduras|45|1.2|300|plato|2
Sopa de fideos|35|1.7|300|plato|0.7
Verdura a la plancha|60|1.8|200|plato|3.5
Verdura cocida|32|2|200|plato|0.3
Pisto|75|1.3|200|plato|5
Aguacate|160|2|75|medio|14.7
Tomate|18|0.9|130|unidad|0.2
Zanahoria|41|0.9|80|unidad|0.2
Aceitunas|150|1|30|puñado|15
Plátano|89|1.1|110|unidad|0.3
Manzana|52|0.3|170|unidad|0.2
Naranja|47|0.9|180|unidad|0.1
Mandarina|50|0.8|75|unidad|0.3
Pera|57|0.4|160|unidad|0.1
Kiwi|61|1.1|75|unidad|0.5
Uvas|69|0.7|120|racimo|0.2
Melón|34|0.8|200|raja|0.2
Sandía|30|0.6|250|raja|0.2
Fresas|32|0.7|150|bol|0.3
Piña|50|0.5|150|dos rodajas|0.1
Melocotón|40|0.9|170|unidad|0.3
Frutos rojos|45|1|100|bol|0.3
Nueces|654|15|25|puñado|65
Almendras|590|21|25|puñado|50
Cacahuetes|590|26|25|puñado|49
Pipas de girasol|590|21|30|puñado|51
Dátiles|280|2.5|24|tres|0.2
Pizza|265|11|125|porción|10
Pizza entera|265|11|400|pizza|10
Hamburguesa con pan|250|13|220|unidad|11
Bocadillo de jamón y queso|265|14|180|unidad|9.5
Bocadillo de tortilla|225|7.5|220|unidad|8.5
Bocadillo vegetal con atún|215|10|220|unidad|9
Sándwich mixto|270|14|130|unidad|12
Kebab|215|11|350|unidad|10
Empanada|290|8|130|porción|15
Croquetas|230|7|120|cuatro|13
Nuggets de pollo|270|14|110|seis|16
Sushi|150|6|240|ocho piezas|3
Taco o burrito|205|9|200|unidad|8
Arroz tres delicias|170|5|250|plato|5
Patatas de bolsa|535|6|40|bolsa pequeña|34
Palomitas|480|9|40|bol|25
Chocolate negro|580|8|20|dos onzas|43
Chocolate con leche|540|7.5|20|dos onzas|31
Helado|205|3.5|100|dos bolas|11
Flan|145|4.5|110|unidad|4
Natillas|115|3.5|125|unidad|3
Arroz con leche|135|3.5|150|unidad|3
Tarta o bizcocho|370|5|90|porción|17
Turrón|500|11|30|porción|32
Polvorón o mantecado|520|7|35|unidad|28
Barrita de cereales|410|6|25|unidad|11
Batido de proteínas con agua|40|8|300|vaso|0.3`.split('\n').map((l) => { const [n, k, p, g, r, f, h] = l.split('|'); return { n, k: +k, p: +p, g: +g, r, f: +f, h: h ? +h : Math.max(0, (k - 4 * p - 9 * f) / 4) }; });

  const llano = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const TODO = [...A, ...Comida.R.map((r) => ({ n: r.nombre, receta: r.id, kr: r.kcal, pr: r.prot, hr: r.hid, fr: r.grasa }))];
  TODO.forEach((x) => { x.b = llano(x.n); });

  const POR = new Map(TODO.map((x) => [x.b, x]));
  /** Lo que suele tomarse en cada comida, para quien aún no ha apuntado nada. */
  const IDEAS = {
    alba: ['Café con leche', 'Bebida de almendra 0 %', 'Bebida de soja vainilla 0 %', 'Plátano'],
    media: ['Manzana', 'Plátano', 'Pan integral', 'Pavo en lonchas', 'Atún en lata al natural', 'Café con leche', 'Yogur natural'],
    desayuno: ['Café con leche', 'Tostada con tomate y aceite', 'Yogur natural', 'Copos de avena', 'Huevo cocido', 'Plátano', 'Zumo de naranja'],
    comida: ['Ensalada mixta aliñada', 'Lentejas estofadas', 'Pechuga de pollo a la plancha', 'Pasta cocida', 'Arroz blanco cocido', 'Barrita de pan', 'Manzana'],
    snack: ['Manzana', 'Yogur natural', 'Nueces', 'Café con leche', 'Mandarina', 'Bocadillo de jamón y queso', 'Chocolate negro'],
    cena: ['Tortilla francesa', 'Crema de verduras', 'Merluza a la plancha', 'Ensalada verde sin aliñar', 'Pavo en lonchas', 'Barrita de pan', 'Yogur natural'],
  };
  const ideas = (c) => IDEAS[c].map((n) => POR.get(llano(n)));

  /** Alimentos y recetas que contienen todas las palabras; primero los que empiezan así. mios = alimentos creados por la persona. */
  function buscar(txt, max, mios) {
    const ps = llano(txt).split(/\s+/).filter(Boolean); if (!ps.length) return [];
    return [...(mios || []).map((x) => Object.assign({ b: llano(x.n) }, x)), ...TODO.filter((x) => !(mios || []).some((y) => y.n === x.n))].map((x) => ({ x, s: x.b.startsWith(ps[0]) ? 0 : x.b.split(/\W+/).some((w) => w.startsWith(ps[0])) ? 1 : 2 }))
      .filter(({ x }) => ps.every((w) => x.b.includes(w))).sort((a, b) => a.s - b.s || (b.x.propio || b.x.casa ? 1 : 0) - (a.x.propio || a.x.casa ? 1 : 0) || (a.x.receta ? 1 : 0) - (b.x.receta ? 1 : 0) || a.x.b.length - b.x.b.length).slice(0, max || 10).map(({ x }) => x);
  }
  /** Formas de medir un alimento: [{u, g, kb, pb, hb, fb, q}] */
  function medidas(x) {
    if (x.ms) return x.ms.map((m) => Object.assign({}, m));
    if (!x.g) return [{ u: 'ración', kb: x.kr, pb: x.pr, hb: x.hr, fb: x.fr, q: 1 }];
    const por = (u, g, q) => { const z = (v) => (v == null ? null : v * g / 100); return { u, g, kb: z(x.k), pb: z(x.p), hb: z(x.h), fb: z(x.f), q }; };
    return [por(x.r, x.g, 1), por('g', 1, x.g)];
  }
  /** Los apuntes antiguos no llevaban hidratos ni grasa: se deducen del alimento del mismo nombre. */
  function completar(e) {
    if (e.hb != null || e.kb == null || !e.pb) return e;
    const x = POR.get(llano(e.n)), k = x && (x.g ? x.k : x.kr); if (!k) return e;
    return Object.assign({}, e, { hb: e.kb / k * (x.g ? x.h : x.hr), fb: e.kb / k * (x.g ? x.f : x.fr) });
  }
  const kcal = (e) => (e.kb == null ? 0 : e.kb * e.q);
  /** Suma. sin = apuntes sin calorías; parcial = apuntes con calorías pero sin reparto. */
  function total(es) {
    const s = (k) => es.reduce((a, e) => a + (e[k] || 0) * e.q, 0);
    return { k: s('kb'), p: s('pb'), h: s('hb'), f: s('fb'), sin: es.filter((e) => e.kb == null).length, parcial: es.filter((e) => e.kb > 5 && e.hb == null).length };
  }
  /** Lo que más se repite; primero lo de esa misma comida. */
  function habituales(es, c, max) {
    const m = new Map();
    es.forEach((e, i) => { const k = llano(e.n), v = m.get(k) || { n: 0 }; v.n += e.c === c ? 3 : 1; v.e = e; v.i = i; m.set(k, v); });
    return [...m.values()].sort((a, b) => b.n - a.n || b.i - a.i).slice(0, max || 6).map((v) => v.e);
  }
  /** Media de los días con apuntes de al menos tres comidas distintas, sin contar los cafés (los demás están incompletos). */
  function media(dias) {
    const ok = dias.filter((es) => new Set(es.map((e) => e.c).filter((c) => c !== 'alba' && c !== 'media')).size >= 3 && !es.some((e) => e.kb == null));
    return ok.length ? { n: ok.length, k: ok.reduce((a, es) => a + total(es).k, 0) / ok.length } : null;
  }
  /** Dibujo de un alimento por las palabras de su nombre; gana la primera regla que encaje. */
  const EMO = [['pulpo', '🐙'], ['costillas|conejo', '🍖'], ['muslitos|contramuslos?', '🍗'], ['estofado', '🍲'], ['bocata', '🥪'], ['paninis?', '🍕'], ['pimientos rellenos', '🫑'], ['ensalada|lechuga|bol de quinoa', '🥗'], ['curry', '🍛'], ['taco|fajita|burrito|tortillas', '🌮'], ['kebab', '🥙'], ['pizza', '🍕'], ['hamburguesa', '🍔'], ['sushi', '🍣'], ['bocadillo|sandwich', '🥪'], ['tostada|pan|barrita de pan', '🍞'], ['salchichas?', '🌭'],
    ['tortilla|huevos?|revuelto', '🍳'], ['arroz con leche|flan|natillas', '🍮'], ['paella|fideua', '🥘'], ['arroz', '🍚'], ['pasta|macarrones|lasana|carbonara', '🍝'], ['lentejas|garbanzos|alubias|cocido|fabada|albondigas|guiso', '🍲'], ['crema de cacao|chocolate con leche|chocolate negro', '🍫'], ['gachas|avena|cereales|granola|muesli|quinoa', '🥣'], ['crema|sopa|salmorejo|gazpacho|pure', '🥣'],
    ['cafe', '☕'], ['te|infusion', '🍵'], ['cerveza', '🍺'], ['vino', '🍷'], ['copa', '🍹'], ['refresco|batido de proteinas|proteina en polvo', '🥤'], ['zumo', '🧃'], ['leche|bebida|cacao|kefir', '🥛'], ['yogur|queso batido|batido', '🥛'], ['queso|mozzarella|feta', '🧀'], ['mantequilla', '🧈'], ['miel', '🍯'], ['aceitunas|aceite', '🫒'], ['cacahuete|cacahuetes|nueces|almendras|pipas', '🥜'],
    ['cruasan|napolitana', '🥐'], ['magdalena', '🧁'], ['galletas|polvoron', '🍪'], ['churros', '🥨'], ['tarta|turron', '🍰'], ['helado', '🍨'], ['palomitas', '🍿'], ['patatas de bolsa|patatas fritas|bravas', '🍟'], ['salmon|merluza|bacalao|atun|sardinas|boquerones|pescado', '🐟'], ['gambas', '🍤'], ['calamares', '🦑'],
    ['pollo|alitas|nuggets|pavo|muslo', '🍗'], ['jamon|chorizo|salchichon|lomo|bacon', '🥓'], ['ternera|filete|carne', '🥩'], ['tofu', '🍢'], ['empanada|croquetas', '🥟'], ['boniato', '🍠'], ['patata|patatas|ensaladilla', '🥔'], ['aguacate', '🥑'], ['berenjenas?|pisto', '🍆'], ['zanahoria|hummus', '🥕'], ['verdura|brocoli|judias', '🥦'], ['tomate|ketchup', '🍅'],
    ['platano', '🍌'], ['manzana', '🍎'], ['naranja|mandarina', '🍊'], ['pera', '🍐'], ['kiwi', '🥝'], ['uvas', '🍇'], ['melon', '🍈'], ['sandia', '🍉'], ['fresas', '🍓'], ['frutos rojos', '🫐'], ['pina', '🍍'], ['melocoton', '🍑'], ['datiles', '🌴'], ['mermelada', '🍓'], ['azucar', '🧂'], ['mayonesa', '🥚'], ['barrita', '🍫'], ['dorada|lubina|gallos?|bonito', '🐟'], ['mejillones', '🦪'], ['mango', '🥭'], ['arandanos', '🫐'], ['setas|champinones', '🍄'], ['ajo', '🧄'], ['cebolla|puerro', '🧅'], ['pimientos?', '🫑'], ['maiz', '🌽'], ['guisantes', '🫛'], ['pepino|calabacin', '🥒'], ['calabaza', '🎃'], ['espinacas|rucula|coliflor', '🥬'], ['biscotes|harina', '🍞'], ['fideos', '🍜'], ['masa', '🫓'], ['cerdo|morcilla|chistorra', '🥓'], ['semillas', '🥜'], ['soja|barbacoa', '🥫'], ['nata', '🥛']].map(([r, e]) => [new RegExp(`\\b(${r})\\b`), e]);
  const emoji = (n) => { const x = llano(n), m = EMO.find(([r]) => r.test(x)); return m ? m[1] : '🍽️'; };
  root.Diario = { emoji, TODO, ideas, buscar, medidas, completar, kcal, total, habituales, media, llano };
})(window);
