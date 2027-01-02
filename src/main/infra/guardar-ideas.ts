// Guardar en git lo que Iridium escribió en las ideas (T-435, D-474): un commit con esos `T-n` y sus notas, y nada más.
// No usa `git commit -- archivo`, que se llevaría lo que otro tenga en el mismo archivo: arma el archivo de git más lo
// de Iridium en un índice aparte y hace el commit con ese índice (con los controles del proyecto). El índice de verdad
// se cambia como lo hace git, con su candado (`index.lock`), así nadie guarda en el medio. La carpeta no se toca, salvo
// para rehacer lo que otro haya descartado.
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { constants, copyFile, mkdir, readdir, readFile, rename, rm, rmdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import {
  type CambioItem,
  compararNotas,
  conCambio,
  conCodigo,
  dicenLoMismo,
  esDeOtro,
  itemDe,
  mensajeDeIdeas,
  mismoSalvoLugar,
  type NotaAlLado,
  sigueEn,
  yaEsta,
} from '../core/guardar-ideas'
import { motivoAlGuardar } from '../core/sincronia'
import { leerSiExiste } from './documentos'
import { tieneRepo } from './git'
import { execFileAparte } from './programas-aparte'
import { cambiarConCuidado } from './trabajo'

export const TRABAJO = 'docs/trabajo.md'
const NOTAS = 'docs/ideas'

/** Una escritura de Iridium que falta guardar: el `T-n`, sobre qué commit y en qué rama. */
export interface CambioPendiente extends CambioItem {
  base: string
  rama: string
}

/** Un archivo de una nota: su contenido (el blob ya guardado en git) o null si se borró, y cómo estaba en git. */
export interface NotaPendiente {
  blob: string | null
  antes: string | null
  base: string
  rama: string
}

export interface Pendiente {
  cambios: CambioPendiente[]
  notas: Record<string, NotaPendiente>
  /** Los archivos que dejó en la carpeta el número de antes, con su contenido: falta borrarlos (`borrarSobras`). */
  sobran?: Record<string, string>
}

export interface GuardadoIdeas {
  resultado: 'guardado' | 'nada' | 'esperar'
  motivo: string | null
  mensaje?: string
  /** Los `T-n` que siguen esperando; los demás ya están. */
  esperan?: string[]
  /** De los que esperan, los nuevos cuyo número ya es de otro trabajo: necesitan otro (`conOtroNumero`). */
  chocan?: string[]
}

interface Salida {
  codigo: number
  texto: string
  error: string
}

function correr(carpeta: string, args: string[], extra: Record<string, string> = {}): Promise<Salida> {
  return new Promise((listo) => {
    execFileAparte(
      'git',
      ['-c', 'core.quotepath=off', '-c', 'color.ui=never', '--no-pager', ...args],
      {
        cwd: carpeta,
        encoding: 'utf8',
        maxBuffer: 16 * 1024 * 1024,
        windowsHide: true,
        timeout: 60_000,
        env: {
          ...process.env,
          LC_ALL: 'C',
          LANGUAGE: 'C',
          GIT_TERMINAL_PROMPT: '0',
          GIT_EDITOR: 'true',
          ...extra,
        },
      },
      (e, texto, error) => {
        const codigo = (e as NodeJS.ErrnoException | null)?.code
        listo({
          codigo: !e ? 0 : typeof codigo === 'number' ? codigo : -1,
          texto,
          error: error || e?.message || '',
        })
      },
    )
  })
}

class Espera extends Error {}

/** La salida de git, o `Espera` con el motivo: no se tocó nada que no se pueda repetir. */
async function pedir(carpeta: string, args: string[], extra?: Record<string, string>): Promise<string> {
  const r = await correr(carpeta, args, extra)
  if (r.codigo !== 0) throw new Espera(motivoAlGuardar(`${r.error}\n${r.texto}`))
  return r.texto
}

const linea = async (carpeta: string, args: string[]) => {
  const r = await correr(carpeta, args)
  return r.codigo === 0 ? r.texto.trim() || null : null
}

/** En qué commit y rama está el proyecto; null sin git o sin commits (ahí no hay nada que guardar). */
export async function dondeEstaGit(ruta: string): Promise<{ base: string; rama: string } | null> {
  if (!(await tieneRepo(ruta))) return null
  const base = await linea(ruta, ['rev-parse', '-q', '--verify', 'HEAD'])
  return base ? { base, rama: (await linea(ruta, ['branch', '--show-current'])) ?? '' } : null
}

const blobEn = (ruta: string, commit: string, archivo: string) =>
  linea(ruta, ['rev-parse', '-q', '--verify', `${commit}:${archivo}`])
const textoEn = async (ruta: string, cual: string) => {
  const r = await correr(ruta, ['cat-file', 'blob', cual])
  return r.codigo === 0 ? r.texto : null
}

/**
 * Lo que Iridium acaba de escribir en las notas de un `T-n`, con su contenido ya en git: `archivos`, relativos a la
 * carpeta de las notas, o `borrada`, todo lo suyo. Los que quedaron como en git, no.
 */
export async function notasEscritas(
  ruta: string,
  codigo: string,
  archivos: readonly string[] | 'borrada',
  previas: Readonly<Record<string, NotaPendiente>> = {},
): Promise<Record<string, NotaPendiente>> {
  const donde = await dondeEstaGit(ruta)
  if (!donde) return {}
  let cuales: string[]
  if (archivos === 'borrada') {
    const suyos = [`${NOTAS}/${codigo}.md`, `${NOTAS}/${codigo}/`]
    const enGit = await linea(ruta, ['ls-tree', '-r', '--name-only', '-z', 'HEAD', '--', ...suyos])
    cuales = [...(enGit ?? '').split('\0').filter(Boolean), ...Object.keys(previas)]
  } else cuales = archivos.map((x) => `${NOTAS}/${x}`)
  const salen = { ...previas }
  for (const archivo of new Set(cuales)) {
    delete salen[archivo]
    if ((await correr(ruta, ['check-ignore', '-q', '--', archivo])).codigo === 0) continue
    const antes = await blobEn(ruta, 'HEAD', archivo)
    const esta = archivos !== 'borrada' && existsSync(join(ruta, ...archivo.split('/')))
    const blob = esta ? (await pedir(ruta, ['hash-object', '-w', '--', archivo])).trim() : null
    if (blob !== antes) salen[archivo] = { blob, antes, ...donde }
  }
  return salen
}

/** Las notas de un `T-n` que están en la carpeta, para `notasEscritas`. */
export async function notasEnLaCarpeta(ruta: string, codigo: string): Promise<string[]> {
  const suyas = await readdir(join(ruta, ...NOTAS.split('/'), codigo)).catch(() => [] as string[])
  const nota = existsSync(join(ruta, ...NOTAS.split('/'), `${codigo}.md`)) ? [`${codigo}.md`] : []
  return [...nota, ...suyas.map((x) => `${codigo}/${x}`)]
}

/** De esas ramas, las que existen: escrito durante un rebase no hay rama, y una se puede haber borrado. */
async function ramasQueEstan(ruta: string, ramas: readonly string[]): Promise<string[]> {
  const estan: string[] = []
  for (const r of ramas)
    if (r && (await linea(ruta, ['rev-parse', '-q', '--verify', `refs/heads/${r}`]))) estan.push(r)
  return estan
}

/** Si lo de la carpeta es lo mismo que va a git; un `T-n` nuevo puede haber quedado en otro lugar. */
const comoEnLaCarpeta = (disco: string, p: Plan) =>
  mismoSalvoLugar(
    disco,
    p.queda,
    p.cambios.filter((c) => c.antes === null).map((c) => c.codigo),
  )

/** Lo que hay en la carpeta en lugar de ese archivo; null si no está. */
const blobEnCarpeta = async (ruta: string, archivo: string) =>
  existsSync(join(ruta, ...archivo.split('/')))
    ? (await pedir(ruta, ['hash-object', '--', archivo])).trim()
    : null

/**
 * Lo pendiente de un `T-n` con otro número: su texto, su nota y sus imágenes, y los archivos que quedan en la carpeta con
 * el número de antes, para borrarlos cuando lo nuevo esté anotado.
 */
export async function conOtroNumero(ruta: string, p: Pendiente, de: string, a: string): Promise<Pendiente> {
  const cambios = p.cambios.map((c) => ({
    ...c,
    codigo: a,
    antes: conCodigo(c.antes, de, a),
    despues: conCodigo(c.despues, de, a),
  }))
  const notas: Record<string, NotaPendiente> = {}
  const sobran: Record<string, string> = { ...p.sobran }
  for (const [archivo, n] of Object.entries(p.notas)) {
    if (!n.blob) continue
    let { blob } = n
    if (archivo === `${NOTAS}/${de}.md`) {
      const t = await textoEn(ruta, blob)
      // La nota nombra sus imágenes por su carpeta.
      if (t !== null) blob = await escribirBlob(ruta, t.replaceAll(`${de}/`, `${a}/`))
    }
    notas[archivo.replace(`${NOTAS}/${de}`, `${NOTAS}/${a}`)] = { ...n, blob, antes: null }
    if ((await blobEnCarpeta(ruta, archivo)) === n.blob) sobran[archivo] = n.blob
  }
  return { cambios, notas, sobran }
}

/** Saca de la carpeta lo que quedó con el número de antes, si sigue como lo dejó Iridium: lo del otro no se toca. */
export async function borrarSobras(ruta: string, sobran: Readonly<Record<string, string>>): Promise<void> {
  for (const [archivo, blob] of Object.entries(sobran)) {
    if ((await blobEnCarpeta(ruta, archivo)) !== blob) continue
    const enGit = await blobEn(ruta, 'HEAD', archivo)
    if (enGit === blob) continue
    // El otro ya guardó la suya con ese nombre: vuelve a quedar como en git.
    if (enGit) await sacarBlob(ruta, enGit, archivo)
    else {
      const real = join(ruta, ...archivo.split('/'))
      await rm(real, { force: true })
      // La carpeta de las imágenes, si quedó vacía.
      if (archivo.split('/').length > 3) await rmdir(dirname(real)).catch(() => {})
    }
  }
}

/** Los commits que cambiaron ese archivo después de `base`, del más viejo al más nuevo. */
async function despuesDe(ruta: string, base: string, head: string, archivo: string): Promise<string[]> {
  if (base === head) return []
  const t = await linea(ruta, ['log', '--reverse', '--format=%H', `${base}..${head}`, '--', archivo])
  return (t ?? '').split(/\r?\n/).filter(Boolean)
}

/**
 * Cómo son la nota y las imágenes que hay en un lugar (un commit, la carpeta) al lado de las que escribió Iridium. Solo
 * las que no estaban en git al escribirlas: sobre una que ya estaba, lo de Iridium es un cambio a la misma.
 */
async function notaAlLado(
  ruta: string,
  notas: Pendiente['notas'],
  blobDe: (archivo: string, n: NotaPendiente) => Promise<string | null>,
  textoDe: (archivo: string, blob: string) => Promise<string | null>,
): Promise<NotaAlLado> {
  let sale: NotaAlLado = 'sin'
  for (const [archivo, n] of Object.entries(notas)) {
    if (!n.blob || n.antes !== null) continue
    const hay = await blobDe(archivo, n)
    if (!hay) continue
    if (hay === n.blob) {
      if (sale === 'sin') sale = 'misma'
      continue
    }
    // Las imágenes se llaman por el día: dos PC les ponen el mismo nombre a dos distintas.
    if (!archivo.endsWith('.md')) return 'otra'
    const [propia, suya] = [await textoEn(ruta, n.blob), await textoDe(archivo, hay)]
    sale = propia === null || suya === null ? 'otra' : compararNotas(propia, suya)
    if (sale === 'otra') return sale
  }
  return sale
}

const notaEnCommit = (ruta: string, commit: string, notas: Pendiente['notas']) =>
  notaAlLado(
    ruta,
    notas,
    (archivo) => blobEn(ruta, commit, archivo),
    (_, blob) => textoEn(ruta, blob),
  )

/**
 * Las escrituras que todavía no entraron en git. Una entró si algún commit de después ya la tiene, aunque otro más nuevo
 * haya cambiado lo mismo: repetirla desharía lo del otro. Con ella entraron las que estaban antes.
 */
async function sinEntrar(
  ruta: string,
  head: string,
  { cambios, notas }: Pendiente,
): Promise<CambioPendiente[]> {
  for (let i = cambios.length - 1; i >= 0; i--) {
    const c = cambios[i] as CambioPendiente
    for (const commit of await despuesDe(ruta, c.base, head, TRABAJO)) {
      const t = await textoEn(ruta, `${commit}:${TRABAJO}`)
      if (t === null || !yaEsta(c, t)) continue
      if (!esDeOtro(itemDe(t, c.codigo), cambios, await notaEnCommit(ruta, commit, notas)))
        return cambios.slice(i + 1)
    }
  }
  return [...cambios]
}

async function notaSinEntrar(
  ruta: string,
  head: string,
  archivo: string,
  n: NotaPendiente,
): Promise<boolean> {
  if ((await blobEn(ruta, head, archivo)) === n.blob) return false
  for (const commit of await despuesDe(ruta, n.base, head, archivo))
    if ((await blobEn(ruta, commit, archivo)) === n.blob) return false
  return true
}

interface Plan {
  head: string
  cambios: CambioPendiente[]
  notas: [string, NotaPendiente][]
  /** Los `T-n` que todavía no se pueden: los escribió otro, que no los guardó. */
  esperan: string[]
  chocan: string[]
  /** `trabajo.md` como está en git, y con lo de Iridium. */
  enGit: string
  queda: string
}

async function planear(
  ruta: string,
  pendientes: Readonly<Record<string, Pendiente>>,
  head: string,
): Promise<Plan> {
  const enGit = (await textoEn(ruta, `${head}:${TRABAJO}`)) ?? ''
  if (enGit.includes('\uFFFD')) throw new Espera(`${TRABAJO} no está en UTF-8.`)
  const disco = (await leerSiExiste(ruta, TRABAJO))?.texto ?? ''
  const plan: Plan = { head, cambios: [], notas: [], esperan: [], chocan: [], enGit, queda: enGit }
  for (const [codigo, p] of Object.entries(pendientes)) {
    // Una que ya entró es la misma, aunque después otro la haya cambiado.
    const notaGit = await notaAlLado(
      ruta,
      p.notas,
      async (archivo, n) =>
        (await notaSinEntrar(ruta, head, archivo, n)) ? blobEn(ruta, head, archivo) : n.blob,
      (_, blob) => textoEn(ruta, blob),
    )
    const notaDisco = await notaAlLado(
      ruta,
      p.notas,
      (archivo) => blobEnCarpeta(ruta, archivo),
      async (archivo) => (await leerSiExiste(ruta, archivo))?.texto ?? null,
    )
    // Una idea nueva con la nota de otro en git no entró, aunque el título sea el mismo.
    const ajena = notaGit === 'otra' && p.cambios[0]?.antes === null
    const cambios = ajena ? p.cambios : await sinEntrar(ruta, head, p)
    const [itemGit, itemDisco] = [itemDe(enGit, codigo), itemDe(disco, codigo)]
    // Que la propia siga en la carpeta no dice nada: descartar los cambios no se lleva un archivo nuevo.
    const enDisco = notaDisco === 'otra' ? notaDisco : 'sin'
    const guardado = itemGit !== null
    if (esDeOtro(itemGit, cambios, notaGit) || esDeOtro(itemDisco, cambios, enDisco, guardado)) {
      // Otro trabajo tiene su número, en git o en la carpeta. Si ya se había borrado, no queda nada que guardar.
      if (cambios.at(-1)?.despues === null) continue
      plan.esperan.push(codigo)
      // Con la idea todavía en la carpeta, nadie la descartó: darle otro número la dejaría repetida.
      if (!sigueEn(disco, cambios, notaDisco === 'otra' || itemDisco === itemGit)) plan.chocan.push(codigo)
      continue
    }
    let queda: string | undefined = plan.queda
    for (const c of cambios) queda = queda === undefined ? undefined : conCambio(queda, c)
    if (queda !== undefined) {
      plan.queda = queda
      plan.cambios.push(...cambios)
    } else if (itemDe(disco, codigo) !== null) {
      // El `T-n` es de otro, que todavía no lo guardó: lo de Iridium va encima de lo suyo.
      plan.esperan.push(codigo)
      continue
    } // Si no está en ningún lado, lo borraron con todo: no queda dónde escribir.
    for (const [archivo, n] of Object.entries(p.notas)) {
      if (!(await notaSinEntrar(ruta, head, archivo, n))) continue
      if (archivo.endsWith('.md') && notaGit === 'con más') continue
      // Sobre la que otro guardó a medio escribir: en la carpeta también se completa.
      const aMedias = archivo.endsWith('.md') && notaGit === 'a medias'
      plan.notas.push([archivo, aMedias ? { ...n, antes: await blobEn(ruta, head, archivo) } : n])
    }
  }
  if (dicenLoMismo(plan.queda, enGit)) plan.queda = enGit
  return plan
}

/** Rehace en la carpeta lo que otro descartó (`git checkout`, `git clean`): solo lo que volvió a como estaba antes. */
async function rehacer(ruta: string, p: Plan): Promise<void> {
  const codigos = [...new Set(p.cambios.map((c) => c.codigo))]
  const r = await cambiarConCuidado(ruta, TRABAJO, (texto) => {
    let t = texto
    for (const codigo of codigos) {
      const suyos = p.cambios.filter((c) => c.codigo === codigo)
      const ahora = itemDe(texto, codigo)
      if (ahora !== itemDe(p.enGit, codigo) && ahora !== suyos[0]?.antes) continue
      for (const c of suyos) t = conCambio(t, c) ?? t
    }
    return { texto: t, dato: null }
  })
  if (r.tipo === 'error') throw new Espera(r.mensaje)
  for (const [archivo, n] of p.notas) {
    const real = join(ruta, ...archivo.split('/'))
    const ahora = await blobEnCarpeta(ruta, archivo)
    if (ahora === n.blob || ahora !== n.antes) continue
    if (n.blob === null) await rm(real, { force: true })
    else {
      await mkdir(dirname(real), { recursive: true })
      await sacarBlob(ruta, n.blob, archivo)
    }
  }
}

/** Pone en la carpeta un archivo guardado en git, como lo dejaría git al sacarlo. */
async function sacarBlob(ruta: string, blob: string, archivo: string): Promise<void> {
  const indice = join(tmpdir(), `iridium-nota-${process.pid}-${Date.now()}.index`)
  const env = { GIT_INDEX_FILE: indice }
  try {
    await pedir(ruta, ['update-index', '--add', '--cacheinfo', `100644,${blob},${archivo}`], env)
    await pedir(ruta, ['checkout-index', '--force', '--', archivo], env)
  } finally {
    await rm(indice, { force: true })
  }
}

const huella = async (archivo: string) =>
  createHash('sha256')
    .update(await readFile(archivo))
    .digest('hex')

/** Reemplaza un archivo; Windows lo puede tener tomado un instante. */
async function mover(de: string, a: string): Promise<void> {
  for (let i = 0; ; i++)
    try {
      return await rename(de, a)
    } catch (e) {
      if (i >= 20) throw e
      await new Promise((r) => setTimeout(r, 50))
    }
}

/** Los archivos de git que se usan al guardar. `marca` dice que el candado lo puso Iridium, y con qué contenido. */
async function archivosDeGit(ruta: string) {
  const de = async (x: string) =>
    resolve(ruta, (await linea(ruta, ['rev-parse', '--git-path', x])) ?? `.git/${x}`)
  const indice = await de('index')
  return {
    indice,
    candado: `${indice}.lock`,
    marca: await de('iridium-ideas.json'),
    nuevo: await de('iridium-ideas-nuevo.index'),
    commit: await de('iridium-ideas-commit.index'),
    medias: await Promise.all(
      ['MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD', 'rebase-merge', 'rebase-apply'].map(de),
    ),
  }
}
type ArchivosDeGit = Awaited<ReturnType<typeof archivosDeGit>>

/** Termina o deshace un guardado que se cortó con el candado puesto (Iridium se cerró en el medio). */
async function recuperar(a: ArchivosDeGit, head: string): Promise<void> {
  const t = await readFile(a.marca, 'utf8').catch(() => null)
  if (t === null) return
  const m = ((): { head?: string; huella?: string } => {
    try {
      return JSON.parse(t)
    } catch {
      return {}
    }
  })()
  if (existsSync(a.candado) && m.huella && (await huella(a.candado).catch(() => '')) === m.huella) {
    // El commit llegó a hacerse: el índice que lo acompaña es el del candado. Si no, el candado sobra.
    if (m.head !== head) await mover(a.candado, a.indice)
    else await rm(a.candado, { force: true })
  }
  await rm(a.marca, { force: true })
}

/** El índice de verdad con lo de Iridium: lo que otro tenga preparado sigue preparado. */
async function prepararIndice(
  ruta: string,
  p: Plan,
  blobTrabajo: string | null,
  indice: string,
): Promise<void> {
  const env = { GIT_INDEX_FILE: indice }
  const enIndice = async (archivo: string) => {
    const t = (await pedir(ruta, ['ls-files', '-s', '--', `:(literal)${archivo}`], env)).trim()
    const [modo = '', blob = ''] = t.split(/\s+/)
    return t ? { modo, blob } : null
  }
  const poner = async (archivo: string, modo: string, blob: string) => {
    await pedir(ruta, ['update-index', '--add', '--cacheinfo', `${modo},${blob},${archivo}`], env)
  }
  if (blobTrabajo) {
    const head = await blobEn(ruta, p.head, TRABAJO)
    const i = await enIndice(TRABAJO)
    if ((i?.blob ?? null) === head) await poner(TRABAJO, i?.modo ?? '100644', blobTrabajo)
    else if (i) {
      let t = (await textoEn(ruta, i.blob)) ?? ''
      for (const c of p.cambios) t = conCambio(t, c) ?? t
      await poner(TRABAJO, i.modo, await escribirBlob(ruta, t))
    }
  }
  for (const [archivo, n] of p.notas) {
    const i = await enIndice(archivo)
    // Otro preparó algo distinto en esa nota: queda preparado.
    if ((i?.blob ?? null) !== (await blobEn(ruta, p.head, archivo))) continue
    if (n.blob) await poner(archivo, i?.modo ?? '100644', n.blob)
    else await pedir(ruta, ['update-index', '--force-remove', '--', archivo], env)
  }
}

async function escribirBlob(ruta: string, texto: string): Promise<string> {
  const temporal = join(
    tmpdir(),
    `iridium-ideas-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  )
  try {
    await writeFile(temporal, texto)
    return (await pedir(ruta, ['hash-object', '-w', '--no-filters', '--', temporal])).trim()
  } finally {
    await rm(temporal, { force: true })
  }
}

/**
 * Guarda lo pendiente en un commit. `ramas`: en cuáles se puede (la base de las copias abiertas); sin ellas, en la que
 * estaba al escribir. Con `esperar` no se perdió ni se movió nada: se vuelve a probar.
 */
export async function guardarIdeas(
  ruta: string,
  pendientes: Readonly<Record<string, Pendiente>>,
  ramas: readonly string[] = [],
): Promise<GuardadoIdeas> {
  let a: ArchivosDeGit | null = null
  let candado = false
  try {
    const donde = await dondeEstaGit(ruta)
    if (!donde) return { resultado: 'esperar', motivo: 'El proyecto no tiene git.' }
    a = await archivosDeGit(ruta)
    await recuperar(a, donde.base)
    if (a.medias.some((x) => existsSync(x))) throw new Espera('Hay un merge o un rebase sin terminar.')
    // El proyecto deja sus documentos fuera de git a propósito: ahí no hay nada que guardar.
    if ((await correr(ruta, ['check-ignore', '-q', '--', TRABAJO])).codigo === 0)
      return { resultado: 'nada', motivo: null }
    const todos = Object.values(pendientes).flatMap((p) => [...p.cambios, ...Object.values(p.notas)])
    const valen = ramas.length ? ramas : await ramasQueEstan(ruta, [...new Set(todos.map((x) => x.rama))])
    if (!donde.rama || (valen.length && !valen.includes(donde.rama)))
      throw new Espera(
        `El proyecto está en la rama ${donde.rama || '(ninguna)'}, no en ${valen.join(' o ')}.`,
      )

    const p = await planear(ruta, pendientes, donde.base)
    if (p.cambios.length || p.notas.length) await rehacer(ruta, p)
    const cambia = p.queda !== p.enGit
    const { esperan, chocan } = p
    if (!cambia && !p.notas.length) return { resultado: 'nada', motivo: null, esperan, chocan }

    // Primero todo lo que se puede preparar sin tocar nada.
    await copyFile(a.indice, a.nuevo)
    const antes = await huella(a.nuevo)
    let blob: string | null = null
    if (cambia) {
      // Si la carpeta dice lo mismo, va tal cual está: así no queda como cambiada por una línea vacía.
      const disco = (await leerSiExiste(ruta, TRABAJO))?.texto ?? ''
      const crlf = p.enGit.includes('\r\n')
      const deDisco = disco.replace(/\r\n/g, '\n').replace(/\n/g, crlf ? '\r\n' : '\n')
      blob = await escribirBlob(ruta, comoEnLaCarpeta(disco, p) ? deDisco : p.queda)
    }
    await prepararIndice(ruta, p, blob, a.nuevo)
    const env = { GIT_INDEX_FILE: a.commit }
    await rm(a.commit, { force: true })
    await pedir(ruta, ['read-tree', p.head], env)
    await prepararIndice(ruta, p, blob, a.commit)

    // El candado de git, con el índice que va a quedar: desde acá nadie más guarda ni prepara nada.
    await writeFile(a.marca, JSON.stringify({ head: p.head, huella: await huella(a.nuevo) }))
    try {
      await copyFile(a.nuevo, a.candado, constants.COPYFILE_EXCL)
      candado = true
    } catch {
      throw new Espera('Otro programa está usando el git del proyecto.')
    }
    const donde2 = await dondeEstaGit(ruta)
    if ((await huella(a.indice)) !== antes || donde2?.base !== p.head || donde2.rama !== donde.rama)
      throw new Espera('El git del proyecto cambió mientras se guardaba.')
    const codigos = [
      ...p.cambios.filter((c) => !yaEsta(c, p.enGit)).map((c) => c.codigo),
      ...p.notas.map(([archivo]) => /T-\d+/.exec(archivo)?.[0] ?? ''),
    ]
    const mensaje = mensajeDeIdeas(codigos.filter(Boolean))
    await pedir(ruta, ['commit', '--quiet', '-m', mensaje], env)
    await mover(a.candado, a.indice)
    candado = false
    return { resultado: 'guardado', motivo: null, mensaje, esperan, chocan }
  } catch (e) {
    return { resultado: 'esperar', motivo: e instanceof Error ? e.message : String(e) }
  } finally {
    if (a) {
      if (candado) await soltarCandado(ruta, a)
      else await rm(a.marca, { force: true }).catch(() => {})
      for (const x of [a.nuevo, a.commit, `${a.nuevo}.lock`, `${a.commit}.lock`])
        await rm(x, { force: true }).catch(() => {})
    }
  }
}

/** Algo falló con el candado puesto: si el commit no se hizo, sobra; si se hizo, su índice tiene que quedar. */
async function soltarCandado(ruta: string, a: ArchivosDeGit): Promise<void> {
  const head = await linea(ruta, ['rev-parse', '-q', '--verify', 'HEAD'])
  if (head) await recuperar(a, head).catch(() => {})
}

/** Los archivos del proyecto cuyo cambio sin guardar es solo lo que escribió Iridium. */
export async function soloDeIridium(
  ruta: string,
  pendientes: Readonly<Record<string, Pendiente>>,
): Promise<string[]> {
  const donde = await dondeEstaGit(ruta)
  if (!donde) return []
  try {
    const p = await planear(ruta, pendientes, donde.base)
    const disco = (await leerSiExiste(ruta, TRABAJO))?.texto ?? ''
    const salen = p.cambios.length && comoEnLaCarpeta(disco, p) ? [TRABAJO] : []
    const sobras = Object.values(pendientes).flatMap((x) => Object.entries(x.sobran ?? {}))
    for (const [archivo, blob] of [...p.notas.map(([x, n]) => [x, n.blob] as const), ...sobras])
      if ((await blobEnCarpeta(ruta, archivo)) === blob) salen.push(archivo)
    return salen
  } catch {
    return []
  }
}
