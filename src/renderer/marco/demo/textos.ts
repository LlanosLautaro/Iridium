// Lo que dice el globo en cada paso (`modulos/demo/ux.md` › Los globos, paso a paso; T-190 y T-217): la acción, de hasta
// unas 10 palabras, y debajo, en gris, lo que no se ve. Español neutro, de «tú» (D-110). `**…**` va en negrita.

export interface TextoPaso {
  accion: string
  detalle: string[]
}

export const TEXTOS_DEMO: Record<number, TextoPaso> = {
  1: {
    accion: 'Toca **Nuevo proyecto**.',
    detalle: ['Cada idea vive en un proyecto: lo que hablas, lo que decides y lo que arma la IA.'],
  },
  2: {
    accion: 'Ponle un nombre y toca **Crear**.',
    detalle: ['Cualquiera sirve: la idea se la cuentas a la IA en el paso que sigue.'],
  },
  3: {
    accion: 'Cuéntale tu idea a la IA, con tus palabras, y toca **Enviar**.',
    detalle: [
      'Por ejemplo: «una página para la panadería de mi barrio».',
      'La ficha **Demo** va con tu mensaje: le pide algo chico, para terminar en minutos.',
    ],
  },
  4: {
    accion: 'La IA está trabajando; tarda cerca de un minuto.',
    detalle: ['Esta línea muestra qué hace. Cuando te deje preguntas, la demo sigue sola.'],
  },
  5: {
    accion: 'Elige una opción en cada pregunta y toca **Enviar**.',
    detalle: ['Son sobre tu idea. La ★ es la que recomienda la IA.'],
  },
  6: {
    accion: 'Toca **Continuar**: la IA lee lo que contestaste y sigue.',
    detalle: ['Aquí arma la página con eso y te deja una prueba. Tarda uno o dos minutos.'],
  },
  7: {
    accion: 'Abre la página, pruébala y marca lo que anda. Después, **Enviar**.',
    detalle: ['Si algo falla, escríbelo en su nota: la IA lo arregla.'],
  },
  8: {
    accion: '**Frentes**: el plan de tu proyecto, paso a paso.',
    detalle: [
      'Cada punto es un paso: los llenos ya están hechos, el vacío es el que sigue.',
      'Si el proyecto crece, la IA lo divide en partes y avanza de a una.',
    ],
  },
  9: {
    accion: '**Ideas**: anota lo que se te ocurra, aunque esté a medias.',
    detalle: [
      'La IA la lee y te dice qué haría falta y cuánto lleva.',
      'Si la apruebas, entra en el plan y la ves en Frentes.',
    ],
  },
  10: {
    accion: '**Docs**: lo que la IA sabe de tu proyecto, por escrito.',
    detalle: [
      'Lo que decidiste y por qué, el plan y cómo está hecho.',
      'Así ningún chat empieza de cero. Leerlo es opcional.',
    ],
  },
  11: {
    accion: '**Git**: cada cambio de la IA queda guardado.',
    detalle: [
      'Si algo sale mal, se vuelve a como estaba antes.',
      'Para más adelante quedan **Diseño**, **Revisión** y **Scripts**.',
    ],
  },
}

/** Un texto con `**…**` en partes: las impares van en negrita. */
export function partesConNegrita(texto: string): string[] {
  return texto.split('**')
}
