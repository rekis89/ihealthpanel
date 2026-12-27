/* Diario de comidas: alimentos habituales (tal como se comen, valores orientativos por 100 g o ml) y resúmenes.
 * Apunte: { c: comida, n: nombre, q: cantidad, u: unidad, kb: kcal por unidad | null, pb: proteína por unidad } */
(function (root) {
  'use strict';
  // nombre | kcal | proteína | gramos de la ración | nombre de la ración
  const A = `Café solo|2|0.1|50|taza
Café con leche|32|1.8|200|taza
Café cortado|22|1.2|70|taza
Té o infusión|1|0|200|taza
Cacao con leche|80|3.4|200|vaso
Leche entera|63|3.2|200|vaso
Leche semidesnatada|46|3.3|200|vaso
Leche desnatada|35|3.4|200|vaso
Bebida de avena|45|1|200|vaso
Bebida de soja|38|3.3|200|vaso
Zumo de naranja|45|0.7|200|vaso
Refresco azucarado|42|0|330|lata
Refresco sin azúcar|1|0|330|lata
Cerveza|43|0.4|330|lata
Cerveza sin alcohol|22|0.3|330|lata
Vino|83|0.1|150|copa
Copa con refresco|85|0|250|copa
Pan blanco|265|9|40|rebanada
Pan integral|247|10|40|rebanada
Pan de molde|260|8|28|rebanada
Barrita de pan|270|9|80|barrita
Tostada con tomate y aceite|230|5|90|tostada
Tostada con mantequilla y mermelada|330|6|60|tostada
Cruasán|406|8|60|unidad
Napolitana de chocolate|420|7|90|unidad
Magdalena|400|6|40|unidad
Churros|400|5|100|ración
Galletas maría|440|7|24|cuatro galletas
Galletas de chocolate|490|6|30|dos galletas
Cereales de desayuno|380|7|40|bol
Copos de avena|370|13|40|bol
Granola o muesli|430|10|45|bol
Yogur natural|61|3.8|125|unidad
Yogur griego|115|5.5|125|unidad
Yogur de sabores|90|3.3|125|unidad
Yogur desnatado|42|4.3|125|unidad
Queso fresco batido|46|8|200|bol
Kéfir|60|3.5|200|vaso
Queso curado|400|25|30|loncha gruesa
Queso fresco|175|12|60|porción
Queso en lonchas|300|20|20|loncha
Mozzarella|255|18|60|media bola
Mantequilla|740|0.7|10|nuez
Aceite de oliva|884|0|10|cucharada
Mayonesa|690|1|15|cucharada
Kétchup|105|1.2|15|cucharada
Azúcar|400|0|8|sobre
Miel|310|0.3|15|cucharada
Mermelada|250|0.4|20|cucharada
Crema de cacao|540|6|20|cucharada
Crema de cacahuete|600|25|20|cucharada
Huevo cocido|150|12.6|55|unidad
Huevo frito|200|13|60|unidad
Tortilla francesa|170|12|120|dos huevos
Tortilla de patatas|195|6.5|150|porción
Jamón serrano|240|31|40|ración
Jamón cocido|110|18|40|dos lonchas
Pavo en lonchas|100|18|40|dos lonchas
Chorizo|440|22|30|rodajas
Salchichón|430|25|30|rodajas
Lomo embuchado|230|35|30|rodajas
Pechuga de pollo a la plancha|155|30|130|filete
Muslo de pollo asado|210|25|130|muslo
Pollo empanado|255|20|130|filete
Alitas de pollo|270|24|150|ración
Filete de ternera|190|28|130|filete
Lomo de cerdo a la plancha|190|28|120|dos filetes
Hamburguesa de ternera (solo carne)|245|22|110|unidad
Salchichas|280|12|80|dos salchichas
Albóndigas en salsa|180|12|200|plato
Merluza a la plancha|100|21|150|rodaja
Salmón a la plancha|220|23|130|lomo
Bacalao|105|23|150|lomo
Atún en lata al natural|110|25|56|lata
Atún en lata en aceite, escurrido|195|26|52|lata
Sardinas en lata|210|24|80|lata
Gambas a la plancha|105|22|120|ración
Calamares a la romana|230|12|150|ración
Boquerones en vinagre|150|20|60|ración
Tofu|125|13.5|120|ración
Arroz blanco cocido|130|2.7|180|plato
Arroz integral cocido|125|2.8|180|plato
Arroz a la cubana|170|5|350|plato
Paella|155|8|350|plato
Pasta cocida|155|5.5|200|plato
Pasta boloñesa|150|7.5|350|plato
Pasta carbonara|210|8.5|300|plato
Lasaña|150|8|350|porción
Macarrones con tomate|140|4.5|300|plato
Fideuá|165|8.5|300|plato
Patata cocida|80|2|200|unidad grande
Patatas fritas|310|3.5|120|ración
Patatas bravas|190|2.5|200|ración
Puré de patatas|105|2|200|plato
Boniato asado|90|2|200|unidad
Lentejas estofadas|115|7|350|plato
Garbanzos cocidos|140|8|200|plato
Cocido completo|140|9|450|plato
Fabada|170|9|350|plato
Alubias cocidas|120|8|200|plato
Hummus|240|7.5|40|dos cucharadas
Ensalada verde sin aliñar|18|1.3|150|plato
Ensalada mixta aliñada|75|3|250|plato
Ensaladilla rusa|190|4|200|ración
Gazpacho|45|0.8|250|vaso
Salmorejo|95|2|250|cuenco
Crema de verduras|45|1.2|300|plato
Sopa de fideos|35|1.7|300|plato
Verdura a la plancha|60|1.8|200|plato
Verdura cocida|32|2|200|plato
Pisto|75|1.3|200|plato
Aguacate|160|2|75|medio
Tomate|18|0.9|130|unidad
Zanahoria|41|0.9|80|unidad
Aceitunas|150|1|30|puñado
Plátano|89|1.1|110|unidad
Manzana|52|0.3|170|unidad
Naranja|47|0.9|180|unidad
Mandarina|50|0.8|75|unidad
Pera|57|0.4|160|unidad
Kiwi|61|1.1|75|unidad
Uvas|69|0.7|120|racimo
Melón|34|0.8|200|raja
Sandía|30|0.6|250|raja
Fresas|32|0.7|150|bol
Piña|50|0.5|150|dos rodajas
Melocotón|40|0.9|170|unidad
Frutos rojos|45|1|100|bol
Nueces|654|15|25|puñado
Almendras|590|21|25|puñado
Cacahuetes|590|26|25|puñado
Pipas de girasol|590|21|30|puñado
Dátiles|280|2.5|24|tres
Pizza|265|11|125|porción
Pizza entera|265|11|400|pizza
Hamburguesa con pan|250|13|220|unidad
Bocadillo de jamón y queso|265|14|180|unidad
Bocadillo de tortilla|225|7.5|220|unidad
Bocadillo vegetal con atún|215|10|220|unidad
Sándwich mixto|270|14|130|unidad
Kebab|215|11|350|unidad
Empanada|290|8|130|porción
Croquetas|230|7|120|cuatro
Nuggets de pollo|270|14|110|seis
Sushi|150|6|240|ocho piezas
Taco o burrito|205|9|200|unidad
Arroz tres delicias|170|5|250|plato
Patatas de bolsa|535|6|40|bolsa pequeña
Palomitas|480|9|40|bol
Chocolate negro|580|8|20|dos onzas
Chocolate con leche|540|7.5|20|dos onzas
Helado|205|3.5|100|dos bolas
Flan|145|4.5|110|unidad
Natillas|115|3.5|125|unidad
Arroz con leche|135|3.5|150|unidad
Tarta o bizcocho|370|5|90|porción
Turrón|500|11|30|porción
Polvorón o mantecado|520|7|35|unidad
Barrita de cereales|410|6|25|unidad
Batido de proteínas con agua|40|8|300|vaso`.split('\n').map((l) => { const [n, k, p, g, r] = l.split('|'); return { n, k: +k, p: +p, g: +g, r }; });

  const llano = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const TODO = [...A, ...Comida.R.map((r) => ({ n: r.nombre, receta: r.id, kr: r.kcal, pr: r.prot }))];
  TODO.forEach((x) => { x.b = llano(x.n); });

  /** Alimentos y recetas que contienen todas las palabras; primero los que empiezan así. */
  function buscar(txt, max) {
    const ps = llano(txt).split(/\s+/).filter(Boolean); if (!ps.length) return [];
    return TODO.map((x, i) => ({ x, i, s: x.b.startsWith(ps[0]) ? 0 : x.b.split(/\W+/).some((w) => w.startsWith(ps[0])) ? 1 : 2 }))
      .filter(({ x }) => ps.every((w) => x.b.includes(w))).sort((a, b) => a.s - b.s || (a.x.receta ? 1 : 0) - (b.x.receta ? 1 : 0) || a.x.b.length - b.x.b.length).slice(0, max || 10);
  }
  /** Formas de medir un alimento: [{u, kb, pb, q}] */
  function medidas(x) {
    if (x.receta) return [{ u: 'ración', kb: x.kr, pb: x.pr, q: 1 }];
    return [{ u: x.r, g: x.g, kb: x.k * x.g / 100, pb: x.p * x.g / 100, q: 1 }, { u: 'g', kb: x.k / 100, pb: x.p / 100, q: x.g }];
  }
  const kcal = (e) => (e.kb == null ? 0 : e.kb * e.q);
  function total(es) { return { k: es.reduce((a, e) => a + kcal(e), 0), p: es.reduce((a, e) => a + (e.pb || 0) * e.q, 0), sin: es.filter((e) => e.kb == null).length }; }
  /** Lo que más se repite; primero lo de esa misma comida. */
  function habituales(es, c, max) {
    const m = new Map();
    es.forEach((e, i) => { const k = llano(e.n), v = m.get(k) || { n: 0 }; v.n += e.c === c ? 3 : 1; v.e = e; v.i = i; m.set(k, v); });
    return [...m.values()].sort((a, b) => b.n - a.n || b.i - a.i).slice(0, max || 6).map((v) => v.e);
  }
  /** Media de los días con apuntes de al menos tres comidas distintas (los demás están incompletos). */
  function media(dias) {
    const ok = dias.filter((es) => new Set(es.map((e) => e.c)).size >= 3 && !es.some((e) => e.kb == null));
    return ok.length ? { n: ok.length, k: ok.reduce((a, es) => a + total(es).k, 0) / ok.length } : null;
  }
  root.Diario = { TODO, buscar, medidas, kcal, total, habituales, media, llano };
})(window);
