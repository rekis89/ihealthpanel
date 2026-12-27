/* Coach: herramientas de apoyo inspiradas en técnicas cognitivo-conductuales. No es terapia ni usa IA. */
(function (root) {
  'use strict';
  const GUIAS = [
    { id: 'antojo', t: 'Tengo un antojo', s: 'Espera 10 minutos sin pelearte con él', pasos: [
      ['Mira qué hay debajo', '¿Tienes hambre de estómago, o es enfado, soledad o cansancio? Si es hambre, come: no hay nada que aguantar.'],
      ['Surfea la ola', 'Un antojo suele subir, llegar a un pico y bajar. No tienes que ganarle, solo mirarlo pasar.', 600],
      ['Decide con calma', 'Si aún te apetece, sírvete una ración en un plato, siéntate y disfrútala. Eso también es seguir el plan.']] },
    { id: 'atracon', t: 'He comido de más', s: 'Vuelve al plan en la siguiente comida', pasos: [
      ['Una comida no decide nada', 'Lo que cuenta es la media de muchas semanas. Mañana la báscula puede subir por agua y sal, no por grasa.'],
      ['No compenses', 'Nada de ayunar, saltarte comidas ni entrenar el doble. Compensar es lo que suele traer el siguiente exceso.'],
      ['Haz lo siguiente', 'Bebe agua, da un paseo si te apetece y come tu próxima comida normal, a su hora.'],
      ['Aprende sin juzgar', '¿Llegabas con mucha hambre? ¿Había estrés? Apunta una cosa que lo pondría más fácil la próxima vez.']] },
    { id: 'ganas', t: 'No tengo ganas de entrenar', s: 'Haz solo dos minutos', pasos: [
      ['Rebaja el listón', 'Ponte las zapatillas y haz marcha en el sitio. Solo dos minutos.', 120],
      ['Ahora elige', '¿Sigues? Genial. ¿Paras? También cuenta: has mantenido el hábito vivo.'],
      ['Ojo al cansancio', 'Si llevas días agotado, descansar es entrenar bien. Revisa el sueño antes que la fuerza de voluntad.']] },
    { id: 'bascula', t: 'La báscula no baja', s: 'Qué está pasando de verdad', datos: true, pasos: [
      ['El peso salta', 'Puede variar uno o dos kilos de un día a otro por agua, sal, digestión o ciclo menstrual. Mira la línea de tendencia, no el punto de hoy.'],
      ['Dale tres semanas', 'Con menos tiempo no se distingue un estancamiento del ruido.'],
      ['Si sigue plana', 'Revisa primero aceite, bebidas y picoteo, que se escapan con facilidad. No bajes más las calorías por tu cuenta.']] },
    { id: 'espejo', t: 'Me siento mal conmigo', s: 'Cuestiona ese pensamiento', escribe: true, pasos: [
      ['Ponle palabras', 'Escribe la frase tal como suena en tu cabeza.'],
      ['Ponla a prueba', '¿Qué pruebas hay a favor y en contra? ¿Se lo dirías así a alguien a quien quieres?'],
      ['Escribe otra más justa', 'No tiene que ser positiva, solo más verdadera. Por ejemplo: «Hoy ha sido difícil y aun así he salido a caminar».']] },
    { id: 'evento', t: 'Tengo una comida fuera', s: 'Disfrútala con un plan sencillo', pasos: [
      ['Antes', 'Come normal durante el día. Llegar con hambre feroz es lo que complica la noche.'],
      ['Durante', 'Elige lo que de verdad te apetece y deja lo que te da igual. Come despacio y charla.'],
      ['Después', 'Sigue con tu siguiente comida habitual. No hay nada que arreglar.']] },
  ];
  /** Mensaje del día según lo que ha pasado, no una frase al azar. */
  function mensaje(c) {
    const n = c.nombre ? `, ${c.nombre}` : '';
    if (c.animo && c.animo <= 2) return ['Hoy, lo mínimo vale', `Me has dicho que el día va cuesta arriba${n}. Elige un solo hábito y suelta el resto.`];
    if (c.rapido) return ['Vas demasiado deprisa', 'Estás bajando más rápido de lo recomendable. Come un poco más: perderás menos músculo y te costará menos mantenerlo.'];
    if (c.entrenadoHoy) return ['Entreno hecho', `Buen trabajo${n}. Ahora toca comer bien y dormir.`];
    if (c.ausente >= 4) return ['Qué bien que hayas vuelto', `Volver después de una pausa es la habilidad que más cuenta${n}. Empieza por algo pequeño.`];
    if (c.tocaEntreno) return ['Hoy toca moverse', c.porque ? `Recuerda por qué empezaste: «${c.porque}».` : 'Prepara la ropa ahora y te costará menos empezar.'];
    if (c.activos >= 20) return ['Esto ya es tuyo', `${c.activos} días activos en las últimas cuatro semanas. Eso ya no es motivación, es costumbre.`];
    return ['Día de recuperación', c.porque ? `Hoy no toca rutina. Un paseo suma igual. Tu motivo: «${c.porque}».` : 'Hoy no toca rutina. Un paseo y dormir bien suman igual.'];
  }
  const LOGROS = [
    ['primero', 'Primer entreno', (c) => c.entrenos >= 1], ['diez', '10 entrenos', (c) => c.entrenos >= 10], ['cincuenta', '50 entrenos', (c) => c.entrenos >= 50],
    ['semana', '7 días activos', (c) => c.totalActivos >= 7], ['mes', '30 días activos', (c) => c.totalActivos >= 30], ['cien', '100 días activos', (c) => c.totalActivos >= 100],
    ['vuelta', 'Volver tras una pausa', (c) => c.regreso], ['calma', '5 días contando cómo estás', (c) => c.animos >= 5],
  ];
  root.Coach = { GUIAS, mensaje, LOGROS };
})(window);
