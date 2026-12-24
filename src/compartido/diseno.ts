// Lo que ve la sección Diseño (frente Diseño, DS-11 a DS-13; `modulos/diseno/diseno-tecnico.md`). La ventana no lee
// el disco: el proceso principal arma todo esto y sirve las maquetas por `maqueta:` (miniaturas) y `file:` (la grande).

/** Una maqueta en el lienzo. */
export interface MaquetaVista {
  /** Relativo a `docs/diseno/`: `pantallas/bandeja.html`. */
  archivo: string
  nombre: string
  /** Cambia cuando cambia el archivo o lo que usa: la miniatura se recarga con ella. */
  huella: string
  /** La IA la cambió y todavía no se miró (DS-3: el punto). */
  cambiada: boolean
  /** Por qué no se puede mostrar («Falta ../piezas.css»), o null. */
  rota: string | null
  /** `AAAA-MM-DD HH:MM` cuando se pasó al código, o null. */
  enLaApp: string | null
  /** Sin pasar al código, o cambió después de pasarla. */
  pendiente: boolean
  /** Sus otras versiones (`versiones/<maqueta>/`, DI-I4), en orden; vacío si no tiene o no puede tener. */
  versiones: VersionVista[]
  /** Solo en un juego (T-347): su captura del motor, o null si no tiene. En los demás tipos no está. */
  captura?: CapturaVista | null
}

/** La captura de una pantalla en el juego (T-347, D-413). */
export interface CapturaVista {
  /** Relativo a `docs/diseno/`: `app-hoy/menu.jpg`. */
  archivo: string
  /** `AAAA-MM-DD`: la de «En la app» o, sin ella, la del archivo. */
  fecha: string
  /** Con fecha en «En la app»: manda la captura y la maqueta deja de actualizarse. */
  aprobada: boolean
}

/** Otra versión de una maqueta (DS-5): se mira lado a lado con la de hoy. */
export interface VersionVista extends MaquetaVista {
  /** `A`, `B`…: el nombre del archivo. */
  letra: string
  /** La frase con que se pidió (`<meta name="descripcion">`), o null. */
  descripcion: string | null
  /** Por qué apuesta, si es una de una tanda de opciones (`<meta name="apuesta">`, DI-I5), o null. */
  apuesta: string | null
}

/** Otra dirección (DS-5, DI-I4): un `tokens.css` entero con otros valores, que se prueba sobre todas las maquetas. */
export interface DireccionVista {
  /** Relativo a `docs/diseno/`: `direcciones/azul-apagado.css`. */
  archivo: string
  /** El nombre del archivo, sin `.css`: `azul-apagado`. Va en la base de las miniaturas (`maqueta://<id>/~<nombre>/`). */
  nombre: string
  /** Su frase: el comentario con que empieza, o null. */
  descripcion: string | null
  /** Cambia cuando cambia el archivo: las miniaturas que la usan se recargan. */
  huella: string
  /** El texto, para ponerla sobre la maqueta grande (`insertCSS`). */
  css: string
  /** Lo que no coincide con `tokens.css` («le faltan --borde»), o null. Así no se puede elegir. */
  problema: string | null
}

/** Algo en la papelera de Diseño (T-260): sale de `docs/diseno/`, se recupera durante un mes y después se borra solo. */
export interface EnPapelera {
  id: string
  /** Una maqueta de antes, una versión que no se eligió o una dirección. */
  tipo: 'maqueta' | 'version' | 'direccion'
  /** De dónde salió, relativo a `docs/diseno/`. */
  archivo: string
  nombre: string
  /** La frase con que se pidió (una versión, una dirección), o null. */
  frase: string | null
  /** Cuándo entró (ISO). */
  fecha: string
  /** Cuándo se borra sola (ISO). */
  seBorraEl: string
  /** Los días que le quedan. */
  dias: number
  /** Entró sola: nadie la abrió en 30 días (D-353). */
  sola?: boolean
}

export interface GrupoMaquetas {
  seccion: string
  maquetas: MaquetaVista[]
}

export type GrupoToken =
  | 'colores'
  | 'letra'
  | 'estilos'
  | 'tamanos'
  | 'espacios'
  | 'medidas'
  | 'sombras'
  | 'otras'

export interface TokenVista {
  nombre: string
  valor: string
  grupo: GrupoToken
  /** Para qué se usa (el comentario del token en `tokens.css`, D-114), o null. */
  uso: string | null
  /** Solo en los estilos de texto (T-61): el atajo `font` con los `var(--…)` resueltos, o null si no se entiende. */
  muestra?: string | null
}

/** La ficha de una pieza: el comentario que la encabeza en `piezas.css` (T-62, D-117). */
export interface FichaVista {
  codigo: string | null
  nombre: string
  grupo: string | null
  paraQue: string
  estados: string[]
  /** Los tokens de sus reglas; `existe` es false si `tokens.css` no lo tiene. */
  tokens: { nombre: string; existe: boolean }[]
}

export interface SistemaDiseno {
  tokens: TokenVista[]
  /** Las fichas de `piezas.css`, en su orden; vacío si no tiene. */
  fichas: FichaVista[]
  /** Las líneas de `tokens.css` que no se entienden (DS-13: el recuadro de error), o qué falta. */
  errores: { linea: number | null; texto: string }[]
  /** La maqueta de piezas (`piezas.html`), o null si todavía no está dibujada. */
  piezas: MaquetaVista | null
}

export type VistaDiseno =
  | {
      tipo: 'sin-diseno'
      /** Si el proyecto ya tiene código: el pedido dibuja la app de hoy; si no, sale de `04-ux.md` (DS-1). */
      conCodigo: boolean
    }
  | {
      tipo: 'diseno'
      /** La base de las miniaturas: `maqueta://<id>/`. */
      base: string
      /** La carpeta como dirección `file:` (con `/` al final), para la grande. */
      carpeta: string
      grupos: GrupoMaquetas[]
      sistema: SistemaDiseno
      /** Lo que está mal en el índice (sin tabla, columnas que faltan), o null. */
      problemaIndice: string | null
      /** Las direcciones guardadas en `direcciones/`, en orden. */
      direcciones: DireccionVista[]
      /** Lo que está en la papelera de Diseño (T-260), lo más nuevo primero. */
      papelera: EnPapelera[]
    }

/**
 * Los pedidos a la IA de la sección, que quedan citados en la conversación (D-196): empezar el diseño, tres opciones de
 * una maqueta (y Otras tres), Más como esta (a partir de una versión), Mezclar dos (la de hoy o versiones) o una
 * dirección nueva (DI-I5, D-363).
 */
export type PedidoDiseno =
  | 'empezar'
  | { tipo: 'opciones'; maqueta: string }
  | { tipo: 'mas-como'; maqueta: string; version: string }
  | { tipo: 'mezclar'; maqueta: string; dos: [string, string] }
  | { tipo: 'direccion' }

/** El evento del puente: cambió algo de `docs/diseno/` de un proyecto. */
export interface CambioDiseno {
  ruta: string
  /** Relativos a `docs/diseno/`. */
  archivos: string[]
}
