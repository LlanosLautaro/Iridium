// Las muestras de una app en la sección Frentes con el Director (T-339): con hitos (hilos-hito, hilos-visto-bueno) y ya en
// operación (hilos-operacion). Se carga antes que hilos.js, que dibuja. El hito y lo que no es de ningún frente los trabaja
// el Director: se ven arriba de los frentes, sin interruptor ni «Hablarle».
const HITOS_ALFA = ['Idea cruda', 'Exploración', 'Definición y alcance', 'Investigación de dominio', 'UX', 'Arquitectura técnica', 'UI', 'Construcción', 'Pruebas y calidad', 'Lanzamiento', 'Operación']
const FRENTES_ALFA = [
  { n: 'Editor', busca: 'Escribir sin pensar en el formato', pasos: [
    ['Qué hace y qué no', 'hecho'], ['Cómo se escribe, se borra y se deshace', 'foco'], ['Su diseño técnico', '', 'espera el hito 5'], ['Construirlo', '', 'espera el hito 7']] },
  { n: 'Importar', busca: 'Traer las notas de otras apps', pasos: [
    ['Qué formatos se pueden leer', 'hecho'], ['Su diseño técnico', '', 'espera el hito 5']] },
]
const hitoUx = (listo) => ({
  n: 'Hito 4 · UX', hito: 4, busca: 'Cómo la usa una persona', ...(listo ? { q: ['Q-31', '¿Cerramos la UX y pasamos a la arquitectura?'] } : {}),
  pasos: [['Las historias de usuario', 'hecho'], ['Los flujos principales y sus errores', listo ? 'hecho' : 'foco'], ['Las maquetas de cada pantalla', listo ? 'hecho' : '', listo ? '' : 'grande'], ['Tu visto bueno', listo ? 'espera' : '']],
  porton: [['Cada función tiene su historia', true], ['Cada pantalla dice cómo se ve vacía y con error', true], ['Los flujos no tienen callejones sin salida', listo], ['Las maquetas están repasadas contigo', listo]],
})

window.MUESTRA = {
  hito: {
    frentes: [hitoUx(false), ...FRENTES_ALFA],
    ahora: {
      trabajando: [['Los flujos principales y sus errores', 'Hito 4 · UX', 'lo hace el Director', '9 min'], ['Cómo se escribe, se borra y se deshace', 'Editor', 'lo prepara en su copia', '4 min']],
      cola: [['Las maquetas de cada pantalla', 'Hito 4 · UX', 'espera a «Los flujos principales»']],
      turnos: [['Carpeta', 'Director', 'desde las 18:29', '']],
    },
    chat: ['<p>Sigo con los flujos del hito. Editor avanza a la vez con lo suyo; Importar espera la arquitectura, que es el hito que viene.</p>'],
  },
  'visto-bueno': {
    frentes: [hitoUx(true), ...FRENTES_ALFA.map((f) => ({ ...f, pasos: f.pasos.map(([t, e, m]) => [t, e === 'foco' ? 'hecho' : e, m]) }))],
    necesita: [['Falta tu visto bueno para cerrar la UX', 'Con él empieza la arquitectura. Editor e Importar también lo esperan.', '<a class="boton secundario chico" href="bandeja.html">Responder Q-31</a>']],
    ahora: { trabajando: [], cola: [], turnos: [] },
    chat: ['<p>La UX está completa: diez pantallas y sus errores. No empiezo la arquitectura sin tu visto bueno (Q-31).</p>'],
  },
  operacion: {
    frentes: [
      { n: 'Sin frente', suelto: true, busca: 'Lo que no es de ningún frente', pasos: [
        ['Abrir más rápido con muchas notas', 'foco'], ['El atajo para buscar no anda en otra ventana', 'cola'], ['Avisar cuando el disco está lleno', '', 'chico']] },
      { n: 'Editor', busca: 'Escribir sin pensar en el formato', pasos: [['Tablas', 'hecho'], ['Pegar imágenes', 'foco'], ['Dibujar a mano', '', 'grande']] },
      { n: 'Importar', busca: 'Traer las notas de otras apps', pasos: [['Desde archivos de texto', 'hecho'], ['Desde una carpeta entera', 'cola']] },
    ],
    ahora: {
      trabajando: [['Abrir más rápido con muchas notas', 'Sin frente', 'lo hace el Director', '12 min'], ['Pegar imágenes', 'Editor', 'lo prepara en su copia', '7 min']],
      cola: [['Desde una carpeta entera', 'Importar', 'espera lugar: trabajan 2 de 2'], ['El atajo para buscar no anda en otra ventana', 'Sin frente', 'espera a «Abrir más rápido»']],
      turnos: [['Carpeta', 'Director', 'desde las 18:24', '']],
    },
    chat: ['<p>Van dos en marcha: yo con lo de abrir más rápido, y Editor con las imágenes.</p>'],
  },
}[document.body.dataset.estado]
