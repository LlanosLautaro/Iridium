// Las guías de cada sección (frente Demo, T-216, D-364; `modulos/demo/ux.md` › Las guías de cada sección): once
// guías cortas, de uno a cuatro globos, sin IA ni gasto, sobre un proyecto de la persona. Se lanzan desde Ajustes ›
// Guías (Ideas, Tienda y Enlaces, desde T-311). Cada paso dice dónde se mira (qué sección abre), a qué marca `data-demo` apunta (la primera que esté a la
// vista) y qué dice. Son datos: la ventana las recorre con el mismo globo de la demo (PZ-18) y la prueba automática
// recorre cada una y falla con el nombre de la marca que falte.

/** De qué lado de lo señalado prefiere ir el globo. */
export type Lado = 'derecha' | 'izquierda' | 'abajo' | 'arriba'

export type IdGuia =
  | 'trabajo'
  | 'revision'
  | 'diseno'
  | 'novedades'
  | 'scripts'
  | 'ejecutar'
  | 'ideas'
  | 'biblioteca'
  | 'tienda'
  | 'enlaces'
  | 'ajustes'

/** Dónde se mira un paso: una sección del proyecto (null: la que esté abierta), una del inicio o una pestaña de Ajustes. */
export type DondeGuia =
  | {
      tipo: 'proyecto'
      seccion: 'pendientes' | 'mapa' | 'revision' | 'diseno' | 'novedades' | 'scripts' | null
    }
  | { tipo: 'inicio'; seccion: 'proyectos' | 'ideas' | 'biblioteca' | 'tienda' | 'enlaces' }
  | { tipo: 'ajustes'; pestana: 'capacidades' | 'ia' | 'apariencia' | 'celular' }

export interface PasoGuia {
  donde: DondeGuia
  /** Las marcas `data-demo` a las que apunta, en orden: la primera a la vista. */
  marcas: readonly string[]
  lados: readonly Lado[]
  /** Se nombra sin tocarla: el borde punteado (los íconos de la barra y las pestañas). */
  suave?: boolean
  /** La primera línea; lo que va entre ** va en negrita. */
  accion: string
  /** La segunda, en gris. */
  detalle: string
}

export interface Guia {
  id: IdGuia
  nombre: string
  /** El nombre en la cabecera del globo, si el de la fila no entra. */
  corto?: string
  /** Para qué sirve, en la fila de Ajustes › Guías. */
  para: string
  /** Se mira sobre un proyecto (las del inicio y Ajustes, no). */
  deProyecto: boolean
  /** Solo si esta Iridium tiene Tienda: sin catálogo, la sección no aparece y su guía tampoco. */
  soloConTienda?: boolean
  pasos: readonly PasoGuia[]
  /**
   * Una sección vacía (sin maquetas, sin novedades, sin scripts) no se esconde: la guía es de un solo globo, que dice
   * qué va a haber. Se usa si, con la sección abierta, no está la marca del segundo paso.
   */
  vacia?: PasoGuia
}

const barra = (seccion: string): string => `seccion-${seccion}`

export const GUIAS: readonly Guia[] = [
  {
    id: 'trabajo',
    nombre: 'Cómo se trabaja con la IA',
    corto: 'Cómo se trabaja',
    para: 'Las preguntas, los frentes, el avance solo y las decisiones',
    deProyecto: true,
    pasos: [
      {
        donde: { tipo: 'proyecto', seccion: 'pendientes' },
        marcas: ['pregunta', 'prueba', barra('pendientes')],
        lados: ['abajo', 'arriba', 'derecha'],
        accion: 'Una **pregunta** es lo que la IA espera de ti.',
        detalle: 'Una decisión, una prueba o un dato. Las que frenan el trabajo van en ámbar.',
      },
      {
        donde: { tipo: 'proyecto', seccion: 'mapa' },
        marcas: ['frente', barra('mapa')],
        lados: ['derecha', 'abajo'],
        accion: 'Un **frente** es una parte del proyecto con su propio camino.',
        detalle: 'Cada uno avanza a su ritmo; a la derecha, sus pasos: el punto vacío es el que sigue.',
      },
      {
        donde: { tipo: 'proyecto', seccion: 'mapa' },
        marcas: ['sola', 'avance-frente', 'frente'],
        lados: ['izquierda', 'abajo', 'arriba'],
        accion: '**sola**: la IA puede hacer ese paso sin preguntarte nada.',
        detalle: 'Con el avance solo prendido, lo toma mientras no usas el proyecto.',
      },
      {
        donde: { tipo: 'proyecto', seccion: 'mapa' },
        marcas: [barra('docs')],
        lados: ['derecha'],
        suave: true,
        accion: 'Lo que decides queda escrito en **Docs**, con su porqué.',
        detalle: 'Así ningún chat empieza de cero.',
      },
    ],
  },
  {
    id: 'revision',
    nombre: 'Revisión',
    para: 'Comentar tu app sobre la pantalla, con F8',
    deProyecto: true,
    pasos: [
      {
        donde: { tipo: 'proyecto', seccion: 'revision' },
        marcas: [barra('revision')],
        lados: ['derecha'],
        suave: true,
        accion: '**Revisión**: lo que cambiarías de tu app, sobre la pantalla.',
        detalle: 'Pulsa **F8** en tu app o en una maqueta, señala algo y escríbelo.',
      },
      {
        donde: { tipo: 'proyecto', seccion: 'revision' },
        marcas: ['filtros-revision'],
        lados: ['abajo', 'derecha'],
        accion: 'Cada comentario llega aquí, con su captura.',
        detalle: '**Nuevos** esperan a la IA; **Anotados** quedaron para después; **Hechos**, resueltos.',
      },
      {
        donde: { tipo: 'proyecto', seccion: 'revision' },
        marcas: ['mandar-revision', 'filtros-revision'],
        lados: ['abajo', 'izquierda'],
        accion: '**Mandar a la IA** lo deja citado en el chat del proyecto.',
        detalle: 'Lo envías tú, solo o junto con otros.',
      },
    ],
    vacia: {
      donde: { tipo: 'proyecto', seccion: 'revision' },
      marcas: [barra('revision')],
      lados: ['derecha'],
      suave: true,
      accion: '**Revisión**: lo que cambiarías de tu app, sobre la pantalla.',
      detalle:
        'Todavía no hay comentarios: pulsa **F8** en tu app o en una maqueta y escribe qué cambiarías.',
    },
  },
  {
    id: 'diseno',
    nombre: 'Diseño',
    para: 'Las pantallas antes del código, y el sistema',
    deProyecto: true,
    pasos: [
      {
        donde: { tipo: 'proyecto', seccion: 'diseno' },
        marcas: [barra('diseno')],
        lados: ['derecha'],
        suave: true,
        accion: '**Diseño**: las pantallas de tu proyecto, antes de construirlas.',
        detalle: 'La IA las dibuja como maquetas; las miras y las comentas con F8.',
      },
      {
        donde: { tipo: 'proyecto', seccion: 'diseno' },
        marcas: ['maqueta'],
        lados: ['abajo', 'derecha'],
        accion: 'Toca una maqueta para verla en grande.',
        detalle: 'Se puede usar: los botones y los menús responden, como en la app.',
      },
      {
        donde: { tipo: 'proyecto', seccion: 'diseno' },
        marcas: ['pestana-sistema'],
        lados: ['abajo', 'derecha'],
        accion: '**Sistema**: los colores y las piezas de tu app.',
        detalle: 'Cada una dice para qué sirve; así todas las pantallas se ven iguales.',
      },
    ],
    vacia: {
      donde: { tipo: 'proyecto', seccion: 'diseno' },
      marcas: [barra('diseno')],
      lados: ['derecha'],
      suave: true,
      accion: '**Diseño**: las pantallas de tu proyecto, antes de construirlas.',
      detalle: 'Este proyecto todavía no tiene: la IA las dibuja cuando llega a la UX.',
    },
  },
  {
    id: 'novedades',
    nombre: 'Novedades',
    para: 'Lo que la IA hizo sola mientras no estabas',
    deProyecto: true,
    pasos: [
      {
        donde: { tipo: 'proyecto', seccion: 'novedades' },
        marcas: [barra('novedades')],
        lados: ['derecha'],
        suave: true,
        accion: '**Novedades**: lo que la IA hizo sola mientras no estabas.',
        detalle: 'Los últimos siete días, por día; el punto avisa que hay algo sin ver.',
      },
      {
        donde: { tipo: 'proyecto', seccion: 'novedades' },
        marcas: ['novedad'],
        lados: ['abajo', 'arriba'],
        accion: 'Cada línea dice qué hizo y en qué frente.',
        detalle: 'Si dejó preguntas, **Ver en la Bandeja** te lleva a ellas.',
      },
    ],
    vacia: {
      donde: { tipo: 'proyecto', seccion: 'novedades' },
      marcas: [barra('novedades')],
      lados: ['derecha'],
      suave: true,
      accion: '**Novedades**: lo que la IA hizo sola mientras no estabas.',
      detalle: 'Todavía no hay: aparecen cuando el avance solo trabaja en este proyecto.',
    },
  },
  {
    id: 'scripts',
    nombre: 'Scripts',
    para: 'Lo que corres a mano, con un botón',
    deProyecto: true,
    pasos: [
      {
        donde: { tipo: 'proyecto', seccion: 'scripts' },
        marcas: [barra('scripts')],
        lados: ['derecha'],
        suave: true,
        accion: '**Scripts**: lo que corres a mano, un botón cada uno.',
        detalle: 'La IA los escribe y los tiene al día; no hace falta saber comandos.',
      },
      {
        donde: { tipo: 'proyecto', seccion: 'scripts' },
        marcas: ['ejecutar-script'],
        lados: ['abajo', 'derecha'],
        accion: 'El triángulo lo **ejecuta**, en una consola aquí adentro.',
        detalle: 'Si una pregunta necesita uno, lo trae con su botón.',
      },
    ],
    vacia: {
      donde: { tipo: 'proyecto', seccion: 'scripts' },
      marcas: [barra('scripts')],
      lados: ['derecha'],
      suave: true,
      accion: '**Scripts**: lo que corres a mano, un botón cada uno.',
      detalle: 'Este proyecto todavía no tiene: la IA los suma cuando haya algo para abrir o armar.',
    },
  },
  {
    id: 'ejecutar',
    nombre: 'Ejecutar',
    para: 'Abrir tu app, siempre al día',
    deProyecto: true,
    pasos: [
      {
        donde: { tipo: 'proyecto', seccion: null },
        marcas: ['ejecutar'],
        lados: ['derecha'],
        suave: true,
        accion: '**Ejecutar** abre tu app, la que está al día.',
        detalle: 'Cada cambio de la IA entra solo; si está abierta, al cerrarla.',
      },
      {
        donde: { tipo: 'inicio', seccion: 'proyectos' },
        marcas: ['tarjeta'],
        lados: ['derecha', 'abajo', 'izquierda'],
        accion: 'También está en Proyectos: clic derecho en su tarjeta.',
        detalle: 'Aparece cuando el proyecto ya tiene algo para abrir.',
      },
    ],
  },
  {
    id: 'ideas',
    nombre: 'Ideas',
    para: 'Anotar lo que se te ocurre y comentarlo',
    deProyecto: false,
    pasos: [
      {
        donde: { tipo: 'inicio', seccion: 'ideas' },
        marcas: [barra('ideas')],
        lados: ['derecha'],
        suave: true,
        accion: '**Ideas**: anota lo que se te ocurra, aunque no esté claro.',
        detalle: 'Un enlace que pegues queda en **Para revisar**; su tilde dice que ya lo viste.',
      },
      {
        donde: { tipo: 'inicio', seccion: 'ideas' },
        marcas: ['idea'],
        lados: ['abajo', 'arriba'],
        accion: 'Toca una idea para abrirla y **aprobarla** o **rechazarla**.',
        detalle: 'Con clic derecho, la mueves al proyecto que le toca.',
      },
      {
        donde: { tipo: 'inicio', seccion: 'ideas' },
        // Con una idea ya abierta, el campo del comentario; si no, la idea.
        marcas: ['comentar-idea', 'idea'],
        lados: ['abajo', 'arriba'],
        accion: 'Abierta, le dejas un **comentario** a la IA.',
        detalle: 'Te responde en la misma idea cuando trabaje; el renglón dirá **Con respuesta**.',
      },
      {
        donde: { tipo: 'inicio', seccion: 'ideas' },
        marcas: ['enviar-idea'],
        lados: ['abajo', 'arriba'],
        accion: 'Este botón la cita en la conversación de al lado.',
        detalle: 'Va con tu próximo mensaje: no se envía sola.',
      },
    ],
    vacia: {
      donde: { tipo: 'inicio', seccion: 'ideas' },
      marcas: [barra('ideas')],
      lados: ['derecha'],
      suave: true,
      accion: '**Ideas**: anota lo que se te ocurra, aunque no esté claro.',
      detalle: 'Cuando anotes una, la abres para comentarla, aprobarla o moverla a un proyecto.',
    },
  },
  {
    id: 'biblioteca',
    nombre: 'Biblioteca',
    para: 'Lo que Iridium sabe de diseño y desarrollo',
    deProyecto: false,
    pasos: [
      {
        donde: { tipo: 'inicio', seccion: 'biblioteca' },
        marcas: [barra('biblioteca')],
        lados: ['derecha'],
        suave: true,
        accion: '**Biblioteca**: lo que Iridium sabe de diseño y desarrollo.',
        detalle: 'La IA la consulta antes de diseñar una pantalla o armar las pruebas.',
      },
      {
        donde: { tipo: 'inicio', seccion: 'biblioteca' },
        marcas: ['catalogo', 'entrada-biblioteca', barra('biblioteca')],
        lados: ['abajo', 'arriba', 'derecha'],
        accion: 'Cada **entrada** es una receta, una guía o un catálogo.',
        detalle: 'Las recetas y las guías son para la IA; un catálogo trae opciones para que elijas tú.',
      },
    ],
  },
  {
    id: 'tienda',
    nombre: 'Tienda',
    para: 'Las apps hechas con Iridium, para instalar',
    deProyecto: false,
    soloConTienda: true,
    pasos: [
      {
        donde: { tipo: 'inicio', seccion: 'tienda' },
        marcas: [barra('tienda')],
        lados: ['derecha'],
        suave: true,
        accion: '**Tienda**: las apps hechas con Iridium, para instalar en esta PC.',
        detalle: 'La última publicada va primero; **Versión nueva** avisa que puedes actualizarla.',
      },
      {
        donde: { tipo: 'inicio', seccion: 'tienda' },
        marcas: ['app-tienda'],
        lados: ['abajo', 'arriba'],
        accion: 'Toca una app para ver su ficha.',
        detalle: 'Trae su última versión y sus capturas. Desde ahí la **instalas** y después la **abres**.',
      },
    ],
    vacia: {
      donde: { tipo: 'inicio', seccion: 'tienda' },
      marcas: [barra('tienda')],
      lados: ['derecha'],
      suave: true,
      accion: '**Tienda**: las apps hechas con Iridium, para instalar en esta PC.',
      detalle: 'Cada app aparece aquí al publicarse; la tocas para ver su ficha e instalarla.',
    },
  },
  {
    id: 'enlaces',
    nombre: 'Enlaces',
    para: 'Guardar lo que quieres mirar después',
    deProyecto: false,
    pasos: [
      {
        donde: { tipo: 'inicio', seccion: 'enlaces' },
        marcas: [barra('enlaces')],
        lados: ['derecha'],
        suave: true,
        accion: '**Enlaces**: lo que guardas para mirar después, de todos tus proyectos.',
        detalle: 'Cada uno con su nombre; la IA le suma un resumen cuando se lo pides.',
      },
      {
        donde: { tipo: 'inicio', seccion: 'enlaces' },
        marcas: ['enlace', 'filtros-enlaces'],
        lados: ['abajo', 'arriba'],
        accion: 'Toca uno para ver su ficha: tu nota, sus temas y proyectos.',
        detalle: 'Ahí, el tilde **En uso** marca los que te sirven: tienen su propio filtro.',
      },
      {
        donde: { tipo: 'inicio', seccion: 'enlaces' },
        marcas: ['anotando-enlaces'],
        lados: ['abajo', 'izquierda'],
        accion: 'Con esta sección abierta, copiar un enlace ya lo **anota**.',
        detalle: 'Suena un tic y aparece en la lista; con el interruptor apagado, no.',
      },
      {
        donde: { tipo: 'inicio', seccion: 'enlaces' },
        marcas: ['historial-enlaces'],
        lados: ['abajo', 'derecha'],
        accion: 'Los que descartas pasan al **Historial**, con su porqué.',
        detalle: 'Si vuelves a copiar uno, Iridium te avisa que ya lo tuviste.',
      },
    ],
    vacia: {
      donde: { tipo: 'inicio', seccion: 'enlaces' },
      marcas: [barra('enlaces')],
      lados: ['derecha'],
      suave: true,
      accion: '**Enlaces**: lo que guardas para mirar después, de todos tus proyectos.',
      detalle: 'Todavía no hay: con esta sección abierta, copia un enlace y se anota solo.',
    },
  },
  {
    id: 'ajustes',
    nombre: 'Ajustes',
    para: 'Lo que se cambia aquí',
    deProyecto: false,
    pasos: [
      {
        donde: { tipo: 'ajustes', pestana: 'capacidades' },
        marcas: ['pestana-capacidades'],
        lados: ['derecha', 'izquierda'],
        suave: true,
        accion: '**Capacidades**: lo que la IA puede hacer además de escribir.',
        detalle: 'Avanzar sola, usar tu navegador o la PC; apagado hasta que lo prendas.',
      },
      {
        donde: { tipo: 'ajustes', pestana: 'ia' },
        marcas: ['pestana-ia'],
        lados: ['derecha', 'izquierda'],
        suave: true,
        accion: '**IA**: con qué cuenta trabaja y qué modelo usa.',
        detalle: 'También su nombre, su color y cómo te explica las cosas.',
      },
      {
        donde: { tipo: 'ajustes', pestana: 'apariencia' },
        marcas: ['pestana-apariencia'],
        lados: ['derecha', 'izquierda'],
        suave: true,
        accion: '**Apariencia**: el tema, el acento y el tamaño de la letra.',
        detalle: 'Y tu mascota, si quieres una.',
      },
      {
        donde: { tipo: 'ajustes', pestana: 'celular' },
        marcas: ['pestana-celular'],
        lados: ['derecha', 'izquierda'],
        suave: true,
        accion: '**Celular**: contesta las preguntas desde el teléfono.',
        detalle: 'Te avisa cuando algo frena o el avance solo termina.',
      },
    ],
  },
]

export function guiaDe(id: string): Guia | null {
  return GUIAS.find((g) => g.id === id) ?? null
}

/** Las ids que existen, para leer `demo.json` sin guardar una que no está. */
export function esIdGuia(id: string): id is IdGuia {
  return GUIAS.some((g) => g.id === id)
}

/** Los pasos que se ven: los de la guía o, con la sección vacía, el globo solo. */
export function pasosDe(g: Guia, vacia: boolean): readonly PasoGuia[] {
  return vacia && g.vacia ? [g.vacia] : g.pasos
}

/** «4 pasos · vista», el detalle de la fila en Ajustes › Guías. */
export function detalleGuia(g: Guia, vista: boolean): string {
  const n = g.pasos.length
  return [g.para, n === 1 ? '1 paso' : `${n} pasos`, vista && 'vista'].filter(Boolean).join(' · ')
}

/** Lo que dice una fila que no se puede abrir; null si se puede. */
export function porQueNo(g: Guia, proyecto: { ejecutar?: unknown } | null): string | null {
  if (!g.deProyecto) return null
  if (!proyecto) return 'Necesita un proyecto: haz la demo o crea uno'
  if (g.id === 'ejecutar' && !proyecto.ejecutar) return 'Cuando tu proyecto tenga algo para abrir'
  return null
}
