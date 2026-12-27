/* Platos de casa y dieta por raciones.
 * Grupos: H hidratos, P proteína, G grasa, L lácteo, F fruta, V verdura (libre).
 * Los ingredientes de cada plato son una propuesta por persona hasta que alguien los confirma (dato `casa/ID`). */
(function (root) {
  'use strict';
  const { I, GRASA } = Comida;
  // clave | nombre | kcal | proteína | grasa | pasillo | origen | alérgenos (por 100 g en crudo; legumbre cocida)
  const MAS = `pan|Pan|265|9|2|Panadería|v|gluten
biscotes|Biscotes|390|11|5|Panadería|v|gluten
cereales|Cereales|375|8|2.5|Despensa|v|gluten
panmolde|Pan de molde|260|8|3.8|Panadería|v|gluten
panrall|Pan rallado|350|11|4|Despensa|v|gluten
harina|Harina|350|10|1.2|Despensa|v|gluten
arrozb|Arroz|350|7|0.7|Despensa|v|
pastab|Pasta|355|12|1.5|Despensa|v|gluten
fideos|Fideos|355|12|1.5|Despensa|v|gluten
tortrigo|Tortillas de trigo|310|8|7|Panadería|v|gluten
masapizza|Masa de pizza|270|8|4|Refrigerados|v|gluten
masaemp|Masa de empanada|390|7|20|Refrigerados|v|gluten
guisantes|Guisantes|80|5.5|0.5|Congelados|v|
maiz|Maíz dulce|95|3|1.3|Despensa|v|
shiitake|Setas shiitake|35|2.3|0.4|Fruta y verdura|v|
puerro|Puerro|45|1.5|0.3|Fruta y verdura|v|
coliflor|Coliflor|25|1.9|0.3|Fruta y verdura|v|
rucula|Rúcula|25|2.6|0.6|Fruta y verdura|v|
ajo|Ajo|130|6|0.5|Fruta y verdura|v|
piquillo|Pimientos del piquillo|30|1|0.3|Despensa|v|
aceitunas|Aceitunas|150|1|15|Despensa|v|
almendras|Almendras|590|21|50|Despensa|v|frutos
mango|Mango|65|0.6|0.4|Fruta y verdura|v|
melon|Melón|34|0.8|0.2|Fruta y verdura|v|
fresas|Fresas|32|0.7|0.3|Fruta y verdura|v|
arandanos|Arándanos|55|0.7|0.3|Fruta y verdura|v|
contramuslo|Contramuslo o muslo de pollo|155|19|9|Carnicería|c|
alitas|Alitas de pollo|200|18|14|Carnicería|c|
polloent|Pollo entero|165|19|10|Carnicería|c|
conejo|Conejo|135|21|5.5|Carnicería|c|
picada|Carne picada|200|19|14|Carnicería|c|
cerdo|Lomo de cerdo|140|21|6|Carnicería|c|
costillas|Costillas de cerdo|270|17|22|Carnicería|c|
kebab|Carne de kebab|200|19|12|Refrigerados|c|
pavofi|Pavo en lonchas|100|18|2|Refrigerados|c|
jamon|Jamón serrano|240|31|12.5|Refrigerados|c|
jamonco|Jamón cocido|110|18|3.5|Refrigerados|c|
chistorra|Chistorra|480|17|45|Refrigerados|c|
chorizo|Chorizo|440|22|38|Refrigerados|c|
bacon|Bacon|300|15|27|Refrigerados|c|
morcilla|Morcilla|330|14|28|Refrigerados|c|
bacalao|Bacalao|80|18|0.7|Pescadería|p|pescado
bonito|Bonito|140|22|6|Pescadería|p|pescado
dorada|Dorada|110|19|4|Pescadería|p|pescado
lubina|Lubina|100|18|3|Pescadería|p|pescado
gallo|Gallo|80|17|1.3|Pescadería|p|pescado
calamar|Calamares|85|16|1.4|Pescadería|p|marisco
pulpo|Pulpo cocido|100|20|1.3|Pescadería|p|marisco
mejillones|Mejillones|85|12|2.2|Pescadería|p|marisco
salmonah|Salmón ahumado|180|22|10|Refrigerados|p|pescado
leche|Leche|46|3.3|1.6|Refrigerados|a|lácteos
yogurn|Yogur natural|61|3.8|3.3|Refrigerados|a|lácteos
kefir|Kéfir|60|3.5|3.3|Refrigerados|a|lácteos
mozzarella|Mozzarella|255|18|20|Refrigerados|a|lácteos
queso|Queso rallado o en lonchas|350|24|28|Refrigerados|a|lácteos
nata|Nata para cocinar|185|3|18|Refrigerados|a|lácteos
mantequilla|Mantequilla|740|0.7|81.5|Refrigerados|a|lácteos
mayonesa|Mayonesa|690|1|75|Despensa|a|huevo
barbacoa|Salsa barbacoa|150|1|0.5|Despensa|v|
soja|Salsa de soja|60|8|0.1|Despensa|v|soja,gluten
vino|Vino para guisar|80|0.1|0|Despensa|v|
nuggets|Nuggets|220|14|12|Congelados|c|gluten
croquetas|Croquetas|180|6|8|Congelados|a|gluten,lácteos
bebalm|Bebida de almendra 0 %|16|0.53|1.47|Refrigerados|v|frutos
bebvain|Bebida de soja vainilla 0 %|32|3|1.5|Refrigerados|v|soja
whey|Proteína en polvo|385|77|6|Despensa|a|lácteos
lechedes|Leche desnatada|34|3.4|0.1|Refrigerados|a|lácteos
yogdes|Yogur natural desnatado|42|4.5|0.1|Refrigerados|a|lácteos
kefdes|Kéfir desnatado|38|3.8|0.2|Refrigerados|a|lácteos
qfres0|Queso fresco 0 %|65|11|0.3|Refrigerados|a|lácteos`;
  MAS.split('\n').forEach((l) => {
    const [k, n, kc, p, g, pas, o, al] = l.split('|'); I[k] = [n, +kc, +p, pas, o, al ? al.split(',') : []]; GRASA[k] = +g;
  });

  /** Gramos de una ración de cada ingrediente en su grupo. Lo que no aparece es verdura libre o condimento. */
  const RAC = {};
  // La legumbre se guarda cocida: un plato de 70 g en crudo son unos 175 g cocida y cuenta como dos raciones
  const LEGUMBRE = 2.5;
  const TABLA = {
    H: 'avena 20 panint 30 pan 30 panmolde 30 biscotes 20 cereales 20 panrall 20 harina 20 tortmaiz 35 tortrigo 25 arroz 20 arrozb 20 quinoa 20 pasta 20 pastab 20 fideos 20 masapizza 30 masaemp 30 lentejas 87.5 garbanzos 87.5 alubias 87.5 guisantes 100 patata 100 boniato 90 barbacoa 45 nuggets 100 croquetas 75',
    P: 'pollo 150 pavo 150 ternera 150 conejo 150 contramuslo 150 alitas 150 polloent 150 picada 150 cerdo 150 costillas 150 kebab 150 pavofi 150 jamon 110 jamonco 150 merluza 200 bacalao 200 gallo 200 dorada 200 lubina 200 salmon 150 salmonah 150 atun 150 bonito 150 gambas 150 calamar 200 pulpo 150 mejillones 200 huevo 110 tofu 150',
    G: 'aceite 10 aguacate 60 nueces 10 almendras 7 semillas 15 aceitunas 60 mantequilla 12 mayonesa 12 chistorra 22 chorizo 25 bacon 35 morcilla 33 nata 50 humus 55 cocoleche 130',
    L: 'lechedes 200 yogdes 250 kefdes 200 qfres0 125 leche 200 yogurn 250 yogur 200 kefir 200 batido 250 qfresco 125 mozzarella 60 queso 35 feta 50 bebsoja 200 yogsoja 250',
    F: 'arandanos 150 fresas 200 frutos 150 mango 150 manzana 170 melon 200 naranja 180 platano 110',
  };
  for (const [g, t] of Object.entries(TABLA)) { const a = t.split(' '); for (let i = 0; i < a.length; i += 2) RAC[a[i]] = [g, +a[i + 1]]; }
  /** Grasa que aportan, además de su grupo, los alimentos que no están en la lista de la dieta: gramos por ración de grasa. */
  const EXTRA = { alitas: 90, costillas: 55, picada: 100, kebab: 120, masaemp: 50, nuggets: 80, croquetas: 120 };

  // id | nombre | cuándo (a al levantarse, d desayuno, m media mañana, c comida, s merienda, n cena) | tipo | ingredientes por persona.
  // Tipo x = de fin de semana; tipo . = sale de la tabla de la dieta y no hace falta preguntar
  const BASE = `albondigas|Albóndigas|cn|carne|picada 130 huevo 14 panrall 8 cebolla 40 zanahoria 30 tomatefrito 80 aceite 10
alitas|Alitas|n|pollo|alitas 220 aceite 5 ajo 3
alubias|Alubias|c|legumbre|alubias 200 pavo 50 chistorra 20 cebolla 30 zanahoria 40 pimiento 30 aceite 8
arrozshiitake|Arroz con shiitake|cn|arroz|arrozb 70 shiitake 100 cebolla 40 aceite 10
bacalaotomate|Bacalao con tomate|cn|pescado|bacalao 200 tomatefrito 150 cebolla 50 pimiento 40 aceite 10
berenjenas|Berenjenas rellenas|n|carne|berenjena 250 picada 100 tomatefrito 60 cebolla 40 queso 20 aceite 8
bocatapollo|Bocata de pollo con pimientos y jamón|n|pollo|pan 100 pollo 100 pimiento 60 jamon 20 aceite 8
calamarestinta|Calamares en su tinta|cn|pescado|calamar 220 cebolla 80 tomatefrito 40 arrozb 40 aceite 10
conejo|Conejo guisado|cn|carne|conejo 200 cebolla 50 zanahoria 50 vino 30 patata 100 aceite 10
contramuslos|Contramuslos|cn|pollo|contramuslo 200 patata 150 cebolla 40 aceite 8
costillas|Costillas barbacoa|n|x|costillas 250 barbacoa 40 patata 150
croquetas|Croquetas|n|x|croquetas 160 aceite 12 lechuga 80
dorada|Dorada|cn|pescado|dorada 200 patata 150 cebolla 40 aceite 8
ensalada|Ensalada|n|verdura|lechuga 100 tomate 120 cebolla 20 maiz 30 atun 56 huevo 55 aceite 10
ensaladapasta|Ensalada de pasta|cn|pasta|pastab 70 tomate 80 maiz 30 atun 56 huevo 55 aceite 10
ensaladilla|Ensaladilla|n|verdura|patata 200 zanahoria 40 guisantes 30 atun 56 huevo 55 mayonesa 25
estofadopavo|Estofado de pavo|cn|pollo|pavo 150 patata 150 zanahoria 60 cebolla 40 guisantes 30 aceite 10
fajitas|Fajitas de pollo|n|pollo|tortrigo 80 pollo 130 pimiento 100 cebolla 60 aceite 8
gallos|Gallos|n|pescado|gallo 220 harina 10 aceite 10 lechuga 80
garbanzos|Garbanzos|c|legumbre|garbanzos 200 pavo 40 chorizo 15 zanahoria 40 puerro 30 aceite 8
hamburguesa|Hamburguesa|n|x|picada 130 pan 70 lechuga 30 tomate 40 queso 20 aceite 3
huevosrevueltos|Huevos revueltos|n|huevo|huevo 110 jamonco 30 pan 40 aceite 6
lentejas|Lentejas|c|legumbre|lentejas 200 zanahoria 40 patata 50 cebolla 30 chorizo 15 aceite 8
lubina|Lubina|cn|pescado|lubina 200 patata 150 cebolla 40 aceite 8
merluzaguisantes|Merluza con guisantes|cn|pescado|merluza 200 guisantes 80 cebolla 40 harina 5 aceite 10
muslitos|Muslitos|n|pollo|contramuslo 180 patata 150 aceite 6
nuggets|Nuggets|n|x|nuggets 140 lechuga 80 aceite 8
paellacarne|Paella de carne|c|arroz|arrozb 80 pollo 80 conejo 60 judias 40 pimiento 30 tomatefrito 30 aceite 12
paellamarisco|Paella de marisco|c|arroz|arrozb 80 calamar 60 gambas 60 mejillones 50 pimiento 30 tomatefrito 30 aceite 12
paninis|Paninis|n|x|pan 110 tomatefrito 40 mozzarella 50 jamonco 40
pastaatun|Pasta con atún|cn|pasta|pastab 80 atun 80 tomatefrito 100 cebolla 30 aceite 8
pastachorizo|Pasta con chorizo|c|pasta|pastab 80 chorizo 35 tomatefrito 100 cebolla 30 aceite 5
pastacarne|Pasta con carne|c|pasta|pastab 80 picada 90 tomatefrito 100 cebolla 30 aceite 6
pastaverduras|Pasta con verduras|cn|pasta|pastab 80 calabacin 80 pimiento 50 champi 50 cebolla 30 aceite 10
pechugas|Pechugas de pollo|cn|pollo|pollo 160 lechuga 80 tomate 60 aceite 10
pimientosrellenos|Pimientos rellenos|cn|carne|piquillo 120 picada 80 leche 60 harina 8 cebolla 30 tomatefrito 40 aceite 8
pizza|Pizza|n|x|masapizza 160 tomatefrito 50 mozzarella 70 jamonco 40
polloentero|Pollo entero con verduras y patatas|c|pollo|polloent 180 patata 180 cebolla 50 zanahoria 40 pimiento 40 aceite 8
pulpo|Pulpo|cn|pescado|pulpo 150 patata 150 aceite 10
pure|Puré|n|verdura|calabacin 150 puerro 60 patata 80 zanahoria 50 aceite 8
revueltogambas|Revuelto de gambas|n|huevo|huevo 110 gambas 80 champi 50 ajo 3 aceite 8
salmonarroz|Salmón con aguacate y arroz|cn|pescado|salmon 130 aguacate 50 arrozb 50 soja 10
salmonrucula|Salmón con aguacate y rúcula|n|pescado|salmon 140 aguacate 60 rucula 50 tomate 60 aceite 5
salmonquinoa|Salmón con quinoa|cn|pescado|salmon 140 quinoa 50 calabacin 80 aceite 5
sandwich|Sándwich|n|bocado|panmolde 60 jamonco 40 queso 20 tomate 30
sopa|Sopa|n|verdura|fideos 30 pollo 50 zanahoria 40 puerro 30 aceite 3
ternera|Ternera|cn|carne|ternera 160 lechuga 80 aceite 8
ternerapimientos|Ternera con pimientos|cn|carne|ternera 150 pimiento 120 cebolla 40 aceite 10
tortillapatata|Tortilla de patata|n|huevo|huevo 110 patata 200 cebolla 40 aceite 15
tostadasalmon|Tostada con salmón y aguacate|dn|bocado|pan 70 salmonah 60 aguacate 60
verdurakebab|Verdura con kebab|n|carne|calabacin 100 pimiento 80 cebolla 50 zanahoria 40 kebab 120 aceite 8
empanada|Empanada|n|x|masaemp 100 atun 60 tomatefrito 40 cebolla 40 pimiento 30 huevo 15
dtomate|Tostadas con tomate|d|.|pan 75 tomate 60
davena|Avena con leche|d|.|avena 50 leche 200
dcereales|Yogures con cereales|d|.|yogurn 250 cereales 50
dbiscotes|Biscotes con tomate|d|.|biscotes 50 tomate 60
dkefir|Kéfir con avena|d|.|kefir 200 avena 50
dqueso|Tostadas con queso fresco|d|.|pan 75 qfresco 125
cafe|Café con bebida de almendra y soja|am|.|bebalm 150 bebvain 100
batidop|Batido de proteínas con almendra y soja|s|.|whey 30 bebalm 150 bebvain 100
mpavo|Bocadillo de pavo|m|.|pan 60 pavofi 50
matun|Bocadillo de atún|m|.|pan 60 atun 56
mbpavo|Biscotes con pavo|m|.|biscotes 40 pavofi 50
mbatun|Biscotes con atún|m|.|biscotes 40 atun 56`.split('\n').map((l) => { const [id, n, t, b, i] = l.split('|'); return { id, n, t, b, ing: leer(i) }; });
  function leer(t) { const a = t.split(' '), o = {}; for (let i = 0; i < a.length; i += 2) o[a[i]] = +a[i + 1]; return o; }

  const LETRA = { alba: 'a', desayuno: 'd', media: 'm', comida: 'c', snack: 's', cena: 'n' };
  /** Raciones de cada comida. Las rellena fijar() según las calorías y la proteína de cada persona. */
  const DIETA = { alba: {}, desayuno: {}, media: {}, comida: {}, snack: {}, cena: {} };
  const TOMAS = [['alba', 'Al levantarte'], ['desayuno', 'Desayuno'], ['media', 'Media mañana'], ['comida', 'Comida'], ['snack', 'Merienda'], ['cena', 'Cena']];
  const GRUPOS = { H: ['hidratos', 'Hidratos'], P: ['proteína', 'Proteína'], G: ['grasa', 'Grasas'], L: ['lácteo', 'Lácteos'], F: ['fruta', 'Fruta'], V: ['verdura', 'Verdura'] };
  const FRUTAS = ['manzana', 'naranja', 'platano', 'fresas', 'arandanos', 'mango', 'melon'];

  for (const k of FRUTAS) BASE.push({ id: 'f' + k, n: I[k][0], t: 's', b: '.', ing: { [k]: RAC[k][1] } });

  // La legumbre también cuenta en parte como proteína
  const esLegumbre = (k) => /^(lentejas|garbanzos|alubias)$/.test(k);
  const suma = (a, k, v) => { a[k] = (a[k] || 0) + v; };
  /** Calorías, proteína, hidratos y grasa de unos ingredientes en gramos. */
  function nutri(ing) {
    const t = { k: 0, p: 0, h: 0, f: 0 };
    for (const [k, g] of Object.entries(ing)) { const [, kc, p] = I[k], f = GRASA[k]; t.k += kc * g / 100; t.p += p * g / 100; t.f += f * g / 100; t.h += Math.max(0, kc - 4 * p - 9 * f) / 4 * g / 100; }
    return t;
  }
  /** Raciones de cada grupo. La verdura cuenta una ración por cada 150 g. */
  function raciones(ing) {
    const t = { H: 0, P: 0, G: 0, L: 0, F: 0, V: 0 };
    for (const [k, g] of Object.entries(ing)) { const r = RAC[k]; if (r) t[r[0]] += g / r[1]; else if (I[k][3] === 'Fruta y verdura' || k === 'tomatefrito' || k === 'piquillo' || k === 'maiz') t.V += g / 150; if (EXTRA[k]) t.G += g / EXTRA[k]; if (esLegumbre(k)) t.P += g / 390; }
    return t;
  }
  const lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const redondea = (k, g) => { const u = I[k][6]; return u ? Math.max(0.5, Math.round(g / u[0] * 2) / 2) * u[0] : g < 15 ? Math.max(1, Math.round(g)) : Math.round(g / 5) * 5; };
  /* ---------- colesterol: menos grasa saturada, más legumbre, avena y pescado azul ---------- */
  const conCol = (p) => !!(p && p.salud && p.salud.colesterol);
  // Gramos de grasa saturada por 100 g. Lo que no está se estima en un 20 % de su grasa
  const SAT = {}; 'aceite 14 aguacate 2.1 nueces 6 almendras 4 semillas 8.5 huevo 3.1 leche 1 yogurn 2.1 yogur 1.3 kefir 2.1 qfresco 8 mozzarella 13 queso 18 feta 14 nata 11.5 mantequilla 51 mayonesa 9 ternera 1.6 conejo 2 contramuslo 2.5 alitas 4 polloent 2.8 picada 6 cerdo 2.1 costillas 8 kebab 5 jamon 4.5 jamonco 1.2 chistorra 17 chorizo 14 bacon 10 morcilla 11 masaemp 9 chocolate 28 cocoleche 6 tortrigo 2.5 whey 3'.split(' ').forEach((x, i, a) => { if (i % 2) SAT[a[i - 1]] = +x; });
  const saturada = (ing) => Object.entries(ing).reduce((a, [k, g]) => a + (SAT[k] === undefined ? GRASA[k] * 0.2 : SAT[k]) * g / 100, 0);
  const CAMBIO = { leche: 'lechedes', yogurn: 'yogdes', kefir: 'kefdes', qfresco: 'qfres0', nata: 'lechedes', mantequilla: 'aceite' }, EMBUTIDO = ['chorizo', 'chistorra', 'bacon', 'morcilla'];
  /** Cambia los lácteos por desnatados y quita el embutido que va de acompañamiento. notas = qué ha cambiado. */
  function adaptar(ing, p) {
    if (!conCol(p)) return { ing, notas: [] };
    const o = {}, notas = [];
    for (const [k, g] of Object.entries(ing)) {
      if (EMBUTIDO.includes(k) && g <= 25 && Object.keys(ing).length > 1) { notas.push('sin ' + I[k][0].toLowerCase()); continue; }
      const c = CAMBIO[k]; if (c) notas.push(I[c][0].toLowerCase() + ' en vez de ' + I[k][0].toLowerCase()); o[c || k] = (o[c || k] || 0) + g;
    }
    return { ing: o, notas };
  }
  /** Platos que pueden salir solos en el menú de alguien con colesterol. Los demás se pueden elegir a mano. */
  const bueno = (x, p) => x.b !== 'x' && saturada(adaptar(x.ing, p).ing) <= 5.6;
  const azul = (x) => ['salmon', 'salmonah', 'bonito'].some((k) => x.ing[k] >= 50);

  /** Tu plato: las cantidades de la receta llevadas a las raciones de la comida, y lo que hay que añadir para completarla. */
  function ajustar(ing, tipo, capricho, fruta, p) {
    // Primer complemento que la persona pueda comer; si no hay ninguno, no se añade nada
    const pon = (ops, n) => { if (conCol(p)) ops = [...ops.filter(([k]) => k !== 'huevo'), ...ops.filter(([k]) => k === 'huevo')]; const x = ops.find(([k]) => !p || apto(p, { [k]: 1 })); if (x) suma(con, x[0], x[1] * (n || 1)); };
    const meta = Object.assign({ H: 0, P: 0, G: 0, L: 0, F: 0, V: 0 }, DIETA[tipo]), o = Object.assign({}, ing), escala = (g, f) => { for (const k in o) if (RAC[k] && RAC[k][0] === g) o[k] *= f; };
    for (const g of ['H', 'P', 'L', 'F']) { const r = raciones(o)[g]; if (meta[g] && (g === 'P' || g === 'H' ? r > 0.45 && (g === 'P' || r >= 0.6 * meta.H) : r > meta[g])) escala(g, lim(meta[g] / r, 0.4, 2.5)); }
    const total = raciones(o).G; let pura = 0; for (const k in o) if (RAC[k] && RAC[k][0] === 'G') pura += o[k] / RAC[k][1];
    if (pura && meta.G) escala('G', lim((meta.G - (total - pura)) / pura, 0.4, 2));
    for (const k in o) o[k] = redondea(k, o[k]);
    const r = raciones(o), con = {}, cafe = { bebalm: 150, bebvain: 100 }; if (tipo === 'desayuno') { r.P += r.L / 3; if (!o.bebalm && !o.bebvain && (!p || apto(p, cafe))) Object.assign(con, cafe); }
    const dulce = o.avena || o.cereales, falta = (g) => meta[g] - r[g];
    if (falta('H') >= 0.5) pon([['pan', 15], ['patata', 50]], Math.round(falta('H') * 2));
    if (falta('P') >= 0.3 && !capricho && !dulce) { const poca = [['atun', 56], ['pavofi', 50], ['huevo', 55], ['tofu', 60]]; pon(tipo === 'desayuno' ? [poca[1], poca[0], poca[2], poca[3]] : falta('P') > 0.8 ? [['huevo', 110], ['pollo', 150], ['atun', 112], ['tofu', 150]] : poca); }
    if (falta('G') >= 0.4 && !capricho && dulce) pon([['nueces', 5], ['almendras', 4], ['semillas', 8]], Math.round(falta('G') * 2)); else if (falta('G') >= 0.4 && !capricho) suma(con, 'aceite', Math.round(falta('G') * 2) * 5);
    if (falta('L') >= 0.25) pon(falta('L') > 0.7 ? [['leche', 200], ['bebsoja', 200]] : [['yogurn', 125], ['yogsoja', 125]]);
    // Una merienda sin batido lleva yogur y frutos secos en su lugar
    if (tipo === 'snack' && !o.whey) { pon([['yogurn', 125], ['yogsoja', 125]]); pon([['nueces', 10], ['almendras', 8], ['semillas', 10]]); }
    if (falta('F') >= 0.5) suma(con, fruta || 'manzana', RAC[fruta || 'manzana'][1]);
    if (meta.V && r.V < 0.5) suma(con, 'lechuga', 100);
    const rt = Object.assign({}, r); for (const [g, v] of Object.entries(raciones(con))) rt[g] += v;
    const sobra = {}; for (const g of ['H', 'P', 'G', 'L', 'F']) if (rt[g] - meta[g] - ((g === 'L' && tipo === 'desayuno') || (/[GL]/.test(g) && tipo === 'snack' && !o.whey) ? 1 : 0) >= 0.5) sobra[g] = rt[g] - meta[g];
    return { ing: o, con, rac: rt, sobra };
  }

  /** Tipo de un plato nuevo según lo que más pesa en él. */
  function clase(ing) {
    const de = (l) => l.split(' ').some((k) => ing[k] >= 40);
    return de('lentejas garbanzos alubias') ? 'legumbre' : Object.keys(ing).some((k) => I[k][4] === 'p' && ing[k] >= 80) ? 'pescado' : de('pasta pastab') ? 'pasta' : de('arroz arrozb') ? 'arroz' : de('pollo pavo contramuslo polloent alitas') ? 'pollo' : de('ternera picada cerdo conejo costillas') ? 'carne' : de('huevo') ? 'huevo' : 'verdura';
  }
  /** Los platos con los cambios guardados. guardados = [[id, {n, ing, t, ok, no}]] */
  function platos(guardados) {
    const m = new Map(BASE.map((x) => [x.id, x]));
    for (const [id, v] of guardados || []) { const b = m.get(id) || { id, t: 'cn', mio: true }; m.set(id, Object.assign({}, b, v, { ing: Object.fromEntries(Object.entries(v.ing || b.ing || {}).filter(([k]) => I[k])) })); if (!b.b) m.get(id).b = clase(m.get(id).ing); }
    return [...m.values()].sort((a, b) => a.n.localeCompare(b.n, 'es'));
  }
  const DIETAS = { todo: 'capv', pesc: 'apv', vege: 'av', vega: 'v' };
  const apto = (p, ing) => Object.keys(ing).every((k) => DIETAS[p.dieta || 'todo'].includes(I[k][4]) && !I[k][5].some((a) => (p.alergias || []).includes(a)));
  /** Platos que pueden ir en una comida del día. */
  const para = (p, lista, tipo) => lista.filter((x) => !x.no && Object.keys(x.ing).length && x.t.includes(LETRA[tipo]) && apto(p, x.ing));

  function plato(tipo, nombre, id, n, ing, con, extra) {
    const t = nutri(ing), c = nutri(con || {}); return Object.assign({ tipo, nombre, id, n, ing, con: con || {}, solo: t, kcal: t.k + c.k, prot: t.p + c.p, hid: t.h + c.h, grasa: t.f + c.f }, extra);
  }
  /** Saltarse una comida. Solo entra en el menú si la persona la elige. */
  const NADA = { id: '-', n: 'Nada', b: '.', t: 'admcsn', ing: {} };
  function montar(tipo, nombre, x, fruta, p, sinCafe) { if (x === NADA) return plato(tipo, nombre, x.id, x.n, {}, {}, { rac: raciones({}), sobra: {} }); const ad = adaptar(x.ing, p), a = ajustar(ad.ing, tipo, x.b === 'x', fruta, p); a.con = adaptar(a.con, p).ing; if (sinCafe) { delete a.con.bebalm; delete a.con.bebvain; } return plato(tipo, nombre, x.id, x.n, a.ing, a.con, { rac: a.rac, sobra: a.sobra, conCafe: !!a.con.bebalm, notas: ad.notas, ojo: conCol(p) && !bueno(x, p), sat: saturada(a.ing) + saturada(a.con), porConfirmar: !x.ok && x.b !== '.' }); }

  /** Menú de 7 días. No repite plato en comidas y cenas, alterna tipos y deja los caprichos para la noche del viernes y del sábado. */
  function semana(p, lunes, cambios, lista) {
    cambios = cambios || {}; const frutas = Comida.barajar(FRUTAS, lunes), col = {}, ant = {}, usados = new Set(Object.values(cambios));
    // En desayunos y tentempiés van primero los que ha añadido la persona
    for (const [t] of TOMAS) col[t] = Comida.barajar(para(p, lista, t), lunes + t).sort((a, b) => (t === 'comida' || t === 'cena' ? 0 : (a.b === '.' ? 1 : 0) - (b.b === '.' ? 1 : 0)));
    let huevos = 0;
    // Con colesterol: legumbre tres comidas, pescado azul dos cenas, avena un día sí y otro no, y como mucho tres platos con huevo
    const sano = (tipo, d, todos, otro) => {
      const c = todos.filter((x) => bueno(x, p)); if (!c.length) return null;
      if (tipo === 'desayuno') { const av = c.filter((x) => x.ing.avena >= 30), r = c.filter((x) => !av.includes(x)), l = (d % 2 && av.length) || !r.length ? av : r; return l[(d >> 1) % l.length]; }
      const libre = c.filter((x) => !usados.has(x.id) && !(x.ing.huevo >= 50 && huevos >= 3)), quiero = tipo === 'comida' && d % 2 === 0 && d < 6 ? (x) => x.b === 'legumbre' : tipo === 'cena' && (d === 1 || d === 5) ? azul : null;
      const x = (quiero && libre.find(quiero)) || libre.find((y) => !azul(y) && y.b !== 'legumbre' && y.b !== otro && y.b !== ant[tipo]) || libre.find((y) => !azul(y) && y.b !== 'legumbre') || libre[0]; if (x && x.ing.huevo >= 50) huevos++; return x;
    };
    const elegir = (tipo, d, otro) => {
      if (cambios[`${d}-${tipo}`] === NADA.id) return NADA;
      const fijo = lista.find((x) => x.id === cambios[`${d}-${tipo}`] && !x.no && Object.keys(x.ing).length); if (fijo) return fijo;
      const c = col[tipo]; if (tipo === 'media' || tipo === 'alba') return c.find((x) => x.id === 'cafe') || c[d % c.length]; 
      // El batido, los días de entreno (p.diasBatido) o cuando se pide; los demás, lo que haya añadido la persona o fruta
      if (tipo === 'snack') { const b = c.find((x) => x.id === 'batidop'), r = c.filter((x) => x !== b), m = r.filter((x) => x.b !== '.'); return (b && cambios[`${d}-snack`] !== 'fruta' && (!p.diasBatido || p.diasBatido.includes(d)) && b) || m[d % m.length] || r.find((x) => x.id === 'f' + frutas[(d + 3) % 7]) || r[d % r.length] || b; }
       if (conCol(p)) { const r = sano(tipo, d, c, otro); if (r) return r; }
      if (tipo !== 'comida' && tipo !== 'cena') return c[d % c.length];
      const fiesta = tipo === 'cena' && (d === 4 || d === 5), libre = (x) => !usados.has(x.id), dis = (x) => (x.b === 'x') === fiesta;
      return c.find((x) => libre(x) && dis(x) && x.b !== otro && x.b !== ant[tipo]) || c.find((x) => libre(x) && dis(x)) || c.find((x) => libre(x) && x.b !== 'x') || c[d % c.length];
    };
    return Array.from({ length: 7 }, (_, d) => {
      let otro = null; const sal = {};
      for (const t of ['alba', 'snack', 'desayuno', 'media', 'comida', 'cena']) {
        const x = elegir(t, d, otro), nombre = TOMAS.find((y) => y[0] === t)[1]; if (!x) { sal[t] = { tipo: t, nombre }; continue; }
        if (t === 'comida' || t === 'cena') { usados.add(x.id); otro = ant[t] = x.b; }
        sal[t] = montar(t, nombre, x, frutas[(d + (t === 'snack' ? 3 : 0)) % 7], p, t === 'desayuno' && !!cambios[`${d}-sincafe`]);
      }
      return TOMAS.map(([t]) => sal[t]).filter((x) => x.n || x.tipo !== 'alba');
    });
  }

  /** Lo que suma la dieta en un día: media de cada grupo con las raciones de la tabla. */
  const TIPO = { H: ['pan', 'arrozb', 'pastab', 'patata', 'avena'], P: ['pollo', 'pavo', 'ternera', 'huevo', 'merluza', 'dorada', 'salmon'], G: ['aceite', 'aguacate', 'nueces'], L: ['leche', 'yogurn', 'kefir'], F: ['manzana', 'naranja', 'platano', 'fresas'], V: ['calabacin', 'tomate', 'judias', 'brocoli'] };
  const MEDIA = Object.fromEntries(Object.entries(TIPO).map(([g, ks]) => { const n = ks.map((k) => nutri({ [k]: g === 'V' ? 200 : RAC[k][1] })), m = (q) => n.reduce((a, x) => a + x[q], 0) / n.length; return [g, { k: m('k'), p: m('p'), h: m('h'), f: m('f') }]; }));
  const FIJO = (id) => nutri(BASE.find((x) => x.id === id).ing), CAFE = FIJO('cafe'), BATIDO = FIJO('batidop');
  const sumaToma = (t) => { const o = ['alba', 'desayuno', 'media'].includes(t) ? Object.assign({}, CAFE) : t === 'snack' ? Object.assign({}, BATIDO) : { k: 0, p: 0, h: 0, f: 0 }; for (const [g, n] of Object.entries(DIETA[t])) for (const q in o) o[q] += MEDIA[g][q] * n; return o; };
  const DIA = { k: 0, p: 0, h: 0, f: 0 };
  // Lo mínimo de cada comida: proteína y verdura fijas. Encima se añaden pasos, en este orden, hasta llegar a las calorías.
  const MINIMO = { alba: {}, desayuno: { H: 1, P: 1 / 3 }, media: {}, comida: { V: 1, H: 1, P: 0.75, G: 0.5, F: 1 }, snack: {}, cena: { V: 1, H: 0.5, P: 0.75, G: 0.5, L: 0.5 } };
  const PASOS = [['cena', 'H', 0.5], ['comida', 'H', 0.5], ['comida', 'G', 0.5], ['snack', 'F', 1], ['desayuno', 'H', 0.5], ['cena', 'G', 0.5], ['comida', 'H', 0.5], ['desayuno', 'G', 0.5], ['cena', 'H', 0.5], ['desayuno', 'H', 0.5], ['comida', 'H', 0.5], ['cena', 'H', 0.5],
    ['desayuno', 'G', 0.5], ['comida', 'H', 0.5], ['comida', 'G', 0.5], ['desayuno', 'H', 0.5], ['cena', 'L', 0.5], ['cena', 'H', 0.5], ['comida', 'H', 0.5], ['desayuno', 'H', 0.5], ['cena', 'G', 0.5], ['cena', 'H', 0.5], ['comida', 'H', 0.5], ['desayuno', 'H', 0.5], ['cena', 'H', 0.5],
    ['desayuno', 'G', 0.5], ['comida', 'P', 0.25], ['cena', 'P', 0.25], ['comida', 'G', 0.5], ['cena', 'P', 0.25], ['comida', 'H', 0.5], ['cena', 'G', 0.5], ['desayuno', 'H', 0.5], ['cena', 'H', 0.5], ['comida', 'H', 0.5], ['comida', 'G', 0.5], ['cena', 'H', 0.5], ['desayuno', 'H', 0.5], ['comida', 'P', 0.25], ['cena', 'P', 0.25], ['cena', 'G', 0.5]];
  const PROTE = [['comida', 'P', 0.25], ['cena', 'P', 0.25], ['comida', 'P', 0.25], ['cena', 'P', 0.25]];
  let fijada = '';
  /** Prepara la dieta de una persona para que sume esas calorías y se acerque a esa proteína. */
  function fijar(kcal, prot) {
    if (fijada === kcal + '/' + prot) return DIETA; fijada = kcal + '/' + prot;
    for (const [t] of TOMAS) DIETA[t] = Object.assign({}, MINIMO[t]);
    const total = () => { for (const q in DIA) DIA[q] = 0; for (const [t] of TOMAS) { const s = sumaToma(t); for (const q in DIA) DIA[q] += s[q]; } return DIA; };
    const pon = ([t, g, n]) => { const antes = Math.abs(total().k - kcal), v = DIETA[t][g] || 0; DIETA[t][g] = v + n; if (Math.abs(total().k - kcal) >= antes) { if (v) DIETA[t][g] = v; else delete DIETA[t][g]; return false; } return true; };
    const pasos = PASOS.slice(), faltaProte = () => { let k = total().k, p = DIA.p; for (const [t, g, n] of pasos) { if (k >= kcal) break; k += MEDIA[g].k * n; p += MEDIA[g].p * n; } return p < prot - 5; };
    for (const x of PROTE) if (faltaProte()) pon(x);
    for (const x of pasos) pon(x);
    total(); return DIETA;
  }
  fijar(1750, 115);
  /** No se usa si no conviene un déficit o la proteína la fija un médico. */
  const activa = (p, motivo) => p.raciones !== false && !motivo && !(p.salud || {}).rinon && !(p.salud || {}).tca && Math.min(...['comida', 'cena'].map((t) => para(p, BASE, t).length)) >= 5;

  root.Casa = { conCol, saturada, bueno, azul, fijar, NADA, LEGUMBRE, esLegumbre, BASE, RAC, DIETA, LETRA, TOMAS, GRUPOS, DIA, MEDIA, sumaToma, nutri, raciones, ajustar, platos, para, montar, semana, activa };
})(window);
