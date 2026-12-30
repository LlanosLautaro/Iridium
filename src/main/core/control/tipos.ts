// Lo que lee el control y lo que devuelve (frente Orden, OR-2; `modulos/orden/diseno-tecnico.md` › El control).
import { conHitos, tipoDeFicha } from '../../../compartido/tipos-proyecto'

export interface ArchivoLeido {
  /** Relativa al proyecto, con `/`: `docs/estado.md`. */
  ruta: string
  texto: string
}

export interface ArchivosControl {
  /** `docs/estado.md` primero y después los `docs/modulos/<m>/estado.md`. */
  estados: ArchivoLeido[]
  /** `docs/trabajo.md`, o null si no existe. */
  trabajo: string | null
  /** El texto de cada `docs/respuestas/Q-n.md`, por código (`Q-7`). */
  respuestas: ReadonlyMap<string, string>
  /** Todos los `docs/**\/*.md` (para los dibujos en texto). */
  documentos: ArchivoLeido[]
  /** Los frentes que existen: la carpeta y el nombre de cada módulo, y los de la tabla «Módulos» sin carpeta todavía. */
  frentes: readonly { carpeta: string; nombre: string }[]
  /** `docs/diseno/` (frente Diseño, D-105), o null/ausente si el proyecto no lo tiene. */
  diseno?: ArchivosDiseno | null
  /** `novedades.md` del framework, solo en el repo que lo trae (T-64); null/ausente en los demás. */
  novedades?: string | null
  /** La biblioteca de Iridium (D-228), solo en el repo que la trae; null/ausente en los demás. */
  biblioteca?: { entradas: ArchivoLeido[]; archivos?: ArchivoLeido[] } | null
  /** `.proyecto.json`, la ficha (D-221: su `tipo`); null/ausente si no hay. */
  ficha?: string | null
  /** Las fichas de `.iridium/plugins/*\/plugin.json` (frente Plugins); texto null si la carpeta no la tiene. */
  plugins?: readonly {
    carpeta: string
    texto: string | null
    /** Si tiene `plugin.js` y cuál es su parte de fondo (D-373); sin el dato, no se revisa. */
    conCodigo?: boolean
    fondo?: 'fondo.js' | 'fondo.mjs' | null
    /** Si su código recibe qué mostrar, `$.al('ver', …)` (T-369); sin el dato, no se revisa. */
    recibeVer?: boolean
  }[]
  /**
   * `.iridium/apk/` (frente Android, T-236): `apk.json` (null si falta) y los nombres de lo que hay en la carpeta; null
   * o ausente si el proyecto no la tiene.
   */
  apk?: { texto: string | null; archivos: readonly string[] } | null
  /** Los archivos de `docs/evidencia/` (los informes del evaluador aparte y sus capturas, D-341), relativos a `docs/`. */
  evidencia?: ReadonlySet<string>
  /** Las imágenes que citan las preguntas por su ruta y no están en el proyecto (T-352), como están escritas. */
  imagenesQueFaltan?: ReadonlySet<string>
  /**
   * Solo en una copia en paralelo (Q-465): su frente, la rama del proyecto de la que salió y lo que cambió desde que salió del proyecto (rutas relativas,
   * con `/`). Ahí no se tocan los comentarios de la Revisión, las respuestas ni el `estado.md` general.
   */
  copia?: { frente: string; base: string; cambiados: readonly string[] } | null
}

export interface ArchivosDiseno {
  /** Los `.html`, `.css`, `.js` y `.md` de `docs/diseno/`, con la ruta relativa a esa carpeta: `pantallas/bandeja.html`. */
  textos: ArchivoLeido[]
  /** Todos los archivos de `docs/diseno/` (también imágenes y letras), relativos a esa carpeta. */
  existentes: ReadonlySet<string>
}

export interface Aviso {
  /** La regla que lo encontró (`preguntas`, `respuestas`…). */
  regla: string
  archivo: string
  /** Desde 1; null si es del archivo entero. */
  linea: number | null
  /** Qué arreglar, en una línea, para la IA. */
  texto: string
}

export type Regla = (archivos: ArchivosControl) => Aviso[]

/** Un espacio (D-395) y un juego (D-403) no tienen hitos: las reglas de hitos no les tocan. */
export const sinHitos = (a: ArchivosControl): boolean => !conHitos(tipoDeFicha(a.ficha))

export function sinAcentos(t: string): string {
  return t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}
