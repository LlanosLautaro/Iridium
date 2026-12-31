// El control de un proyecto (frente Orden, OR-2): junta lo que lee y lo corre. Solo en proyectos con framework
// (`docs/README.md` con `**Framework:**`); en los demás devuelve null. Nunca escribe nada.
import { readdir, readFile, stat } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { ARCHIVO_APK, CARPETA_APK } from '../core/apk-proyecto'
import { RUTA_BIBLIOTECA_EN_REPO } from '../core/biblioteca'
import { type ArchivosControl, type Aviso, correrControl, tieneFramework } from '../core/control'
import { imagenesDePregunta } from '../core/control/preguntas'
import type { ArchivoLeido } from '../core/control/tipos'
import { leerFrentes, nombreDeModulo } from '../core/mapa'
import { RUTA_NOVEDADES_EN_REPO } from '../core/novedades-framework'
import { leerPreguntas } from '../core/visor/preguntas'
import { leerArchivosDiseno } from '../infra/diseno/archivos'
import { enHilo } from '../infra/hilo-proyectos'
import { leerFichas } from '../infra/plugins'

async function textoSiExiste(ruta: string): Promise<string | null> {
  try {
    return await readFile(ruta, 'utf8')
  } catch {
    return null
  }
}

async function entradas(carpeta: string) {
  try {
    return await readdir(carpeta, { withFileTypes: true })
  } catch {
    return []
  }
}

/** Los `.md` de `docs/`, con la ruta relativa al proyecto. */
async function documentos(ruta: string, carpeta: string): Promise<ArchivoLeido[]> {
  const r: ArchivoLeido[] = []
  for (const e of await entradas(carpeta)) {
    const completa = join(carpeta, e.name)
    if (e.isDirectory()) r.push(...(await documentos(ruta, completa)))
    else if (e.isFile() && e.name.toLowerCase().endsWith('.md')) {
      const texto = await textoSiExiste(completa)
      if (texto !== null) r.push({ ruta: relative(ruta, completa).replaceAll('\\', '/'), texto })
    }
  }
  return r
}

/** Lo que lee el control de un proyecto. */
export async function leerArchivosControl(ruta: string): Promise<ArchivosControl> {
  const docs = join(ruta, 'docs')
  const todos = await documentos(ruta, docs)
  const porRuta = new Map(todos.map((d) => [d.ruta, d.texto]))
  const estados: ArchivoLeido[] = []
  const general = porRuta.get('docs/estado.md')
  if (general !== undefined) estados.push({ ruta: 'docs/estado.md', texto: general })
  const frentes: ArchivosControl['frentes'][number][] = []
  for (const m of await entradas(join(docs, 'modulos'))) {
    if (!m.isDirectory()) continue
    const r = `docs/modulos/${m.name}/estado.md`
    const texto = porRuta.get(r)
    frentes.push({ carpeta: m.name, nombre: texto ? nombreDeModulo(texto, m.name) : m.name })
    if (texto !== undefined) estados.push({ ruta: r, texto })
  }
  // Los frentes de la tabla «Módulos» que todavía no tienen carpeta (los que esperan) también existen (A-5).
  for (const f of leerFrentes(general ?? '', true))
    if (!frentes.some((x) => x.carpeta === f.carpeta || x.nombre === f.nombre))
      frentes.push({ carpeta: f.carpeta ?? f.nombre, nombre: f.nombre })
  const respuestas = new Map<string, string>()
  for (const d of todos) {
    const codigo = /^docs\/respuestas\/(Q-\d+)\.md$/i.exec(d.ruta)?.[1]
    if (codigo) respuestas.set(codigo.toUpperCase(), d.texto)
  }
  return {
    estados,
    trabajo: porRuta.get('docs/trabajo.md') ?? null,
    respuestas,
    documentos: todos,
    frentes,
    diseno: await leerArchivosDiseno(ruta),
    novedades: await textoSiExiste(join(ruta, ...RUTA_NOVEDADES_EN_REPO.split('/'))),
    ficha: await textoSiExiste(join(ruta, '.proyecto.json')),
    biblioteca: await leerBiblioteca(ruta),
    plugins: (await leerFichas(ruta)).map((f) => ({
      carpeta: f.carpeta,
      texto: f.texto,
      conCodigo: f.conCodigo,
      fondo: f.fondo,
      ...(f.recibeVer === undefined ? {} : { recibeVer: f.recibeVer }),
    })),
    apk: await leerCarpetaApk(ruta),
    evidencia: await archivosDe(join(docs, 'evidencia'), 'evidencia'),
    imagenesQueFaltan: await imagenesQueFaltan(ruta, estados),
  }
}

/** Las imágenes que citan las preguntas y no están, ni desde la raíz ni desde `docs/` (T-352). */
async function imagenesQueFaltan(ruta: string, estados: readonly ArchivoLeido[]): Promise<Set<string>> {
  const citadas = estados.flatMap((e) => leerPreguntas(e.texto)).flatMap(imagenesDePregunta)
  const esta = (r: string) =>
    stat(r).then(
      (s) => s.isFile(),
      () => false,
    )
  const r = new Set<string>()
  for (const c of new Set(citadas)) {
    // Una ruta entera no se busca: la tarjeta muestra solo lo del proyecto, y el control no sale de él.
    if (/^([a-z]:|\/)/i.test(c) || c.split('/').includes('..')) continue
    if (!(await esta(join(ruta, c))) && !(await esta(join(ruta, 'docs', c)))) r.add(c)
  }
  return r
}

/** Todos los archivos de una carpeta, relativos con `/` y con `prefijo` adelante (`evidencia/PR-I4/a.png`). */
async function archivosDe(carpeta: string, prefijo: string): Promise<Set<string>> {
  const r = new Set<string>()
  for (const e of await entradas(carpeta)) {
    if (e.isDirectory())
      for (const x of await archivosDe(join(carpeta, e.name), `${prefijo}/${e.name}`)) r.add(x)
    else if (e.isFile()) r.add(`${prefijo}/${e.name}`)
  }
  return r
}

/** `.iridium/apk/` del proyecto (T-236): `apk.json` y lo que hay al lado; null si no tiene la carpeta. */
async function leerCarpetaApk(ruta: string): Promise<NonNullable<ArchivosControl['apk']> | null> {
  const carpeta = join(ruta, ...CARPETA_APK.split('/'))
  let nombres: string[]
  try {
    nombres = (await readdir(carpeta, { withFileTypes: true })).filter((e) => e.isFile()).map((e) => e.name)
  } catch {
    return null
  }
  return { texto: await textoSiExiste(join(carpeta, ARCHIVO_APK)), archivos: nombres }
}

/** La biblioteca de Iridium, si el proyecto la trae (solo el repo de Iridium, D-228); null en los demás. */
async function leerBiblioteca(ruta: string): Promise<NonNullable<ArchivosControl['biblioteca']> | null> {
  const carpeta = join(ruta, ...RUTA_BIBLIOTECA_EN_REPO.split('/'))
  const entradasLeidas = await documentos(carpeta, carpeta)
  if (entradasLeidas.length === 0) return null
  return { entradas: entradasLeidas, archivos: await otrosArchivos(carpeta, carpeta) }
}

/** Los archivos que no son `.md` (los `.css` de un catálogo), con la ruta relativa a `raiz` y `/`. */
async function otrosArchivos(raiz: string, carpeta: string): Promise<{ ruta: string; texto: string }[]> {
  const r: { ruta: string; texto: string }[] = []
  for (const e of await entradas(carpeta)) {
    const completa = join(carpeta, e.name)
    if (e.isDirectory()) r.push(...(await otrosArchivos(raiz, completa)))
    else if (e.isFile() && !e.name.toLowerCase().endsWith('.md'))
      r.push({
        ruta: relative(raiz, completa).replaceAll('\\', '/'),
        texto: (await textoSiExiste(completa)) ?? '',
      })
  }
  return r
}

/**
 * Los avisos del control, o null si el proyecto no pasó al framework (ahí no corre). En una copia en paralelo, `copia`
 * dice su frente y lo que cambió (Q-465). Corre en un hilo aparte (T-303).
 */
export function controlarProyecto(ruta: string, copia?: ArchivosControl['copia']): Promise<Aviso[] | null> {
  return enHilo('control', [ruta, copia ?? null], () => controlarAca(ruta, copia))
}

/** Lo mismo, en este hilo. */
export async function controlarAca(ruta: string, copia?: ArchivosControl['copia']): Promise<Aviso[] | null> {
  if (!tieneFramework(await textoSiExiste(join(ruta, 'docs', 'README.md')))) return null
  return correrControl({ ...(await leerArchivosControl(ruta)), copia: copia ?? null })
}
