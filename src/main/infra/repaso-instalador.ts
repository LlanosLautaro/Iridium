// El repaso de privacidad de un instalador por dentro (T-182, D-295): lo abre con 7-Zip en una carpeta temporal sin
// instalarlo, lee `resources/app.asar` con `@electron/asar` y le pasa a `core/repaso.ts` cada archivo con su marca:
// lo propio frena y lo de terceros solo avisa. Los nombres de los otros proyectos que aparecen en lo de terceros son
// palabras comunes y no se buscan (S-12). Nunca guarda ni devuelve lo encontrado; la temporal se borra al terminar.
// El instalador es el de electron-builder (NSIS con la app en un 7z adentro); también sirve un 7z suelto.
import { execFile } from 'node:child_process'
import { mkdtemp, open, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import asar from '@electron/asar'
import {
  type Hallazgo,
  origenEnElApk,
  origenEnLaApp,
  type Privado,
  proyectosDistintivos,
  type Regla,
  reglasDeRepaso,
  repasar,
  repasarNombres,
  textoDeBytes,
  tramos,
} from '../core/repaso'
import { borrarTodo } from './fs-sin-asar'

/** Lo más que se saca de un instalador (desarmado): el de Iridium pesa 1,25 GB. Más es raro o es una trampa. */
export const TOPE_DESARMADO = 4 * 1024 ** 3
/** Lo más de archivos que se aceptan adentro (el de Iridium trae unos 230, y su `app.asar` unos 1200). */
export const TOPE_ARCHIVOS = 50_000
/** Lo que espera 7-Zip para listar o sacar todo. */
const TIEMPO_7ZIP_MS = 5 * 60_000

export interface RepasoDeInstalador {
  hallazgos: Hallazgo[]
  /** Cuántos archivos se repasaron (los del instalador y los de adentro de `app.asar`). */
  archivos: number
  /** Cuántos de esos son propios (los que frenan). */
  propios: number
}

export class ErrorDeInstalador extends Error {
  constructor(
    readonly motivo: 'sin-7zip' | 'no-se-abre' | 'sin-app' | 'muy-grande' | 'ruta-rara',
    mensaje: string,
  ) {
    super(mensaje)
  }
}

/** Dónde está el 7-Zip: en la app armada, en sus recursos; sin armar, en `out/tienda/` (`tools/armar-tienda.mjs`). */
export function rutaDelSieteZip(o: { armada: boolean; recursos: string; app: string }): string {
  return o.armada ? join(o.recursos, 'tienda', '7za.exe') : join(o.app, 'out', 'tienda', '7za.exe')
}

function sieteZip(exe: string, args: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      exe,
      [...args, '-sccUTF-8', '-bd'],
      { encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024, timeout: TIEMPO_7ZIP_MS },
      (error, salida) => {
        // 7-Zip: 0 bien, 1 bien con avisos (en un instalador, «hay datos después del final»: es el resto del NSIS).
        const codigo: unknown = error?.code
        if (!error || codigo === 1) resolve(salida)
        else if (codigo === 'ENOENT') reject(new ErrorDeInstalador('sin-7zip', 'Falta el 7-Zip de Iridium'))
        else reject(new ErrorDeInstalador('no-se-abre', 'El instalador no se pudo abrir'))
      },
    )
  })
}

interface Entrada {
  ruta: string
  carpeta: boolean
  tamano: number
}

/** Lo que dice `7za l -slt`: un bloque por archivo, después de la línea de guiones. */
export function leerLista(salida: string): { tipo: string; entradas: Entrada[] } {
  const [cabeza = '', cuerpo = ''] = salida.split(/^-{10}\s*$/m)
  const tipo = /^Type = (.+)$/m.exec(cabeza)?.[1]?.trim() ?? ''
  const entradas: Entrada[] = []
  for (const bloque of cuerpo.split(/\r?\n\r?\n/)) {
    const ruta = /^Path = (.+)$/m.exec(bloque)?.[1]?.trim()
    if (!ruta) continue
    entradas.push({
      ruta: ruta.replace(/\\/g, '/'),
      carpeta: /^Attributes = \S*D/m.test(bloque) || /^Folder = \+/m.test(bloque),
      tamano: Number(/^Size = (\d+)$/m.exec(bloque)?.[1] ?? 0),
    })
  }
  return { tipo, entradas }
}

/** Una ruta de adentro que no puede salirse de la temporal: sin `..`, sin unidad y sin empezar en la raíz. */
export function rutaSegura(ruta: string): boolean {
  const r = ruta.replace(/\\/g, '/')
  return r !== '' && !r.startsWith('/') && !/^[A-Za-z]:/.test(r) && !r.split('/').includes('..')
}

/**
 * Lo que se busca, con los nombres de otros proyectos que todavía valen: cada vez que lo de terceros nombra uno, ese
 * deja de buscarse (es una palabra común) y las reglas se rehacen.
 */
class Busqueda {
  private nombres: string[]
  /** Todas las reglas (para lo propio). */
  reglas: Regla[] = []
  /** Sin la de proyectos (para lo de terceros: ahí un nombre deja de buscarse antes de poder encontrarse). */
  reglasDeTerceros: Regla[] = []
  constructor(
    private privado: Omit<Privado, 'proyectos'>,
    proyectos: string[],
  ) {
    this.nombres = proyectosDistintivos(proyectos, '')
    this.rehacer()
  }
  private rehacer() {
    this.reglas = reglasDeRepaso({ ...this.privado, proyectos: this.nombres })
    this.reglasDeTerceros = this.reglas.filter((r) => r.tipo !== 'proyecto')
  }
  /**
   * Saca los nombres que aparecen en un texto de terceros. Con la regla de proyectos (una sola pasada por el texto,
   * no una por nombre: lo de terceros de una app armada pesa más de 1 GB).
   */
  comunes(texto: string) {
    const regla = this.reglas.find((r) => r.tipo === 'proyecto')
    if (!regla) return
    const vistos = new Set([...texto.matchAll(regla.re)].map((m) => m[0].toLocaleLowerCase()))
    if (!vistos.size) return
    this.nombres = this.nombres.filter((n) => !vistos.has(n.toLocaleLowerCase()))
    this.rehacer()
  }
}

const respirar = () => new Promise<void>((r) => setImmediate(r))

/** Lee un archivo en tramos (uno grande no entra entero en memoria) y da el texto de cada tramo, UTF-8 y UTF-16. */
async function* textosDelArchivo(ruta: string): AsyncGenerator<string> {
  const archivo = await open(ruta, 'r')
  try {
    const { size } = await archivo.stat()
    for (const { desde, hasta } of tramos(size)) {
      const bytes = Buffer.alloc(hasta - desde)
      await archivo.read(bytes, 0, bytes.length, desde)
      yield textoDeBytes(bytes)
    }
  } finally {
    await archivo.close()
  }
}

async function archivosDe(carpeta: string, rel = ''): Promise<string[]> {
  const r: string[] = []
  for (const d of await readdir(join(carpeta, rel), { withFileTypes: true })) {
    const sub = rel ? `${rel}/${d.name}` : d.name
    if (d.isDirectory()) r.push(...(await archivosDe(carpeta, sub)))
    else if (d.isFile()) r.push(sub)
  }
  return r
}

/**
 * Repasa un instalador por dentro. `privado` es lo que se busca (sin los proyectos) y `proyectos`, los nombres de los
 * otros proyectos sin filtrar: los que aparecen en lo de terceros del mismo instalador no se buscan.
 */
export async function repasarInstalador(o: {
  instalador: string
  sieteZip: string
  privado: Omit<Privado, 'proyectos'>
  proyectos: string[]
  /** Dónde crear la temporal (si no, la de Windows). */
  temporal?: string
}): Promise<RepasoDeInstalador> {
  const { tipo, entradas } = leerLista(await sieteZip(o.sieteZip, ['l', '-slt', o.instalador]))
  if (tipo !== '7z')
    throw new ErrorDeInstalador('no-se-abre', 'No es un instalador armado con electron-builder')
  if (!entradas.some((e) => !e.carpeta && /^resources\/app\.asar$/i.test(e.ruta)))
    throw new ErrorDeInstalador('sin-app', 'El instalador no trae resources/app.asar')
  if (entradas.length > TOPE_ARCHIVOS || entradas.reduce((t, e) => t + e.tamano, 0) > TOPE_DESARMADO)
    throw new ErrorDeInstalador('muy-grande', 'El instalador es demasiado grande para repasarlo')
  if (!entradas.every((e) => rutaSegura(e.ruta)))
    throw new ErrorDeInstalador(
      'ruta-rara',
      'El instalador trae un archivo con una ruta que sale de su carpeta',
    )

  const busqueda = new Busqueda(o.privado, o.proyectos)
  const hallazgos: Hallazgo[] = []
  let archivos = 0
  let propios = 0
  const tmp = await mkdtemp(join(o.temporal ?? tmpdir(), 'iridium-repaso-'))
  try {
    await sieteZip(o.sieteZip, ['x', o.instalador, `-o${tmp}`, '-y'])
    const sueltos = (await archivosDe(tmp)).map((ruta) => ({ ruta, origen: origenEnLaApp(ruta) }))
    const asarRel = sueltos.find((s) => /^resources\/app\.asar$/i.test(s.ruta))
    const archivoAsar = join(tmp, 'resources', 'app.asar')
    // Lo de adentro de app.asar: lo de `node_modules/` es de terceros.
    const deAsar: { ruta: string; origen: 'propio' | 'terceros'; leer: () => Buffer }[] = []
    for (const f of asar.listPackage(archivoAsar, { isPack: false })) {
      // `@electron/asar` busca con el separador de la PC; se muestra con `/`.
      const rel = f.replace(/^[\\/]+/, '')
      const ruta = `resources/app.asar/${rel.replace(/\\/g, '/')}`
      let st: ReturnType<typeof asar.statFile> | undefined
      try {
        st = asar.statFile(archivoAsar, rel, false)
      } catch {
        continue
      }
      // Lo desempacado ya está suelto en `app.asar.unpacked/`; los enlaces y las carpetas no tienen texto.
      if (!st || 'files' in st || 'link' in st || ('unpacked' in st && st.unpacked)) continue
      deAsar.push({
        ruta,
        origen: origenEnLaApp(ruta),
        leer: () => asar.extractFile(archivoAsar, rel),
      })
    }
    const todos = [...sueltos.filter((s) => s !== asarRel).map((s) => ({ ...s, leer: undefined })), ...deAsar]
    hallazgos.push(...repasarNombres(todos.map((t) => ({ archivo: t.ruta, frena: t.origen === 'propio' }))))

    // Primero lo de terceros: avisa y, de paso, dice qué nombres de proyectos son palabras comunes.
    const repasarUno = async (t: (typeof todos)[number], frena: boolean) => {
      archivos++
      if (frena) propios++
      const textos = t.leer ? [textoDeBytes(t.leer())] : textosDelArchivo(join(tmp, ...t.ruta.split('/')))
      for await (const texto of textos) {
        if (!frena) busqueda.comunes(texto)
        hallazgos.push(
          ...repasar(
            [{ archivo: t.ruta, texto, frena }],
            frena ? busqueda.reglas : busqueda.reglasDeTerceros,
          ),
        )
      }
      if (archivos % 50 === 0) await respirar()
    }
    for (const t of todos) if (t.origen === 'terceros') await repasarUno(t, false)
    for (const t of todos) if (t.origen === 'propio') await repasarUno(t, true)
  } finally {
    await borrarTodo(tmp).catch(() => undefined)
  }
  return { hallazgos: juntar(hallazgos), archivos, propios }
}

/**
 * Repasa un APK por dentro (D-338 › Lo que se sube): es un zip que 7-Zip abre. Lo propio (`res/`, el manifiesto, lo
 * que no es código de `assets/`) frena; en el código (`classes*.dex` y el `.js` de `assets/`), las rutas, el correo y
 * las claves frenan y los nombres de proyectos solo avisan (va empaquetado con sus bibliotecas); lo demás es de terceros
 * y avisa. Un APK sin
 * `AndroidManifest.xml` o que no abre no se repasa.
 */
export async function repasarApk(o: {
  apk: string
  sieteZip: string
  privado: Omit<Privado, 'proyectos'>
  proyectos: string[]
  temporal?: string
}): Promise<RepasoDeInstalador> {
  const { tipo, entradas } = leerLista(await sieteZip(o.sieteZip, ['l', '-slt', o.apk]))
  if (tipo !== 'zip') throw new ErrorDeInstalador('no-se-abre', 'El APK no se pudo abrir')
  if (!entradas.some((e) => !e.carpeta && e.ruta === 'AndroidManifest.xml'))
    throw new ErrorDeInstalador('sin-app', 'El APK no trae AndroidManifest.xml')
  if (entradas.length > TOPE_ARCHIVOS || entradas.reduce((t, e) => t + e.tamano, 0) > TOPE_DESARMADO)
    throw new ErrorDeInstalador('muy-grande', 'El APK es demasiado grande para repasarlo')
  if (!entradas.every((e) => rutaSegura(e.ruta)))
    throw new ErrorDeInstalador('ruta-rara', 'El APK trae un archivo con una ruta que sale de su carpeta')

  const busqueda = new Busqueda(o.privado, o.proyectos)
  const hallazgos: Hallazgo[] = []
  let archivos = 0
  let propios = 0
  const tmp = await mkdtemp(join(o.temporal ?? tmpdir(), 'iridium-repaso-apk-'))
  try {
    await sieteZip(o.sieteZip, ['x', o.apk, `-o${tmp}`, '-y'])
    const todos = (await archivosDe(tmp)).map((ruta) => ({ ruta, origen: origenEnElApk(ruta) }))
    hallazgos.push(...repasarNombres(todos.map((t) => ({ archivo: t.ruta, frena: t.origen === 'propio' }))))
    const repasarUno = async (t: (typeof todos)[number]) => {
      archivos++
      if (t.origen === 'propio') propios++
      for await (const texto of textosDelArchivo(join(tmp, ...t.ruta.split('/')))) {
        if (t.origen === 'terceros') {
          busqueda.comunes(texto)
          hallazgos.push(...repasar([{ archivo: t.ruta, texto, frena: false }], busqueda.reglasDeTerceros))
        } else if (t.origen === 'propio') {
          hallazgos.push(...repasar([{ archivo: t.ruta, texto, frena: true }], busqueda.reglas))
        } else {
          // El código (con sus bibliotecas adentro): lo de la PC frena; un nombre de proyecto avisa.
          hallazgos.push(
            ...repasar([{ archivo: t.ruta, texto, frena: true }], busqueda.reglasDeTerceros),
            ...repasar(
              [{ archivo: t.ruta, texto, frena: false }],
              busqueda.reglas.filter((r) => r.tipo === 'proyecto'),
            ),
          )
        }
      }
      if (archivos % 50 === 0) await respirar()
    }
    // Primero lo de terceros: dice qué nombres de proyectos son palabras comunes.
    for (const t of todos) if (t.origen === 'terceros') await repasarUno(t)
    for (const t of todos) if (t.origen !== 'terceros') await repasarUno(t)
  } finally {
    await borrarTodo(tmp).catch(() => undefined)
  }
  return { hallazgos: juntar(hallazgos), archivos, propios }
}

/** Un archivo leído en tramos da un hallazgo por tramo: se juntan por tipo, archivo y si frena. */
function juntar(hallazgos: Hallazgo[]): Hallazgo[] {
  const m = new Map<string, Hallazgo>()
  for (const h of hallazgos) {
    const clave = `${h.tipo}\0${h.archivo}\0${h.frena}`
    const ya = m.get(clave)
    if (ya) ya.veces += h.veces
    else m.set(clave, { ...h })
  }
  return [...m.values()].sort((a, b) => Number(b.frena) - Number(a.frena) || b.veces - a.veces)
}
