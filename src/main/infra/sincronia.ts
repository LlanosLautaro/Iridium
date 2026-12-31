// La sincronización con GitHub y Commit y subir (D-159), con el `git` del sistema: traer lo del remoto (sola, cada
// tanto, solo si se puede poner encima sin juntar nada), hacer un commit y subirlo, y Sincronizar (traer, juntar y
// subir). Lo que hace sola no abre ventanas: sin sesión de GitHub, lo dice. Lo que pide el usuario sí puede abrir la
// del Administrador de credenciales, como Publicar (D-081). Nunca pasa por una consola: los argumentos van tal cual.
import { existsSync } from 'node:fs'
import { mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type {
  ArchivoQueChoca,
  ChoquesGit,
  EleccionArchivo,
  ResultadoGit,
  SincroniaGit,
} from '../../compartido/puente'
import { mensajeDeIdeas, mensajeSugerido } from '../../compartido/sincronia'
import { esHashValido, estadoDe } from '../core/git'
import { soloCambian } from '../core/ideas'
import { ladosDe, motivoAlGuardar, motivoAlJuntar, motivoDeRed, queTraer } from '../core/sincronia'
import { leerSiExiste } from './documentos'
import { escribirAtomico, leerDatos } from './escritura'
import { tieneRepo } from './git'
import { execFileAparte } from './programas-aparte'

/** Lo que puede tardar traer o subir (un repositorio grande, la ventana para iniciar sesión). */
const ESPERA_MS = 3 * 60_000
/** Lo que espera lo que hace sola: si el remoto no contesta, la próxima vuelta. */
const ESPERA_SOLA_MS = 60_000

interface Salida {
  codigo: number
  texto: string
  error: string
}

class SinPrograma extends Error {}

/** Corre `git` y devuelve el código, la salida y el error (no falla por un código distinto de 0). */
function correr(
  carpeta: string,
  args: string[],
  interactivo: boolean,
  extra: Record<string, string> = {},
): Promise<Salida> {
  return new Promise((listo, fallo) => {
    execFileAparte(
      'git',
      ['-c', 'core.quotepath=off', '-c', 'color.ui=never', '--no-pager', ...args],
      {
        cwd: carpeta,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
        windowsHide: true,
        timeout: interactivo ? ESPERA_MS : ESPERA_SOLA_MS,
        env: {
          ...process.env,
          LC_ALL: 'C',
          LANGUAGE: 'C',
          GIT_TERMINAL_PROMPT: '0',
          // Lo que hace sola no puede abrir la ventana para iniciar sesión.
          ...(interactivo ? {} : { GCM_INTERACTIVE: 'never' }),
          // Un merge no abre el editor para el mensaje.
          GIT_MERGE_AUTOEDIT: 'no',
          GIT_EDITOR: 'true',
          ...extra,
        },
      },
      (e, texto, error) => {
        if (!e) return listo({ codigo: 0, texto, error })
        const codigo = (e as NodeJS.ErrnoException).code
        if (codigo === 'ENOENT') return fallo(new SinPrograma())
        listo({ codigo: typeof codigo === 'number' ? codigo : -1, texto, error: error || e.message })
      },
    )
  })
}

/** Lo de esta PC y lo del remoto, según la última vez que se trajo; null sin rama que siga a una del remoto. */
async function lados(ruta: string): Promise<{ adelante: number; atras: number } | null> {
  const r = await correr(ruta, ['rev-list', '--left-right', '--count', 'HEAD...@{u}'], false)
  return r.codigo === 0 ? ladosDe(r.texto) : null
}

/** ¿La rama de ahora sigue a una del remoto? */
async function sigueAlRemoto(ruta: string): Promise<boolean> {
  const r = await correr(ruta, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}'], false)
  return r.codigo === 0 && r.texto.trim() !== ''
}

/** `git fetch` del remoto de la rama; null si salió bien. */
async function fetch(ruta: string, interactivo: boolean): Promise<Salida | null> {
  const r = await correr(ruta, ['fetch', '--quiet', '--no-tags'], interactivo)
  return r.codigo === 0 ? null : r
}

/**
 * Lo que hace sola cada tanto (D-159): si la rama sigue a una del remoto, trae sus commits y, si esta PC no tiene
 * commits propios, los pone encima (`merge --ff-only`, que no toca nada si chocan con cambios sin guardar). Null si
 * el proyecto no tiene repositorio o su rama no está en un remoto.
 */
export async function traerDelRemoto(ruta: string, ahora = Date.now()): Promise<SincroniaGit | null> {
  try {
    if (!(await tieneRepo(ruta)) || !(await sigueAlRemoto(ruta))) return null
    const fallo = await fetch(ruta, false)
    if (fallo) return { cuando: ahora, bajados: 0, ...motivoDeRed(fallo.error) }
    const l = await lados(ruta)
    if (!l) return null
    const que = queTraer(l.adelante, l.atras)
    if (que !== 'traer') return { cuando: ahora, resultado: que, bajados: 0, motivo: null }
    const r = await correr(ruta, ['merge', '--ff-only', '--quiet', '@{u}'], false)
    if (r.codigo !== 0)
      return { cuando: ahora, resultado: 'choca', bajados: 0, motivo: motivoAlJuntar(r.error) }
    return { cuando: ahora, resultado: 'bajado', bajados: l.atras, motivo: null }
  } catch (e) {
    if (e instanceof SinPrograma) return null
    return {
      cuando: ahora,
      resultado: 'error',
      bajados: 0,
      motivo: e instanceof Error ? e.message : String(e),
    }
  }
}

/** ¿Hay un merge a medias (MERGE_HEAD)? */
async function juntandoAMedias(ruta: string): Promise<boolean> {
  const r = await correr(ruta, ['rev-parse', '-q', '--verify', 'MERGE_HEAD'], false)
  return r.codigo === 0
}

/**
 * Junta lo del remoto con los commits propios sin abrir ventanas (D-222 › 2). Antes de tocar nada pregunta a git si
 * chocan (`merge-tree`, que no toca la carpeta): si las dos PC cambiaron las mismas líneas, no se junta. Si git es
 * viejo y no sabe contestar, solo junta con la carpeta sin cambios sin guardar. Null si quedó juntado; si no, el
 * motivo, y el proyecto queda como estaba.
 */
async function juntarSolo(ruta: string): Promise<string | null> {
  const prueba = await correr(ruta, ['merge-tree', '--write-tree', '--name-only', 'HEAD', '@{u}'], false)
  if (prueba.codigo === 1) return motivoAlJuntar('CONFLICT')
  if (prueba.codigo !== 0) {
    const sucios = await correr(ruta, ['status', '--porcelain', '--untracked-files=no'], false)
    if (sucios.codigo !== 0 || sucios.texto.trim() !== '')
      return 'Esta PC y el remoto tienen commits distintos y hay cambios sin guardar: Sincronizar, en Git, los junta.'
  }
  const r = await correr(ruta, ['merge', '--no-edit', '--quiet', '@{u}'], false)
  if (r.codigo === 0) return null
  // Si git empezó a juntar y no pudo terminar, se deshace; si no empezó (pisaba cambios sin guardar), no hay nada.
  if (await juntandoAMedias(ruta)) await correr(ruta, ['merge', '--abort'], false)
  return motivoAlJuntar(`${r.error}\n${r.texto}`)
}

/**
 * La sincronización sola (D-222), lo que hace la vigía con los proyectos que la tienen prendida: trae lo del remoto,
 * lo pone encima o, si esta PC también tiene commits, lo junta cuando no chocan; después sube los commits de esta
 * PC. Los cambios sin commit no se suben. Nunca abre la ventana para iniciar sesión. Null si el proyecto no tiene
 * repositorio o su rama no está en un remoto (una rama nueva la sube Sincronizar, a mano).
 */
export async function sincronizarSolo(ruta: string, ahora = Date.now()): Promise<SincroniaGit | null> {
  try {
    if (!(await tieneRepo(ruta)) || !(await sigueAlRemoto(ruta))) return null
    const fallo = await fetch(ruta, false)
    if (fallo) return { cuando: ahora, bajados: 0, ...motivoDeRed(fallo.error) }
    const l = await lados(ruta)
    if (!l) return null
    if (l.atras > 0) {
      if (l.adelante === 0) {
        const r = await correr(ruta, ['merge', '--ff-only', '--quiet', '@{u}'], false)
        if (r.codigo !== 0)
          return { cuando: ahora, resultado: 'choca', bajados: 0, motivo: motivoAlJuntar(r.error) }
      } else {
        const motivo = await juntarSolo(ruta)
        if (motivo) return { cuando: ahora, resultado: 'choca', bajados: 0, motivo }
      }
    }
    const despues = (await lados(ruta)) ?? { adelante: 0, atras: 0 }
    if (despues.adelante === 0)
      return l.atras > 0
        ? { cuando: ahora, resultado: 'bajado', bajados: l.atras, motivo: null }
        : { cuando: ahora, resultado: 'al-dia', bajados: 0, motivo: null }
    const p = await correr(ruta, ['push', '--quiet'], false)
    if (p.codigo !== 0) {
      const red = motivoDeRed(p.error)
      // Lo que se trajo ya está acá; lo que no subió, sube la próxima vuelta.
      return { cuando: ahora, bajados: l.atras, ...red, motivo: `No se pudo subir: ${red.motivo}` }
    }
    return { cuando: ahora, resultado: 'subido', bajados: l.atras, subidos: l.adelante, motivo: null }
  } catch (e) {
    if (e instanceof SinPrograma) return null
    return {
      cuando: ahora,
      resultado: 'error',
      bajados: 0,
      motivo: e instanceof Error ? e.message : String(e),
    }
  }
}

const mal = (mensaje: string): ResultadoGit => ({ tipo: 'error', mensaje })
const bien = (aviso: string | null = null): ResultadoGit => ({ tipo: 'ok', aviso, web: null })

/** El remoto de donde se baja (el de `origin`, o el primero); null si no hay. */
async function remoto(ruta: string): Promise<string | null> {
  const r = await correr(ruta, ['remote'], false)
  const nombres = r.texto.split(/\s+/).filter(Boolean)
  return nombres.includes('origin') ? 'origin' : (nombres[0] ?? null)
}

/**
 * Sincronizar (D-159), como en VS Code: trae lo del remoto, lo junta con lo de esta PC (si chocan, no deja nada a
 * medias) y sube lo que falta. Si la rama todavía no está en el remoto, la sube y la deja siguiéndolo.
 */
export async function sincronizar(ruta: string): Promise<ResultadoGit> {
  try {
    if (!(await tieneRepo(ruta))) return mal('El proyecto no tiene git.')
    const nombre = await remoto(ruta)
    if (!nombre) return mal('El proyecto no está en GitHub ni en otro remoto.')
    const rama = (await correr(ruta, ['branch', '--show-current'], false)).texto.trim()
    if (!rama)
      return mal('No hay una rama elegida (se está mirando un commit suelto): pídele a la IA que lo arregle.')
    if (!(await sigueAlRemoto(ruta))) {
      const r = await correr(ruta, ['push', '--quiet', '-u', nombre, `HEAD:refs/heads/${rama}`], true)
      return r.codigo === 0 ? bien(`La rama ${rama} quedó subida.`) : mal(motivoDeRed(r.error).motivo)
    }
    const fallo = await fetch(ruta, true)
    if (fallo) return mal(motivoDeRed(fallo.error).motivo)
    let l = await lados(ruta)
    if (!l) return mal('No se pudo comparar con el remoto.')
    let trajo = 0
    if (l.atras > 0) {
      const r = await correr(ruta, ['merge', '--no-edit', '--quiet', '@{u}'], true)
      if (r.codigo !== 0) {
        // Si quedó a medio juntar, se deshace: el proyecto queda como estaba.
        await correr(ruta, ['merge', '--abort'], false)
        return mal(motivoAlJuntar(`${r.error}\n${r.texto}`))
      }
      trajo = l.atras
      l = (await lados(ruta)) ?? { adelante: 0, atras: 0 }
    }
    if (l.adelante > 0) {
      const r = await correr(ruta, ['push', '--quiet'], true)
      if (r.codigo !== 0) return mal(motivoDeRed(r.error).motivo)
    }
    const partes = [
      trajo > 0 ? `trajo ${trajo === 1 ? '1 commit' : `${trajo} commits`}` : '',
      l.adelante > 0 ? `subió ${l.adelante === 1 ? '1 commit' : `${l.adelante} commits`}` : '',
    ].filter(Boolean)
    // Si ya estaba al día no hay aviso: lo dice «Revisado recién» (R-96).
    return bien(partes.length ? `Sincronizado: ${partes.join(' y ')}.` : null)
  } catch (e) {
    if (e instanceof SinPrograma) return mal('No se encontró git en la PC.')
    return mal(e instanceof Error ? e.message : String(e))
  }
}

/** Lo que se descartó y dónde quedó guardado; null si no había nada de esta PC que guardar. */
export interface Respaldo {
  /** La rama con los commits de esta PC que no estaban en el remoto. */
  rama: string | null
  /** El `stash` con los cambios sin commit (también los archivos nuevos). */
  cambios: boolean
}

/** El nombre de la rama de respaldo: `iridium-respaldo-AAAAMMDD-HHMMSS`, a la hora de esta PC. */
export function ramaDeRespaldo(cuando: Date): string {
  const d = (n: number) => String(n).padStart(2, '0')
  return `iridium-respaldo-${cuando.getFullYear()}${d(cuando.getMonth() + 1)}${d(cuando.getDate())}-${d(cuando.getHours())}${d(cuando.getMinutes())}${d(cuando.getSeconds())}`
}

/**
 * Quedarme con lo del remoto (T-171): para cuando la IA no está y lo de esta PC no importa. Deja el proyecto igual
 * que el remoto: deshace un merge o un rebase a medias, guarda aparte lo de esta PC (los commits sin subir en una
 * rama de respaldo; los cambios sin commit y los archivos nuevos en un `stash`) y pone la rama donde está la del
 * remoto. Lo ignorado (dependencias, claves) no se toca. Si no puede guardar el respaldo, no descarta nada.
 */
export async function quedarmeConElRemoto(ruta: string, ahora = new Date()): Promise<ResultadoGit> {
  try {
    if (!(await tieneRepo(ruta))) return mal('El proyecto no tiene git.')
    const rama = (await correr(ruta, ['branch', '--show-current'], false)).texto.trim()
    if (!rama)
      return mal('No hay una rama elegida (se está mirando un commit suelto): pídele a la IA que lo arregle.')
    if (!(await sigueAlRemoto(ruta))) return mal('Esta rama no está en el remoto: no hay con qué quedarse.')
    const fallo = await fetch(ruta, true)
    if (fallo) return mal(motivoDeRed(fallo.error).motivo)
    // Lo que quedó a medias (un merge o un rebase que chocó) se deshace antes de guardar nada.
    if (await juntandoAMedias(ruta)) await correr(ruta, ['merge', '--abort'], false)
    if (existsSync(join(ruta, '.git', 'rebase-merge')) || existsSync(join(ruta, '.git', 'rebase-apply')))
      await correr(ruta, ['rebase', '--abort'], false)
    const l = await lados(ruta)
    if (!l) return mal('No se pudo comparar con el remoto.')
    const sucios = await correr(ruta, ['status', '--porcelain', '--untracked-files=all'], false)
    if (sucios.codigo !== 0) return mal(motivoAlGuardar(sucios.error))
    const hayCambios = sucios.texto.trim() !== ''
    if (l.adelante === 0 && l.atras === 0 && !hayCambios)
      return bien('Ya estaba igual que el remoto: no había nada que descartar.')

    const respaldo: Respaldo = { rama: null, cambios: false }
    if (l.adelante > 0) {
      const nombre = ramaDeRespaldo(ahora)
      const r = await correr(ruta, ['branch', nombre, 'HEAD'], false)
      if (r.codigo !== 0)
        return mal(`No se pudo guardar el respaldo, así que no se descartó nada: ${motivoAlGuardar(r.error)}`)
      respaldo.rama = nombre
    }
    if (hayCambios) {
      const mensaje = `Iridium: respaldo antes de quedarme con el remoto (${ramaDeRespaldo(ahora).slice(17)})`
      const r = await correr(ruta, ['stash', 'push', '--include-untracked', '--quiet', '-m', mensaje], false)
      if (r.codigo !== 0)
        return mal(`No se pudo guardar el respaldo, así que no se descartó nada: ${motivoAlGuardar(r.error)}`)
      respaldo.cambios = true
    }
    const r = await correr(ruta, ['reset', '--hard', '--quiet', '@{u}'], false)
    if (r.codigo !== 0) return mal(motivoAlGuardar(r.error))
    return bien(avisoDeRespaldo(l.atras, respaldo))
  } catch (e) {
    if (e instanceof SinPrograma) return mal('No se encontró git en la PC.')
    return mal(e instanceof Error ? e.message : String(e))
  }
}

/**
 * Lo de esta PC como un commit (T-174): HEAD si no hay cambios sin commit; si hay, un commit suelto encima de HEAD con
 * la carpeta tal cual (también los archivos nuevos; lo ignorado no), armado con un índice aparte para no tocar el de
 * git. No mueve la rama ni cambia la carpeta. Con un merge a medias, HEAD: lo de la carpeta son las marcas del choque.
 */
async function fotoDeEstaPc(ruta: string): Promise<{ commit: string; sinCommit: string[] } | string> {
  const head = (await correr(ruta, ['rev-parse', '--verify', '-q', 'HEAD'], false)).texto.trim()
  if (!head) return 'Todavía no hay ningún commit en esta PC.'
  if (await juntandoAMedias(ruta)) return { commit: head, sinCommit: [] }
  const estado = await correr(
    ruta,
    ['status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all'],
    false,
  )
  if (estado.codigo !== 0) return motivoAlGuardar(estado.error)
  const sinCommit = estadoDe(estado.texto).map((a) => a.ruta)
  if (sinCommit.length === 0) return { commit: head, sinCommit }
  const indice = (await correr(ruta, ['rev-parse', '--git-path', 'iridium-junta.index'], false)).texto.trim()
  const env = { GIT_INDEX_FILE: join(ruta, indice) }
  try {
    for (const args of [
      ['read-tree', 'HEAD'],
      ['add', '--all'],
    ]) {
      const r = await correr(ruta, args, false, env)
      if (r.codigo !== 0) return motivoAlGuardar(r.error)
    }
    const arbol = await correr(ruta, ['write-tree'], false, env)
    if (arbol.codigo !== 0) return motivoAlGuardar(arbol.error)
    const c = await correr(
      ruta,
      [
        'commit-tree',
        arbol.texto.trim(),
        '-p',
        head,
        '-m',
        'Cambios de esta PC sin commit, antes de juntar con la nube',
      ],
      false,
    )
    if (c.codigo !== 0) return motivoAlGuardar(c.error)
    return { commit: c.texto.trim(), sinCommit }
  } finally {
    await rm(join(ruta, indice), { force: true })
  }
}

/**
 * `git merge-tree --write-tree --name-only -z`: el árbol juntado (con marcas en lo que choca) y los archivos que
 * chocan. Null si git no lo pudo calcular (uno viejo).
 */
export function juntadoDe(codigo: number, salida: string): { arbol: string; chocan: string[] } | null {
  if (codigo !== 0 && codigo !== 1) return null
  const [lista = ''] = salida.split('\0\0')
  const [arbol = '', ...chocan] = lista.split('\0').filter(Boolean)
  if (!/^[0-9a-f]{40,64}$/.test(arbol)) return null
  return { arbol, chocan: codigo === 1 ? [...new Set(chocan)] : [] }
}

/** Lo común antes de comparar con la nube (T-174): rama, remoto y lo de la nube traído. Un texto si no se puede. */
async function listoParaJuntar(ruta: string, interactivo: boolean): Promise<string | null> {
  if (!(await tieneRepo(ruta))) return 'El proyecto no tiene git.'
  const rama = (await correr(ruta, ['branch', '--show-current'], false)).texto.trim()
  if (!rama)
    return 'No hay una rama elegida (se está mirando un commit suelto): pídele a la IA que lo arregle.'
  if (!(await sigueAlRemoto(ruta))) return 'Esta rama no está en el remoto: no hay con qué juntar.'
  const fallo = await fetch(ruta, interactivo)
  return fallo ? motivoDeRed(fallo.error).motivo : null
}

/** Un lado de un archivo que choca: si lo tiene y el último commit que lo tocó desde donde se separaron. */
async function ladoDe(ruta: string, base: string, punta: string, archivo: string) {
  const existe = (await correr(ruta, ['cat-file', '-e', `${punta}:${archivo}`], false)).codigo === 0
  const log = await correr(
    ruta,
    ['log', '-1', '--format=%ct%x09%s', base ? `${base}..${punta}` : punta, '--', `:(literal)${archivo}`],
    false,
  )
  const [cuando = '', ...mensaje] = log.texto.trim().split('\t')
  return {
    existe,
    sinCommit: false,
    mensaje: mensaje.join('\t') || null,
    fecha: cuando ? Number(cuando) * 1000 : null,
  }
}

/**
 * Los archivos que cambiaron esta PC (con sus commits y sus cambios sin commit) y la nube a la vez (T-174), para
 * elegir en cada uno el entero de un lado. Trae lo de la nube; no toca la carpeta ni la rama.
 */
export async function choquesConLaNube(ruta: string): Promise<ChoquesGit> {
  try {
    const no = await listoParaJuntar(ruta, true)
    if (no) return { tipo: 'error', mensaje: no }
    const foto = await fotoDeEstaPc(ruta)
    if (typeof foto === 'string') return { tipo: 'error', mensaje: foto }
    const r = await correr(
      ruta,
      ['merge-tree', '--write-tree', '--name-only', '-z', foto.commit, '@{u}'],
      false,
    )
    const j = juntadoDe(r.codigo, r.texto)
    if (!j)
      return { tipo: 'error', mensaje: 'El git de esta PC es muy viejo para comparar archivo por archivo.' }
    const base = (await correr(ruta, ['merge-base', 'HEAD', '@{u}'], false)).texto.trim()
    const sinCommit = new Set(foto.sinCommit)
    const archivos: ArchivoQueChoca[] = []
    for (const a of j.chocan) {
      const mio = await ladoDe(ruta, base, foto.commit, a)
      if (sinCommit.has(a)) Object.assign(mio, { sinCommit: true, mensaje: null, fecha: null })
      archivos.push({ ruta: a, mio, nube: await ladoDe(ruta, base, '@{u}', a) })
    }
    return { tipo: 'ok', archivos, sinCommit: foto.sinCommit.length }
  } catch (e) {
    if (e instanceof SinPrograma) return { tipo: 'error', mensaje: 'No se encontró git en la PC.' }
    return { tipo: 'error', mensaje: e instanceof Error ? e.message : String(e) }
  }
}

/**
 * Juntar eligiendo archivo por archivo (T-174): junta lo de esta PC (los cambios sin commit, en un commit propio) con
 * lo de la nube; de cada archivo que choca queda el entero del lado elegido, lo demás se junta solo, y se sube. Nada
 * se pierde: lo de los dos lados queda en el historial. Si aparece un archivo que choca sin elegir (algo cambió desde
 * que se miró), no toca nada.
 */
export async function juntarEligiendo(
  ruta: string,
  elecciones: Record<string, EleccionArchivo>,
): Promise<ResultadoGit> {
  try {
    const no = await listoParaJuntar(ruta, true)
    if (no) return mal(no)
    // Lo que quedó a medias (un merge o un rebase que chocó) se deshace: se vuelve a juntar con lo elegido.
    if (await juntandoAMedias(ruta)) await correr(ruta, ['merge', '--abort'], false)
    if (existsSync(join(ruta, '.git', 'rebase-merge')) || existsSync(join(ruta, '.git', 'rebase-apply')))
      await correr(ruta, ['rebase', '--abort'], false)
    const foto = await fotoDeEstaPc(ruta)
    if (typeof foto === 'string') return mal(foto)
    const nube = (await correr(ruta, ['rev-parse', '@{u}'], false)).texto.trim()
    const yaEsta = await correr(ruta, ['merge-base', '--is-ancestor', nube, foto.commit], false)
    let nuevo: string
    const deCadaLado = { mio: 0, nube: 0 }
    if (yaEsta.codigo === 0) nuevo = foto.commit
    else {
      const r = await correr(
        ruta,
        ['merge-tree', '--write-tree', '--name-only', '-z', foto.commit, nube],
        false,
      )
      const j = juntadoDe(r.codigo, r.texto)
      if (!j) return mal('El git de esta PC es muy viejo para juntar archivo por archivo.')
      const faltan = j.chocan.filter((a) => !elecciones[a])
      if (faltan.length > 0)
        return mal(
          `Desde que abriste la lista cambió algo: ${faltan.length === 1 ? `${faltan[0]} también choca` : `${faltan.length} archivos más chocan`}. No se tocó nada; vuelve a abrir Elegir archivo por archivo.`,
        )
      const indice = (
        await correr(ruta, ['rev-parse', '--git-path', 'iridium-junta.index'], false)
      ).texto.trim()
      const env = { GIT_INDEX_FILE: join(ruta, indice) }
      try {
        const leido = await correr(ruta, ['read-tree', j.arbol], false, env)
        if (leido.codigo !== 0) return mal(motivoAlGuardar(leido.error))
        for (const a of j.chocan) {
          const lado = elecciones[a] === 'mio' ? foto.commit : nube
          deCadaLado[elecciones[a] === 'mio' ? 'mio' : 'nube'] += 1
          const ls = await correr(ruta, ['ls-tree', '-z', lado, '--', a], false)
          const m = /^(\d+) blob ([0-9a-f]+)\t/.exec(ls.texto)
          const u = m
            ? await correr(ruta, ['update-index', '--add', '--cacheinfo', `${m[1]},${m[2]},${a}`], false, env)
            : await correr(ruta, ['update-index', '--force-remove', '--', a], false, env)
          if (u.codigo !== 0) return mal(motivoAlGuardar(u.error))
        }
        const arbol = await correr(ruta, ['write-tree'], false, env)
        if (arbol.codigo !== 0) return mal(motivoAlGuardar(arbol.error))
        const c = await correr(
          ruta,
          [
            'commit-tree',
            arbol.texto.trim(),
            '-p',
            foto.commit,
            '-p',
            nube,
            '-m',
            'Juntado con lo de la nube, eligiendo archivo por archivo',
          ],
          false,
        )
        if (c.codigo !== 0) return mal(motivoAlGuardar(c.error))
        nuevo = c.texto.trim()
      } finally {
        await rm(join(ruta, indice), { force: true })
      }
    }
    // La rama y la carpeta pasan a lo juntado. Lo de esta PC está en el commit de la foto, que queda en el historial.
    const reset = await correr(ruta, ['reset', '--hard', '--quiet', nuevo], false)
    if (reset.codigo !== 0) return mal(motivoAlGuardar(reset.error))
    const p = await correr(ruta, ['push', '--quiet'], true)
    const hecho = avisoDeJunta(deCadaLado)
    if (p.codigo !== 0)
      return bien(`${hecho} No se pudo subir (${motivoDeRed(p.error).motivo}): Sincronizar lo sube.`)
    return bien(`${hecho} Subido.`)
  } catch (e) {
    if (e instanceof SinPrograma) return mal('No se encontró git en la PC.')
    return mal(e instanceof Error ? e.message : String(e))
  }
}

/** Lo que se dice al terminar de juntar eligiendo (T-174). */
export function avisoDeJunta(n: { mio: number; nube: number }): string {
  const partes = [
    n.mio > 0 ? `${n.mio === 1 ? '1 archivo' : `${n.mio} archivos`} con lo de esta PC` : '',
    n.nube > 0 ? `${n.nube === 1 ? '1 archivo' : `${n.nube} archivos`} con lo de la nube` : '',
  ].filter(Boolean)
  return partes.length ? `Juntado: ${partes.join(' y ')}.` : 'Juntado.'
}

/** Lo que se dice al terminar Quedarme con lo del remoto. */
export function avisoDeRespaldo(trajo: number, r: Respaldo): string {
  const partes = [
    'Quedó igual que el remoto',
    trajo > 0 ? ` (trajo ${trajo === 1 ? '1 commit' : `${trajo} commits`})` : '',
    '.',
  ]
  if (r.rama) partes.push(` Los commits de esta PC quedaron en la rama ${r.rama}: la IA los puede recuperar.`)
  if (r.cambios)
    partes.push(' Los cambios sin commit quedaron en Guardado aparte, para recuperarlos si hace falta.')
  return partes.join('')
}

/**
 * Descartar los cambios de un archivo (T-172), como VS Code: lo vuelve a como está en el último commit (un archivo
 * nuevo se quita) sin tocar los demás. Antes lo guarda aparte, en un `stash` solo con ese archivo, así la IA (o
 * Guardado aparte, T-173) lo puede recuperar; si no puede guardarlo, no descarta nada. Solo un archivo que git nombra
 * entre los cambios sin commit: la ventana no elige rutas libres. Uno en conflicto no se descarta solo.
 */
export async function descartarArchivo(
  ruta: string,
  archivo: string,
  ahora = new Date(),
): Promise<ResultadoGit> {
  try {
    if (!(await tieneRepo(ruta))) return mal('El proyecto no tiene git.')
    const estado = await correr(
      ruta,
      ['status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all'],
      false,
    )
    if (estado.codigo !== 0) return mal(motivoAlGuardar(estado.error))
    const a = estadoDe(estado.texto).find((x) => x.ruta === archivo)
    if (!a) return bien('Ese archivo ya no tenía cambios.')
    if (a.cambio === 'otro')
      return mal(
        'Ese archivo quedó a medio juntar con lo de otra PC: usa Quedarme con lo de la nube o pídeselo a la IA.',
      )
    const head = await correr(ruta, ['rev-parse', '--verify', '-q', 'HEAD'], false)
    if (head.codigo !== 0) return mal('Todavía no hay ningún commit: no hay a qué volver.')
    const mensaje = `Iridium: descartado ${archivo} (${ramaDeRespaldo(ahora).slice(17)})`
    const r = await correr(
      ruta,
      ['stash', 'push', '--include-untracked', '--quiet', '-m', mensaje, '--', `:(literal)${archivo}`],
      false,
    )
    if (r.codigo !== 0)
      return mal(`No se pudo guardar el respaldo, así que no se descartó nada: ${motivoAlGuardar(r.error)}`)
    const nombre = archivo.split('/').at(-1) ?? archivo
    return bien(
      a.sinSeguir
        ? `Se quitó ${nombre}, que era nuevo. Quedó en Guardado aparte, por si hace falta.`
        : `${nombre} volvió a como está en el último commit. Lo de antes quedó en Guardado aparte, por si hace falta.`,
    )
  } catch (e) {
    if (e instanceof SinPrograma) return mal('No se encontró git en la PC.')
    return mal(e instanceof Error ? e.message : String(e))
  }
}

/** El lugar en la lista de `git stash` del guardado con ese hash (`stash@{n}`); null si ya no está. */
async function lugarDelGuardado(ruta: string, hash: string): Promise<string | null> {
  if (!esHashValido(hash)) return null
  const r = await correr(ruta, ['stash', 'list', '--format=%H'], false)
  if (r.codigo !== 0) return null
  const i = r.texto.split(/\s+/).indexOf(hash)
  return i < 0 ? null : `stash@{${i}}`
}

/** Los archivos de un guardado (con los nuevos). */
async function archivosDelGuardado(ruta: string, hash: string): Promise<string[]> {
  const r = await correr(ruta, ['stash', 'show', '--include-untracked', '--name-only', '-z', hash], false)
  return r.texto.split('\0').filter(Boolean)
}

/**
 * Recuperar algo guardado aparte (T-173): lo vuelve a poner como cambios sin commit y lo saca de la lista. Si alguno
 * de sus archivos tiene cambios ahora, no hace nada (los pisaría). Si choca con lo que cambiaron los commits de
 * después, deja sus archivos como en el último commit (no tenían cambios) y lo guardado sigue en la lista.
 */
export async function recuperarGuardado(ruta: string, hash: string): Promise<ResultadoGit> {
  try {
    if (!(await tieneRepo(ruta))) return mal('El proyecto no tiene git.')
    if (await juntandoAMedias(ruta))
      return mal('El proyecto quedó a medio juntar con lo de otra PC: primero hay que resolver eso.')
    const lugar = await lugarDelGuardado(ruta, hash)
    if (!lugar) return mal('Eso ya no está guardado aparte.')
    const archivos = await archivosDelGuardado(ruta, hash)
    const estado = await correr(
      ruta,
      ['status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all'],
      false,
    )
    if (estado.codigo !== 0) return mal(motivoAlGuardar(estado.error))
    const conCambios = new Set(estadoDe(estado.texto).map((a) => a.ruta))
    const pisaria = archivos.filter((a) => conCambios.has(a))
    if (pisaria.length > 0) {
      const cual = pisaria.length === 1 ? (pisaria[0] ?? '') : `${pisaria.length} de sus archivos`
      return mal(
        `No se recuperó: ${cual} ${pisaria.length === 1 ? 'tiene' : 'tienen'} cambios ahora y se pisarían. Primero hace falta un commit o descartarlos.`,
      )
    }
    const r = await correr(ruta, ['stash', 'pop', '--quiet', lugar], false)
    if (r.codigo !== 0) {
      const sinJuntar = await correr(ruta, ['ls-files', '--unmerged'], false)
      if (sinJuntar.texto.trim() === '')
        return mal(`No se recuperó y sigue guardado aparte: ${motivoAlGuardar(r.error)}`)
      // Chocó con lo que cambiaron los commits de después: git deja marcas de conflicto y conserva el stash. Sus
      // archivos no tenían cambios, así que vuelven al último commit (o se quitan, si no están en él) y no se pierde nada.
      for (const a of archivos) {
        const enHead = await correr(ruta, ['cat-file', '-e', `HEAD:${a}`], false)
        if (enHead.codigo === 0) await correr(ruta, ['checkout', '-q', 'HEAD', '--', `:(literal)${a}`], false)
        else {
          await correr(ruta, ['rm', '-q', '--cached', '--ignore-unmatch', '--', `:(literal)${a}`], false)
          await rm(join(ruta, ...a.split('/')), { force: true })
        }
      }
      return mal(
        'No se recuperó: choca con lo que cambiaron los commits de después. Sigue guardado aparte; la IA lo puede juntar a mano.',
      )
    }
    const cuantos =
      archivos.length === 1
        ? `${archivos[0]?.split('/').at(-1) ?? ''} volvió`
        : `${archivos.length} archivos volvieron`
    return bien(`Recuperado: ${cuantos} como cambios sin commit.`)
  } catch (e) {
    if (e instanceof SinPrograma) return mal('No se encontró git en la PC.')
    return mal(e instanceof Error ? e.message : String(e))
  }
}

/** Borrar algo guardado aparte (T-173). */
export async function borrarGuardado(ruta: string, hash: string): Promise<ResultadoGit> {
  try {
    if (!(await tieneRepo(ruta))) return mal('El proyecto no tiene git.')
    const lugar = await lugarDelGuardado(ruta, hash)
    if (!lugar) return bien(null)
    const r = await correr(ruta, ['stash', 'drop', '--quiet', lugar], false)
    if (r.codigo !== 0) return mal(motivoAlGuardar(r.error))
    return bien('Se borró lo guardado aparte.')
  } catch (e) {
    if (e instanceof SinPrograma) return mal('No se encontró git en la PC.')
    return mal(e instanceof Error ? e.message : String(e))
  }
}

/**
 * Commit y subir (D-159): guarda en un commit los cambios preparados o, si no hay ninguno, todos (como VS Code) y,
 * con `subir`, sincroniza. Si el commit sale y subir no, el commit queda (dice qué falló).
 */
export async function guardarYSubir(ruta: string, mensaje: string, subir: boolean): Promise<ResultadoGit> {
  try {
    if (!(await tieneRepo(ruta))) return mal('El proyecto no tiene git.')
    const texto = mensaje.trim()
    if (!texto) return mal('Escribe qué cambió.')
    const preparados = await correr(ruta, ['diff', '--cached', '--quiet'], false)
    if (preparados.codigo === 0) {
      const todo = await correr(ruta, ['add', '--all'], false)
      if (todo.codigo !== 0) return mal(motivoAlGuardar(todo.error))
    }
    const r = await correr(ruta, ['commit', '--quiet', '--no-edit', '-m', texto], false)
    if (r.codigo !== 0) return mal(motivoAlGuardar(`${r.error}\n${r.texto}`))
    if (!subir) return bien('Commit hecho.')
    const s = await sincronizar(ruta)
    if (s.tipo === 'error') return mal(`El commit se hizo, pero no se pudo subir: ${s.mensaje}`)
    return bien(`Commit hecho. ${s.aviso ?? ''}`.trim())
  } catch (e) {
    if (e instanceof SinPrograma) return mal('No se encontró git en la PC.')
    return mal(e instanceof Error ? e.message : String(e))
  }
}

/**
 * Cómo terminó subir solas unas respuestas (T-89): `subida` (commit hecho y subido), `nada` (no había nada que
 * guardar: ya estaban en un commit), `sin-remoto` (sin git o con la rama fuera de un remoto: no se hace nada),
 * `esperar` (sin conexión, GitHub con commits que no se pueden poner encima, cambios que chocan: no se tocó nada y se
 * reintenta) y `sin-subir` (el commit se hizo pero no subió: queda para Sincronizar).
 */
export interface SubidaRespuestas {
  resultado: 'subida' | 'nada' | 'sin-remoto' | 'esperar' | 'sin-subir'
  motivo: string | null
  /** El mensaje del commit, si se hizo. */
  mensaje?: string
}

/**
 * Sube solas las respuestas que se guardaron desde Iridium (T-89), para que la otra PC las vea sin Commit y subir.
 * El commit lleva solo esas respuestas y sus imágenes, nunca otros cambios (ni los preparados). Antes trae lo del
 * remoto, como la vigía (solo si se pone encima); si no se puede dejar al día, no hace el commit, para no separar
 * las dos PC. Nunca abre la ventana para iniciar sesión.
 */
export async function subirRespuestas(ruta: string, codigos: readonly string[]): Promise<SubidaRespuestas> {
  const asi = (resultado: SubidaRespuestas['resultado'], motivo: string | null = null): SubidaRespuestas => ({
    resultado,
    motivo,
  })
  try {
    if (!(await tieneRepo(ruta)) || !(await sigueAlRemoto(ruta))) return asi('sin-remoto')
    const rama = (await correr(ruta, ['branch', '--show-current'], false)).texto.trim()
    if (!rama) return asi('sin-remoto')
    const rutas = codigos
      .flatMap((q) => [`docs/respuestas/${q}.md`, `docs/respuestas/${q}`])
      .filter((r) => existsSync(join(ruta, ...r.split('/'))))
    if (rutas.length === 0) return asi('nada')
    const cambios = await correr(
      ruta,
      ['status', '--porcelain', '--untracked-files=all', '--', ...rutas],
      false,
    )
    if (cambios.codigo !== 0) return asi('esperar', motivoAlGuardar(cambios.error))
    const archivos = cambios.texto
      .split('\n')
      .filter((l) => l.trim() !== '')
      .map((l) => ({ ruta: l.slice(3).replace(/^"|"$/g, '') }))
    if (archivos.length === 0) return asi('nada')

    const fallo = await fetch(ruta, false)
    if (fallo) return asi('esperar', motivoDeRed(fallo.error).motivo)
    const l = await lados(ruta)
    if (!l) return asi('esperar', 'No se pudo comparar con el remoto.')
    const que = queTraer(l.adelante, l.atras)
    if (que === 'separada')
      return asi('esperar', 'Esta PC y GitHub tienen commits distintos: Sincronizar, en Git, los junta.')
    if (que === 'traer') {
      const r = await correr(ruta, ['merge', '--ff-only', '--quiet', '@{u}'], false)
      if (r.codigo !== 0) return asi('esperar', motivoAlJuntar(r.error))
    }

    const mensaje = mensajeSugerido(archivos) || 'Respuestas'
    const add = await correr(ruta, ['add', '--', ...rutas], false)
    if (add.codigo !== 0) return asi('esperar', motivoAlGuardar(add.error))
    // Con las rutas, el commit lleva solo esas: lo que estaba preparado de otra cosa sigue preparado.
    const c = await correr(ruta, ['commit', '--quiet', '--no-edit', '-m', mensaje, '--', ...rutas], false)
    if (c.codigo !== 0) return asi('esperar', motivoAlGuardar(`${c.error}\n${c.texto}`))
    const p = await correr(ruta, ['push', '--quiet'], false)
    if (p.codigo !== 0) return { resultado: 'sin-subir', motivo: motivoDeRed(p.error).motivo, mensaje }
    return { resultado: 'subida', motivo: null, mensaje }
  } catch (e) {
    if (e instanceof SinPrograma) return asi('sin-remoto')
    return asi('esperar', e instanceof Error ? e.message : String(e))
  }
}

/**
 * Cómo terminó guardar en git lo que Iridium escribió en las ideas (T-435): `guardado` (commit hecho, sin subir), `nada`
 * (ya estaba en un commit), `sin-git` y `esperar` (no se tocó nada y se reintenta).
 */
export interface GuardadoIdeas {
  resultado: 'guardado' | 'nada' | 'sin-git' | 'esperar'
  motivo: string | null
  /** El mensaje del commit, si se hizo. */
  mensaje?: string
}

const TRABAJO = 'docs/trabajo.md'

/**
 * Guarda en un commit esos `T-n` de `docs/trabajo.md` con sus notas, y nada más (T-435). Si `trabajo.md` tiene además
 * cambios de otro, espera: el commit lleva el archivo entero. No sube ni mira el remoto: sin conexión también tiene que
 * quedar guardado, porque un cambio suelto frena lo que juntan los encargos. Lo sube después la sincronización sola.
 */
export async function guardarIdeas(ruta: string, codigos: readonly string[]): Promise<GuardadoIdeas> {
  const asi = (resultado: GuardadoIdeas['resultado'], motivo: string | null = null): GuardadoIdeas => ({
    resultado,
    motivo,
  })
  try {
    if (!(await tieneRepo(ruta))) return asi('sin-git')
    if ((await correr(ruta, ['rev-parse', '-q', '--verify', 'HEAD'], false)).codigo !== 0)
      return asi('sin-git')
    const literal = (r: string) => `:(literal)${r}`
    const suyas = [TRABAJO, ...codigos.flatMap((c) => [`docs/ideas/${c}.md`, `docs/ideas/${c}`])]
    const estado = await correr(
      ruta,
      ['status', '--porcelain', '-z', '--no-renames', '--untracked-files=all', '--', ...suyas.map(literal)],
      false,
    )
    if (estado.codigo !== 0) return asi('esperar', motivoAlGuardar(estado.error))
    const archivos = estado.texto
      .split('\0')
      .filter((l) => l.length > 3)
      .map((l) => l.slice(3))
    if (archivos.length === 0) return asi('nada')
    // Sin rama (un rebase a medias) o con un merge sin terminar, el commit quedaría en cualquier lado.
    const rama = (await correr(ruta, ['branch', '--show-current'], false)).texto.trim()
    if (!rama || (await juntandoAMedias(ruta)))
      return asi('esperar', 'El proyecto tiene algo de git a medias.')
    if (archivos.includes(TRABAJO)) {
      const antes = await correr(ruta, ['show', `HEAD:${TRABAJO}`], false)
      const ahora = (await leerSiExiste(ruta, TRABAJO))?.texto ?? ''
      if (!soloCambian(antes.codigo === 0 ? antes.texto : '', ahora, codigos)) {
        return asi('esperar', `${TRABAJO} tiene además cambios de otro sin guardar.`)
      }
    }
    const add = await correr(ruta, ['add', '--', ...archivos.map(literal)], false)
    if (add.codigo !== 0) return asi('esperar', motivoAlGuardar(add.error))
    const mensaje = mensajeDeIdeas(codigos)
    // Con las rutas, el commit lleva solo esas: lo que estaba preparado de otra cosa sigue preparado.
    const c = await correr(
      ruta,
      ['commit', '--quiet', '--no-edit', '-m', mensaje, '--', ...archivos.map(literal)],
      false,
    )
    if (c.codigo !== 0) return asi('esperar', motivoAlGuardar(`${c.error}\n${c.texto}`))
    return { resultado: 'guardado', motivo: null, mensaje }
  } catch (e) {
    if (e instanceof SinPrograma) return asi('sin-git')
    return asi('esperar', e instanceof Error ? e.message : String(e))
  }
}

/** Lo que falta guardar de cada proyecto (carpeta → sus `T-n`), en un archivo de los datos de Iridium. */
export function memoriaDeSubida(archivo: string) {
  return {
    leer: async (): Promise<Record<string, string[]>> =>
      (await leerDatos(archivo, (t) => {
        const d = JSON.parse(t) as unknown
        if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('no es un objeto')
        return Object.fromEntries(
          Object.entries(d).flatMap(([ruta, xs]) =>
            Array.isArray(xs) ? [[ruta, xs.filter((x) => typeof x === 'string' && /^T-\d+$/.test(x))]] : [],
          ),
        )
      })) ?? {},
    guardar: async (d: Record<string, string[]>): Promise<void> => {
      await mkdir(dirname(archivo), { recursive: true })
      await escribirAtomico(archivo, `${JSON.stringify(d, null, 2)}\n`)
    },
  }
}
