// El repaso de privacidad (D-082, T-205): busca en lo que sale de la PC (lo armado de Iridium, sus notas de versión y,
// con la Tienda, lo de cualquier app) lo que no tiene que salir: la carpeta de proyectos, la carpeta del usuario, su
// correo, los nombres de sus otros proyectos y formas de clave. Puro: lo que se busca lo arma quien llama
// (`tools/repaso.ts`) y no sale de la PC. El resultado nunca lleva el texto encontrado, solo el tipo, el archivo y
// cuántas veces (`modulos/tienda/diseno-tecnico.md` › El repaso de privacidad).

export type TipoDeHallazgo =
  | 'carpeta-proyectos'
  | 'carpeta-usuario'
  | 'otra-carpeta-usuario'
  | 'correo'
  | 'proyecto'
  | 'clave'

export interface Regla {
  tipo: TipoDeHallazgo
  re: RegExp
  /** Si no, solo avisa (una ruta de usuario que no es la tuya puede ser de un ejemplo). */
  frena: boolean
}

export interface Hallazgo {
  tipo: TipoDeHallazgo
  archivo: string
  veces: number
  frena: boolean
}

/** Lo que se repasa: un archivo (o las notas de versión) y su texto. Con `frena: false`, lo que encuentra solo avisa. */
export interface TextoARepasar {
  archivo: string
  texto: string
  frena?: boolean
}

export interface Privado {
  /** La carpeta de proyectos, absoluta. */
  carpetaProyectos?: string
  /** El nombre de usuario de Windows. */
  usuario?: string
  /** El correo de git. */
  correo?: string
  /** Los nombres de los otros proyectos, ya sin las palabras comunes (`proyectosDistintivos`). */
  proyectos: string[]
}

/** Lo que dice cada tipo, para mostrarlo sin el texto encontrado. */
export const NOMBRE_DEL_TIPO: Record<TipoDeHallazgo, string> = {
  'carpeta-proyectos': 'la carpeta de proyectos',
  'carpeta-usuario': 'la carpeta de tu usuario',
  'otra-carpeta-usuario': 'la carpeta de otro usuario',
  correo: 'tu correo',
  proyecto: 'el nombre de otro proyecto',
  clave: 'una clave',
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Una ruta escrita con `\`, con `/` o con `\\` (como queda dentro de un texto de JavaScript o JSON). */
function rutaEnTodasSusFormas(ruta: string): string {
  const partes = ruta
    .replace(/[\\/]+$/, '')
    .split(/[\\/]+/)
    .map(esc)
  return partes.join('(?:\\\\\\\\|\\\\|/)')
}

/** Las palabras que cortan un nombre: letras y números de cualquier idioma, para que «Alfa» no esté en «Alfabeto». */
const borde = (s: string) => `(?<![\\p{L}\\p{N}_])${s}(?![\\p{L}\\p{N}_])`

export function reglasDeRepaso(p: Privado): Regla[] {
  const reglas: Regla[] = []
  if (p.carpetaProyectos)
    reglas.push({
      tipo: 'carpeta-proyectos',
      re: new RegExp(rutaEnTodasSusFormas(p.carpetaProyectos), 'giu'),
      frena: true,
    })
  if (p.usuario)
    reglas.push({
      tipo: 'carpeta-usuario',
      re: new RegExp(
        `[A-Za-z]:(?:\\\\\\\\|\\\\|/)Users(?:\\\\\\\\|\\\\|/)${esc(p.usuario)}(?![\\p{L}\\p{N}_])`,
        'giu',
      ),
      frena: true,
    })
  // La de otro usuario (no la tuya, que ya frena, ni las de ejemplo).
  const comunes = [
    'Public',
    'Default',
    'runneradmin',
    'USERNAME',
    'username',
    'name',
    'user',
    ...(p.usuario ? [esc(p.usuario)] : []),
  ]
  reglas.push({
    tipo: 'otra-carpeta-usuario',
    re: new RegExp(
      `[A-Za-z]:(?:\\\\\\\\|\\\\|/)Users(?:\\\\\\\\|\\\\|/)(?!(?:${comunes.join('|')})(?![A-Za-z0-9._-]))[A-Za-z0-9][A-Za-z0-9._-]+`,
      'gi',
    ),
    frena: false,
  })
  if (p.correo) reglas.push({ tipo: 'correo', re: new RegExp(esc(p.correo), 'gi'), frena: true })
  const proyectos = [...new Set(p.proyectos)].sort((a, b) => b.length - a.length)
  if (proyectos.length)
    reglas.push({
      tipo: 'proyecto',
      re: new RegExp(borde(`(?:${proyectos.map(esc).join('|')})`), 'giu'),
      frena: true,
    })
  reglas.push({
    tipo: 'clave',
    re: /\b(?:ghp_[A-Za-z0-9]{36}|gho_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{60,}|sk-ant-[A-Za-z0-9_-]{32,}|sk-[A-Za-z0-9_-]{32,}|AKIA[0-9A-Z]{16})\b|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----\s*[A-Za-z0-9+/=]{20}/g,
    frena: true,
  })
  return reglas
}

/** Lo que encuentra, ordenado por lo que frena primero y después por cuántas veces. Sin el texto encontrado. */
export function repasar(textos: TextoARepasar[], reglas: Regla[]): Hallazgo[] {
  const hallazgos: Hallazgo[] = []
  for (const { archivo, texto, frena = true } of textos)
    for (const r of reglas) {
      const veces = texto.match(r.re)?.length ?? 0
      if (veces) hallazgos.push({ tipo: r.tipo, archivo, veces, frena: frena && r.frena })
    }
  return hallazgos.sort((a, b) => Number(b.frena) - Number(a.frena) || b.veces - a.veces)
}

/**
 * Los nombres de proyectos que vale la pena buscar: de 4 letras o más y que no aparecen en lo de terceros (el código
 * de las dependencias): ahí son palabras comunes («Scripts», «Tests») y buscarlos frenaría por cualquier cosa (S-12).
 */
export function proyectosDistintivos(nombres: string[], terceros: string): string[] {
  return [...new Set(nombres.map((n) => n.trim()))].filter(
    (n) => n.length >= 4 && !new RegExp(borde(esc(n)), 'iu').test(terceros),
  )
}

/** Cambia el nombre de otro proyecto por «otro proyecto» (los mensajes de commit que lleva lo armado, T-205). */
export function taparProyectos(texto: string, proyectos: string[]): string {
  const regla = reglasDeRepaso({ proyectos }).find((r) => r.tipo === 'proyecto')
  return regla ? texto.replace(regla.re, 'otro proyecto') : texto
}

/** «el nombre de otro proyecto, 2 veces, en `out/main/index.js`»: lo que se muestra de un hallazgo. */
export function describirHallazgo(h: Hallazgo): string {
  return `${NOMBRE_DEL_TIPO[h.tipo]}, ${h.veces === 1 ? 'una vez' : `${h.veces} veces`}, en ${h.archivo}`
}
