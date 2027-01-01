// Las copias de En paralelo (parte 3: T-157, D-254 › 1, 5 y 9): cada frente que trabaja en paralelo lo hace en un
// `git worktree` del proyecto, en los datos de Iridium, con su rama `paralelo/<frente>`. Acá: crearla, juntarla con
// el proyecto, terminarla o descartarla, y `copias.json`. Juntar nunca deja la carpeta del proyecto a medias: lo
// que puede chocar se junta en la copia (trae lo del proyecto) y el proyecto solo avanza (`--ff-only`).
// Nunca pasa por una consola: los argumentos van tal cual.
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, isAbsolute, join, resolve } from 'node:path'
import { type FichaPapelera, ignoradasDeEstado, sinGitDeEstado } from '../core/papelera'
import {
  type Copia,
  conFinalDeLinea,
  type DatosCopias,
  escribirCopias,
  finalMasUsado,
  LARGO_MARCA,
  leerCopias,
  nombreSeguro,
  partirChoques,
  ramaDeCopia,
  repetidosNuevos,
  rutasDeEstado,
  SIN_COPIAS,
  separarTramo,
} from '../core/paralelo'
import { escribirAtomico, leerDatos } from './escritura'
import { borrarTodo } from './fs-sin-asar'
import { idDeCuenta, normalizarRuta } from './numeros'
import { guardarEnPapelera, type OpcionesPapelera } from './papelera'
import { execFileAparte } from './programas-aparte'

export const ARCHIVO_COPIAS = 'copias.json'
/** Los documentos que se juntan sumando (D-248): cada IA agrega al final, nunca pisa lo de la otra. */
export const SE_JUNTAN_SUMANDO = ['docs/decisiones.md', 'docs/trabajo.md']

interface Salida {
  codigo: number
  texto: string
  error: string
}

export class SinGit extends Error {}

/** Corre `git` en la carpeta; no falla por un código distinto de 0. */
function correr(carpeta: string, args: string[]): Promise<Salida> {
  return new Promise((listo, fallo) => {
    execFileAparte(
      'git',
      ['-c', 'core.quotepath=off', '-c', 'color.ui=never', '--no-pager', ...args],
      {
        cwd: carpeta,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
        windowsHide: true,
        timeout: 120_000,
        env: {
          ...process.env,
          LC_ALL: 'C',
          LANGUAGE: 'C',
          GIT_TERMINAL_PROMPT: '0',
          GIT_MERGE_AUTOEDIT: 'no',
          GIT_EDITOR: 'true',
        },
      },
      (e, texto, error) => {
        if (!e) return listo({ codigo: 0, texto, error })
        const codigo = (e as NodeJS.ErrnoException).code
        if (codigo === 'ENOENT') return fallo(new SinGit('git no está instalado'))
        listo({ codigo: typeof codigo === 'number' ? codigo : -1, texto, error: error || e.message })
      },
    )
  })
}

async function texto(carpeta: string, args: string[]): Promise<string | null> {
  const r = await correr(carpeta, args)
  return r.codigo === 0 ? r.texto.trim() : null
}

const primeraLinea = (s: string) => s.trim().split(/\r?\n/)[0] ?? ''

// ── copias.json ──────────────────────────────────────────────────────────────────────────────────────────────────

export async function leerArchivoCopias(datos: string): Promise<DatosCopias> {
  return (await leerDatos(join(datos, ARCHIVO_COPIAS), leerCopias)) ?? structuredClone(SIN_COPIAS)
}

export async function guardarCopias(datos: string, d: DatosCopias): Promise<void> {
  await mkdir(datos, { recursive: true })
  await escribirAtomico(join(datos, ARCHIVO_COPIAS), escribirCopias(d))
}

/** Si dos rutas son la misma carpeta. */
export function mismaRuta(a: string, b: string): boolean {
  return normalizarRuta(a) === normalizarRuta(b)
}

/** De qué proyecto es una carpeta: el de la copia que la tiene, o null si no es una copia (D-254 › 2). */
export function deQuien(d: DatosCopias, ruta: string): Copia | null {
  return d.copias.find((c) => mismaRuta(c.carpeta, ruta)) ?? null
}

/**
 * Lo que cambió la copia desde que salió de la base (Q-465): lo commiteado (`base...HEAD`, sin lo que trajo del
 * proyecto) y lo que tiene sin commit. Sin git, nada.
 */
export async function cambiadosEnLaCopia(c: Copia): Promise<string[]> {
  const [hechos, sueltos] = await Promise.all([
    texto(c.carpeta, ['diff', '--name-only', `${c.base}...HEAD`]),
    sinGuardar(c.carpeta),
  ])
  const todos = [...(hechos ? hechos.split(/\r?\n/) : []), ...(sueltos ?? [])]
  return [...new Set(todos.map((r) => r.trim().replaceAll('\\', '/')).filter(Boolean))]
}

/**
 * Lo que el proyecto ganó de código y la copia todavía no tiene, si ella también trae código sin juntar (D-415): dos
 * cambios que git une bien pueden no andar juntos, así que se prueban antes de entrar. Solo documentos no cuentan.
 */
export async function faltaProbar(c: Copia): Promise<string[]> {
  const deCodigo = async (rango: string) =>
    ((await texto(c.carpeta, ['diff', '--name-only', rango])) ?? '')
      .split(/\r?\n/)
      .filter((r) => r && !/^"?docs\//.test(r) && !/\.md"?$/i.test(r))
  const nuevos = await deCodigo(`HEAD...${c.base}`)
  return nuevos.length && (await deCodigo(`${c.base}...HEAD`)).length ? nuevos : []
}

// ── El proyecto ──────────────────────────────────────────────────────────────────────────────────────────────────

/** Las rutas con cambios sin commit del proyecto; null si no tiene git. */
export async function sinGuardar(proyecto: string): Promise<string[] | null> {
  const r = await correr(proyecto, ['status', '--porcelain', '--untracked-files=all'])
  return r.codigo === 0 ? rutasDeEstado(r.texto) : null
}

/** Lo que git ignora de una carpeta (los archivos, y las carpetas ignoradas enteras); null si git no lo puede decir. */
export async function ignoradas(carpeta: string): Promise<string[] | null> {
  const t = await estadoConIgnoradas(carpeta)
  return t === null ? null : ignoradasDeEstado(t)
}

/** Lo que git no tiene guardado de una carpeta: lo ignorado y lo que está sin commit; null si git no lo puede decir. */
export async function sinGit(carpeta: string): Promise<string[] | null> {
  const t = await estadoConIgnoradas(carpeta)
  return t === null ? null : sinGitDeEstado(t)
}

async function estadoConIgnoradas(carpeta: string): Promise<string | null> {
  const r = await correr(carpeta, [
    'status',
    '--porcelain',
    '-z',
    '--untracked-files=all',
    '--ignored=matching',
  ])
  return r.codigo === 0 ? r.texto : null
}

/** Las carpetas de las copias que git conoce del proyecto (`git worktree list`), sin la del proyecto. */
export async function copiasDeGit(proyecto: string): Promise<string[]> {
  const t = await texto(proyecto, ['worktree', 'list', '--porcelain'])
  if (!t) return []
  return t
    .split(/\r?\n/)
    .flatMap((l) => (l.startsWith('worktree ') ? [resolve(l.slice(9).trim())] : []))
    .filter((c) => !mismaRuta(c, proyecto))
}

/** La carpeta donde va la copia de un frente: `<datos>/copias/<proyecto>-<id>/<frente>`. */
export function carpetaDeCopia(datos: string, proyecto: string, frente: string): string {
  const id = idDeCuenta(proyecto).slice(0, 6)
  return join(datos, 'copias', `${nombreSeguro(basename(proyecto))}-${id}`, nombreSeguro(frente))
}

/** `merge=union` para los documentos que se juntan sumando, en `info/attributes` del repositorio común: vale para el proyecto y sus copias, sin commitear nada (D-254 › 5). */
async function sumarAtributos(proyecto: string): Promise<void> {
  const comun = await texto(proyecto, ['rev-parse', '--path-format=absolute', '--git-common-dir'])
  if (!comun) throw new Error('no se encontró el repositorio del proyecto')
  const archivo = join(isAbsolute(comun) ? comun : resolve(proyecto, comun), 'info', 'attributes')
  const actual = await readFile(archivo, 'utf8').catch(() => '')
  const faltan = SE_JUNTAN_SUMANDO.map((r) => `${r} merge=union`).filter(
    (l) => !actual.split(/\r?\n/).some((x) => x.trim() === l),
  )
  if (!faltan.length) return
  await mkdir(dirname(archivo), { recursive: true })
  const antes = actual && !actual.endsWith('\n') ? `${actual}\n` : actual
  await writeFile(archivo, `${antes}${faltan.join('\n')}\n`, 'utf8')
}

/**
 * Crea la copia de un frente: la rama `paralelo/<frente>` desde la rama actual del proyecto y su `git worktree` en los
 * datos de Iridium. Si algo falla, no deja nada a medias (ni carpeta ni rama) y tira con el motivo.
 */
export async function crearCopia(
  datos: string,
  proyecto: string,
  frente: string,
  ahora = Date.now(),
): Promise<Copia> {
  const base = await texto(proyecto, ['branch', '--show-current'])
  if (base === null) throw new Error('El proyecto no tiene git.')
  if (!base)
    throw new Error(
      'El proyecto no está en una rama (git está en un commit suelto): vuelve a una rama en Git.',
    )
  const rama = ramaDeCopia(frente)
  if (await texto(proyecto, ['rev-parse', '--verify', '--quiet', `refs/heads/${rama}`]))
    throw new Error(`Ya hay una rama ${rama} de una copia anterior: bórrala en Git o descarta esa copia.`)
  const carpeta = carpetaDeCopia(datos, proyecto, frente)
  if (existsSync(carpeta)) throw new Error(`Ya hay una carpeta en el lugar de la copia (${carpeta}).`)
  await mkdir(dirname(carpeta), { recursive: true })
  await sumarAtributos(proyecto)
  const r = await correr(proyecto, ['worktree', 'add', '-q', '-b', rama, carpeta, 'HEAD'])
  if (r.codigo !== 0) {
    await correr(proyecto, ['worktree', 'remove', '--force', carpeta])
    await correr(proyecto, ['worktree', 'prune'])
    await correr(proyecto, ['branch', '-D', rama])
    throw new Error(`No se pudo preparar la copia: ${primeraLinea(r.error)}`)
  }
  return { proyecto, frente, carpeta, rama, base, desde: ahora }
}

// ── Juntar (D-254 › 5) ───────────────────────────────────────────────────────────────────────────────────────────

export type Juntado =
  /** Nada nuevo en la copia: el proyecto ya tiene todo. */
  | { resultado: 'al-dia' }
  /** `hechos`: los commits de la copia que entraron al proyecto (solo al juntar con el proyecto, para Novedades). */
  | { resultado: 'juntado'; commits: number; hechos?: string[] }
  /** Las dos cambiaron lo mismo, o la unión dejaría códigos `repetidos` (T-385): no se tocó nada. */
  | { resultado: 'choca'; archivos: string[]; repetidos?: string[] }
  /** No se pudo ahora (cambios sin commit, otra rama, la copia ya no está): se prueba en la próxima vuelta. */
  | { resultado: 'espera'; motivo: string }

/** Los archivos que quedaron en choque en un merge a medias. */
async function archivosEnChoque(carpeta: string): Promise<string[]> {
  const t = await texto(carpeta, ['diff', '--name-only', '--diff-filter=U'])
  return (t ?? '').split(/\r?\n/).filter(Boolean)
}

/** Si quedó un merge sin terminar en esa carpeta, o archivos con el choque sin resolver. */
export async function mergeAMedias(carpeta: string): Promise<boolean> {
  if (await texto(carpeta, ['rev-parse', '-q', '--verify', 'MERGE_HEAD'])) return true
  return (await archivosEnChoque(carpeta)).length > 0
}

/**
 * El paso 1: la copia trae lo del proyecto (`git merge <base>`), con `decisiones.md` y `trabajo.md` sumando. Si choca,
 * lo deshace y devuelve los archivos; si la unión dejaría códigos repetidos, no empieza (T-385). Se hace también antes de cada turno de la IA de la copia.
 */
export async function traerALaCopia(c: Copia): Promise<Juntado> {
  if (!existsSync(c.carpeta)) return { resultado: 'espera', motivo: 'La copia ya no está' }
  if (aMedioBorrar(c.carpeta)) return { resultado: 'espera', motivo: 'La copia quedó a medio borrar' }
  const atras = await texto(c.carpeta, ['rev-list', '--count', `HEAD..${c.base}`])
  if (atras === null) return { resultado: 'espera', motivo: `No se encontró la rama ${c.base} del proyecto` }
  if (atras === '0') return { resultado: 'al-dia' }
  const marca = await marcaDeJuntar(c.carpeta)
  if (await mergeAMedias(c.carpeta)) {
    // El que está resolviendo su IA no se toca: deshacerlo le perdería lo resuelto. El de Iridium, sí: se cortó.
    if (!existsSync(marca)) return { resultado: 'espera', motivo: 'La copia tiene un merge a medio resolver' }
    await correr(c.carpeta, ['merge', '--abort'])
    await rm(marca, { force: true })
    return { resultado: 'espera', motivo: 'Se deshizo un merge que quedó cortado' }
  }
  await writeFile(marca, '')
  try {
    return await traerLaBase(c, atras)
  } finally {
    await rm(marca, { force: true })
  }
}

/** El archivo, dentro del git de la copia, que dice que el merge en marcha lo empezó Iridium. */
export async function marcaDeJuntar(carpeta: string): Promise<string> {
  const ruta =
    (await texto(carpeta, ['rev-parse', '--git-path', 'iridium-juntando'])) ?? '.git/iridium-juntando'
  return resolve(carpeta, ruta)
}

/** Un archivo como está guardado en un commit, sin pasar por los filtros de git; null si no está. */
async function guardadoEn(carpeta: string, commit: string, ruta: string): Promise<string | null> {
  const r = await correr(carpeta, ['cat-file', 'blob', `${commit}:${ruta}`])
  return r.codigo === 0 ? r.texto : null
}

interface Unido {
  ruta: string
  texto: string
  /** Si se puede escribir: uno que no es UTF-8 saldría cambiado, así que lo une git (lo repetido se ve igual). */
  escribible: boolean
  repetidos: string[]
}

/**
 * Cómo quedan, juntando la base, los documentos que se juntan sumando y cambiaron de los dos lados: unidos sin mirar el
 * final de línea, que queda como el del proyecto (T-385). No toca nada.
 * @param punta el commit de la base que se trae.
 */
async function unirSumando(c: Copia, punta: string): Promise<Unido[]> {
  const comun = await texto(c.carpeta, ['merge-base', 'HEAD', punta])
  if (!comun) return []
  const salen: Unido[] = []
  for (const ruta of SE_JUNTAN_SUMANDO) {
    const [antes, copia, proyecto] = await Promise.all(
      [comun, 'HEAD', punta].map((x) => guardadoEn(c.carpeta, x, ruta)),
    )
    if (copia == null || proyecto == null) continue
    if (copia === proyecto || copia === antes || proyecto === antes) continue
    const partes = [copia, antes ?? '', proyecto]
    const unido = await unir(c.carpeta, partes)
    if (unido === null) continue
    // Con `text` en los atributos, git lo guarda siempre con el de Unix: con otro quedaría como cambiado sin guardar.
    const siempreLf = / text: set$/m.test((await texto(c.carpeta, ['check-attr', 'text', '--', ruta])) ?? '')
    salen.push({
      ruta,
      texto: conFinalDeLinea(unido, siempreLf ? 'lf' : finalMasUsado(proyecto)),
      escribible: !partes.some((x) => x.includes('\uFFFD')),
      repetidos: repetidosNuevos(ruta, unido, [copia, proyecto]),
    })
  }
  return salen
}

/**
 * Une tres textos (lo de la copia, lo de antes, lo del proyecto) sumando, con final de línea de Unix; null si git no
 * puede. Cada ítem nuevo va entero (`separarTramo`).
 */
async function unir(carpeta: string, partes: readonly string[]): Promise<string | null> {
  const parejas = partes.map((p) => {
    const lf = conFinalDeLinea(p, 'lf')
    return lf && !lf.endsWith('\n') ? `${lf}\n` : lf
  })
  const conMarcas = await mergeFile(carpeta, parejas, ['--diff3', `--marker-size=${LARGO_MARCA}`])
  if (conMarcas === null) return null
  let unido = ''
  for (const t of partirChoques(conMarcas)) {
    if (typeof t === 'string') {
      unido += t
      continue
    }
    const s = separarTramo(t) ?? { resto: t, nuevos: '' }
    const resto = await mergeFile(carpeta, [s.resto.copia, s.resto.antes, s.resto.proyecto], ['--union'])
    if (resto === null) return null
    unido += resto + s.nuevos
  }
  return unido
}

/** `git merge-file` con tres textos; null si falló (un número hasta 127 son los choques que marcó). */
async function mergeFile(
  carpeta: string,
  partes: readonly string[],
  opciones: readonly string[],
): Promise<string | null> {
  const temporal = await mkdtemp(join(tmpdir(), 'iridium-unir-'))
  try {
    const rutas = partes.map((_, i) => join(temporal, String(i)))
    for (const [i, ruta] of rutas.entries()) await writeFile(ruta, partes[i] ?? '')
    const r = await correr(carpeta, ['merge-file', ...opciones, '-p', ...rutas])
    return r.codigo >= 0 && r.codigo <= 127 ? r.texto : null
  } finally {
    await rm(temporal, { recursive: true, force: true })
  }
}

/** Deja en el merge en marcha un documento ya unido, tal cual, en git y en la carpeta. Tira si no pudo. */
async function ponerUnido(carpeta: string, u: Unido): Promise<void> {
  const temporal = await mkdtemp(join(tmpdir(), 'iridium-unir-'))
  try {
    const archivo = join(temporal, 'unido')
    await writeFile(archivo, u.texto)
    const id = await texto(carpeta, ['hash-object', '-w', '--no-filters', '--', archivo])
    const modo = (await texto(carpeta, ['ls-files', '-s', '--', u.ruta]))?.split(' ')[0]
    if (!id || !modo) throw new Error(`No se pudo unir ${u.ruta}`)
    for (const args of [
      ['update-index', '--cacheinfo', `${modo},${id},${u.ruta}`],
      ['checkout-index', '--force', '--', u.ruta],
    ]) {
      const r = await correr(carpeta, args)
      if (r.codigo !== 0) throw new Error(`No se pudo unir ${u.ruta}: ${primeraLinea(r.error)}`)
    }
  } finally {
    await rm(temporal, { recursive: true, force: true })
  }
}

const deshacer = async (carpeta: string) => {
  if (await texto(carpeta, ['rev-parse', '-q', '--verify', 'MERGE_HEAD']))
    await correr(carpeta, ['merge', '--abort'])
}

const chocanRepetidos = (con: readonly { ruta: string; repetidos: string[] }[]): Juntado => ({
  resultado: 'choca',
  archivos: con.map((u) => u.ruta),
  repetidos: con.flatMap((u) => u.repetidos),
})

async function traerLaBase(c: Copia, atras: string): Promise<Juntado> {
  const punta = await texto(c.carpeta, ['rev-parse', '--verify', '--quiet', `${c.base}^{commit}`])
  if (!punta) return { resultado: 'espera', motivo: `No se encontró la rama ${c.base} del proyecto` }
  const unidos = await unirSumando(c, punta)
  const conRepetidos = unidos.filter((u) => u.repetidos.length)
  if (conRepetidos.length) return chocanRepetidos(conRepetidos)
  const propios = unidos.filter((u) => u.escribible)
  const r = await correr(c.carpeta, [
    'merge',
    '--no-edit',
    '--quiet',
    // El mismo commit que se unió arriba: si la base avanzó mientras tanto, lo nuevo entra en la próxima vuelta.
    ...(propios.length ? ['--no-commit', '-m', `Merge branch '${c.base}' into ${c.rama}`, punta] : [c.base]),
  ])
  if (r.codigo === 0) {
    if (propios.length)
      try {
        for (const u of propios) await ponerUnido(c.carpeta, u)
        // `git merge` no corre los controles del proyecto para un commit (`pre-commit`): este tampoco.
        const g = await correr(c.carpeta, ['commit', '--no-edit', '--quiet', '--no-verify'])
        if (g.codigo !== 0) throw new Error(primeraLinea(g.error || g.texto))
      } catch (e) {
        await deshacer(c.carpeta)
        throw e
      }
    return { resultado: 'juntado', commits: Number(atras) }
  }
  const archivos = await archivosEnChoque(c.carpeta)
  await deshacer(c.carpeta)
  if (archivos.length) return { resultado: 'choca', archivos }
  // No empezó: lo que traía pisaba cambios sin commit de la copia (la IA todavía no cerró su turno).
  return { resultado: 'espera', motivo: 'La copia tiene cambios sin guardar' }
}

/** Los documentos con códigos repetidos en la copia que en el proyecto no lo están, también si la unión se hizo a mano. */
async function repetidosEnLaCopia(c: Copia): Promise<{ ruta: string; repetidos: string[] }[]> {
  const salen: { ruta: string; repetidos: string[] }[] = []
  for (const ruta of SE_JUNTAN_SUMANDO) {
    const [copia, proyecto] = await Promise.all([c.rama, c.base].map((x) => guardadoEn(c.proyecto, x, ruta)))
    if (copia == null || copia === proyecto) continue
    const repetidos = repetidosNuevos(ruta, copia, [proyecto ?? ''])
    if (repetidos.length) salen.push({ ruta, repetidos })
  }
  return salen
}

/**
 * Junta la copia con el proyecto: el paso 1 en la copia y, si salió bien, el proyecto avanza (`merge --ff-only`). Lo
 * que llame a esto se asegura antes de que la IA del chat del proyecto esté quieta. Si la base se movió entre los dos
 * pasos, se repite el 1 una vez. `guardar` deja en git lo que Iridium escribió en el proyecto (T-435), que suelto
 * frenaría el avance: antes de empezar y otra vez justo antes de avanzar. Devuelve si hizo un commit.
 */
export async function juntar(c: Copia, guardar?: () => Promise<boolean>): Promise<Juntado> {
  await guardar?.()
  for (let intento = 0; intento < 3; intento++) {
    const traido = await traerALaCopia(c)
    if (traido.resultado === 'choca' || traido.resultado === 'espera') return traido
    const actual = await texto(c.proyecto, ['branch', '--show-current'])
    if (actual === null) return { resultado: 'espera', motivo: 'El proyecto no tiene git' }
    if (actual !== c.base)
      return {
        resultado: 'espera',
        motivo: `El proyecto está en la rama ${actual || '(ninguna)'}, no en ${c.base}`,
      }
    const adelante = Number((await texto(c.proyecto, ['rev-list', '--count', `${c.base}..${c.rama}`])) ?? '0')
    if (adelante === 0) return { resultado: 'al-dia' }
    // ¿La base se movió después del paso 1? Entonces la copia no la contiene y hay que traer otra vez.
    const contiene = await correr(c.proyecto, ['merge-base', '--is-ancestor', c.base, c.rama])
    if (contiene.codigo !== 0) continue
    const conRepetidos = await repetidosEnLaCopia(c)
    if (conRepetidos.length) return chocanRepetidos(conRepetidos)
    const hechos = ((await texto(c.proyecto, ['rev-list', `${c.base}..${c.rama}`])) ?? '')
      .split(/\r?\n/)
      .filter(Boolean)
    // Con un commit más, la copia lo tiene que traer antes: otra vuelta.
    if (intento < 2 && (await guardar?.())) continue
    const r = await correr(c.proyecto, ['merge', '--ff-only', '--quiet', c.rama])
    if (r.codigo !== 0)
      return {
        resultado: 'espera',
        motivo: /overwritten|would be/i.test(r.error)
          ? 'El proyecto tiene cambios sin guardar en lo que trae la copia'
          : primeraLinea(r.error) || 'git no pudo avanzar el proyecto',
      }
    return { resultado: 'juntado', commits: adelante, hechos }
  }
  return { resultado: 'espera', motivo: 'El proyecto cambió mientras se juntaba' }
}

// ── Terminar (D-254 › 9) ─────────────────────────────────────────────────────────────────────────────────────────

/**
 * La carpeta de la copia sigue ahí pero ya no es una copia de git: se cortó a la mitad de borrarla (Iridium se cerró o
 * se actualizó mientras borraba, y quedó `node_modules` sin su `.git`). Lo que tenía sin guardar ya se había mirado
 * antes de empezar a borrar: lo que queda se termina de borrar.
 */
export function aMedioBorrar(carpeta: string): boolean {
  return existsSync(carpeta) && !existsSync(join(carpeta, '.git'))
}

/** Lo que falta para poder terminar una copia; null si se puede (todo juntado y sin cambios sin guardar). */
export async function faltaParaTerminar(c: Copia): Promise<string | null> {
  if (existsSync(c.carpeta) && !aMedioBorrar(c.carpeta)) {
    const sucios = await sinGuardar(c.carpeta)
    if (sucios === null) return 'git no reconoce la copia'
    if (sucios.length) return 'Hay cambios sin guardar en la copia'
  }
  const rama = await texto(c.proyecto, ['rev-parse', '--verify', '--quiet', `refs/heads/${c.rama}`])
  if (!rama) return null
  const sin = Number((await texto(c.proyecto, ['rev-list', '--count', `${c.base}..${c.rama}`])) ?? '0')
  if (sin > 0) return sin === 1 ? 'Queda 1 commit sin juntar' : `Quedan ${sin} commits sin juntar`
  return null
}

/** Borra la copia y su rama. Sin `forzar`, solo si no falta nada (si falta, tira con el motivo; la rama se borra con `-D` porque ya se miró que está juntada); con `forzar` (Descartar la copia), también lo sin juntar. Lo que git ignora va antes a la papelera (T-340): si no se pudo guardar, la copia no se borra. Devuelve lo guardado. */
export async function borrarCopia(
  datos: string,
  c: Copia,
  forzar = false,
  opciones: OpcionesPapelera = {},
): Promise<FichaPapelera | null> {
  if (!forzar) {
    const falta = await faltaParaTerminar(c)
    if (falta) throw new Error(falta)
  }
  // La carpeta la borra Iridium, no `git worktree remove`: en Windows git entra en los enlaces de carpeta (los de
  // `node_modules` que arma pnpm, o un `npm link`) y borra lo que hay del otro lado, y con las dependencias
  // instaladas deja la copia a medio borrar. `rm` de Node borra el enlace sin seguirlo. Lo sin guardar ya se miró
  // arriba (o se descarta a propósito); después, git se entera con `prune`.
  // Una a medio borrar ya guardó lo suyo antes de empezar a borrarse.
  const guardado =
    existsSync(c.carpeta) && !aMedioBorrar(c.carpeta)
      ? await guardarEnPapelera(datos, c, await ignoradas(c.carpeta), { descartada: forzar, ...opciones })
      : null
  if (existsSync(c.carpeta)) {
    await correr(c.proyecto, ['worktree', 'unlock', c.carpeta])
    try {
      await borrarTodo(c.carpeta, { maxRetries: 5, retryDelay: 200 })
    } catch (e) {
      throw new Error(`No se pudo borrar la copia: ${e instanceof Error ? e.message : String(e)}`)
    }
  }
  await correr(c.proyecto, ['worktree', 'prune'])
  if (await texto(c.proyecto, ['rev-parse', '--verify', '--quiet', `refs/heads/${c.rama}`])) {
    const b = await correr(c.proyecto, ['branch', '-D', c.rama])
    if (b.codigo !== 0) throw new Error(`No se pudo borrar la rama ${c.rama}: ${primeraLinea(b.error)}`)
  }
  return guardado
}

// ── Ponerse al día (D-254 › 7) ───────────────────────────────────────────────────────────────────────────────────

/** Cuándo fue el último commit que cambió el `estado.md` general (ms); null sin git o si nunca se commiteó. */
export async function ultimoCambioDeEstado(proyecto: string): Promise<number | null> {
  const t = await texto(proyecto, ['log', '-1', '--format=%ct', '--', 'docs/estado.md']).catch(() => null)
  const s = Number(t)
  return t && Number.isFinite(s) && s > 0 ? s * 1000 : null
}

// ── Los encargos (T-339, D-414) ──────────────────────────────────────────────────────────────────────────────────

/** El commit en el que está una carpeta; null sin git o sin commits. */
export function commitDe(carpeta: string): Promise<string | null> {
  return texto(carpeta, ['rev-parse', '--verify', '--quiet', 'HEAD'])
}

/** Los archivos que cambiaron los commits desde uno hasta ahora. */
export async function cambiadosDesde(carpeta: string, commit: string): Promise<string[]> {
  const t = await texto(carpeta, ['diff', '--name-only', commit, 'HEAD'])
  return (t ?? '').split(/\r?\n/).filter(Boolean)
}

/** Cuántos commits de la copia no tiene el proyecto. */
export async function sinJuntarDe(c: Copia): Promise<number> {
  return Number((await texto(c.proyecto, ['rev-list', '--count', `${c.base}..${c.rama}`])) ?? '0')
}

/**
 * Lo que ahora mismo no deja juntar una copia y no se resuelve solo (E-185), en el orden de `juntar`: cambios sin guardar
 * en lo que se trae, en la copia o en el proyecto, u otra rama. Null si no es nada de eso. Solo mira.
 */
export async function queFrena(
  c: Copia,
): Promise<{ tipo: 'copia' | 'proyecto' | 'rama'; motivo: string; archivos: string[] } | null> {
  const sueltosDe = async (carpeta: string, rango: string) => {
    const [sucios, trae] = await Promise.all([
      sinGuardar(carpeta),
      texto(carpeta, ['diff', '--name-only', '--no-renames', rango]),
    ])
    const suyos = new Set((trae ?? '').split(/\r?\n/).map((r) => r.toLowerCase()))
    return (sucios ?? []).filter((r) => suyos.has(r.toLowerCase()))
  }
  const enLaCopia = await sueltosDe(c.carpeta, `${c.rama}...${c.base}`)
  if (enLaCopia.length)
    return { tipo: 'copia', motivo: 'La copia tiene cambios sin guardar', archivos: enLaCopia }
  const rama = await texto(c.proyecto, ['branch', '--show-current'])
  if (rama === null) return null
  if (rama !== c.base)
    return {
      tipo: 'rama',
      motivo: `El proyecto está en la rama ${rama || '(ninguna)'}, no en ${c.base}`,
      archivos: [],
    }
  const enElProyecto = await sueltosDe(c.proyecto, `${c.base}...${c.rama}`)
  return enElProyecto.length
    ? { tipo: 'proyecto', motivo: 'El proyecto tiene cambios sin guardar', archivos: enElProyecto }
    : null
}

/** Guarda en git todo lo que quedó suelto en la copia, para no perder lo de un encargo que se cancela. */
export async function guardarLoSuelto(c: Copia, mensaje: string): Promise<void> {
  if (!(await sinGuardar(c.carpeta))?.length) return
  const pasos = [
    ['add', '-A'],
    ['commit', '--quiet', '-m', mensaje],
  ]
  for (const args of pasos) {
    const r = await correr(c.carpeta, args)
    if (r.codigo !== 0)
      throw new Error(`No se pudo guardar lo suelto de la copia: ${primeraLinea(r.error || r.texto)}`)
  }
}

/** Deja lo hecho en la copia en otra rama, para que borrarla no lo pierda; null si no había nada sin juntar. */
export async function apartarRama(c: Copia, encargo: string): Promise<string | null> {
  if ((await sinJuntarDe(c)) === 0) return null
  const rama = `apartado/${nombreSeguro(c.frente)}-${nombreSeguro(encargo)}`
  const r = await correr(c.proyecto, ['branch', '--force', rama, c.rama])
  if (r.codigo !== 0) throw new Error(`No se pudo apartar la rama: ${primeraLinea(r.error)}`)
  return rama
}
