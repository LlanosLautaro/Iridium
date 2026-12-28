// La carpeta Biblioteca en el disco (`docs/modulos/plantillas/definicion-biblioteca-aparte.md`, D-429, D-430): el único
// que escribe en ella. Todo pasa por una cola, de a uno, y con un candado entre procesos (`infra/candado.ts`): dos Iridium
// abiertos sobre la misma carpeta tampoco se pisan (E-83). Antes de cambiar una entrada, su texto ya está en
// `.iridium/versiones/`; y cada cambio se arma aparte, en `.iridium/pendiente/`, y se aplica al final: si algo se corta
// a la mitad, la próxima vez se termina.
//
//   Biblioteca/
//   ├── recetas/ diseno/ desarrollo/ juegos/ fuentes/
//   └── .iridium/
//       ├── base.json       la última publicada que entró: la huella de cada archivo
//       ├── cambios.jsonl   qué cambió, cuándo, quién y por qué
//       ├── versiones/      el texto de cada versión: <ruta del archivo>/<huella>.<ext>
//       ├── nuevas/         lo publicado que no entró porque tocaste esa entrada
//       └── temporal/       lo que se está escribiendo; lo que deje un corte se borra la próxima vez
import { randomBytes, randomUUID } from 'node:crypto'
import { appendFile, lstat, mkdir, readdir, readFile, realpath, rm, rmdir, writeFile } from 'node:fs/promises'
import { dirname, extname, join, relative } from 'node:path'
import { AREAS } from '../core/biblioteca'
import {
  baseDespues,
  type CambioBiblioteca,
  compararDeTres,
  diferencias,
  entradaDe,
  esDeBiblioteca,
  type FichaPublicada,
  FORMATO_BIBLIOTECA,
  type Huellas,
  huellaDe,
  iguales,
  leerCambios,
  leerFicha,
  loConocido,
  porEntrada,
  rutaDeBiblioteca,
} from '../core/biblioteca-cambios'
import { conCandado } from './candado'
import { borrarTodo, renombrar } from './fs-sin-asar'
import { existeCarpeta } from './raiz'

/** La variable con la carpeta Biblioteca, que heredan las sesiones: para leerla sin el conector. */
export const VARIABLE_BIBLIOTECA = 'IRIDIUM_CARPETA_BIBLIOTECA'
/** La ficha de una biblioteca publicada, al lado de las carpetas de sus áreas. */
export const ARCHIVO_FICHA = 'biblioteca.json'
const INTERNA = '.iridium'
const BASE = 'base.json'
const CAMBIOS = 'cambios.jsonl'
const VERSIONES = 'versiones'
const NUEVAS = 'nuevas'
const PENDIENTE = 'pendiente'
const PLAN = 'plan.json'
const TEMPORAL = 'temporal'

interface Leido {
  huella: string
  /** Los bytes tal cual: así una versión guardada es la misma que estaba. */
  datos: Buffer
}
type Archivos = Map<string, Leido>

/** El cambio pendiente no se puede terminar nunca: su plan está roto o le falta un texto. */
class PendienteRoto extends Error {}

/** Lo que se va a hacer, escrito antes de empezar. Los textos van al lado, en `archivos/` y `nuevas/`. */
interface Plan {
  cambios: CambioBiblioteca[]
  /** La base que queda; sin ella, no cambia. */
  base?: FichaPublicada
  /** Lo que queda esperando en `nuevas/`; sin él, no cambia. */
  nuevas?: Huellas
}

export type ResultadoEscribir =
  | { tipo: 'ok'; huella: string | null }
  /** Alguien la cambió desde que la leíste: no se escribió nada. */
  | { tipo: 'cambio'; huella: string | null }
  | { tipo: 'error'; texto: string }

const SIN_CARPETA: ResultadoEscribir = {
  tipo: 'error',
  texto: 'la carpeta Biblioteca no está donde estaba: prueba en un momento',
}

/** Arma el texto que se guarda con el de cada archivo de ahora (por su ruta), o dice por qué no va. */
export type ArmarTexto = (hay: ReadonlyMap<string, string>) => { texto: string } | { error: string }

export interface VersionBiblioteca {
  /** El cambio del que salió. */
  id: string
  fecha: string
  de: CambioBiblioteca['de']
  proyecto?: string
  porque?: string
  /** Cómo quedó la entrada; null si se borró. */
  archivos: Huellas | null
}

const noEsta = (e: unknown) => (e as NodeJS.ErrnoException).code === 'ENOENT'
const huellasDe = (a: Archivos): Record<string, string> =>
  Object.fromEntries([...a].map(([r, x]) => [r, x.huella]))
const textosDe = (a: Archivos): Map<string, string> =>
  new Map([...a].map(([r, x]) => [r, x.datos.toString('utf8')]))
const leido = (datos: Buffer): Leido => ({ datos, huella: huellaDe(datos.toString('utf8')) })
const enDisco = (raiz: string, ruta: string) => join(raiz, ...ruta.split('/'))
const json = (x: unknown) => `${JSON.stringify(x, null, 2)}\n`

/**
 * Los archivos de la biblioteca que hay en una carpeta. Solo los de sus áreas y de los tipos que lleva; un enlace a otra
 * carpeta no se sigue. Si algo está y no se puede leer, falla: darlo por borrado sería peor.
 */
async function leerArchivos(raiz: string): Promise<Archivos> {
  const r: Archivos = new Map()
  const recorrer = async (carpeta: string): Promise<void> => {
    const hijos = await readdir(carpeta, { withFileTypes: true }).catch((e) => {
      if (noEsta(e)) return []
      throw e
    })
    for (const h of hijos) {
      const completa = join(carpeta, h.name)
      if (h.name.startsWith('.')) continue
      if (h.isDirectory()) await recorrer(completa)
      else if (h.isFile() && esDeBiblioteca(h.name)) {
        // Uno que se borró recién, entre listar y leer, no está.
        const datos = await readFile(completa).catch((e) => {
          if (noEsta(e)) return null
          throw e
        })
        if (datos) r.set(relative(raiz, completa).replaceAll('\\', '/'), leido(datos))
      }
    }
  }
  for (const area of AREAS) {
    const carpeta = join(raiz, area)
    const info = await lstat(carpeta).catch((e) => {
      if (noEsta(e)) return null
      throw e
    })
    if (info?.isDirectory()) await recorrer(carpeta)
  }
  return r
}

/**
 * Escribe un archivo entero o nada, y espera a que esté en el disco: si se corta la luz justo después, un archivo vacío
 * pasaría por una entrada que tocaste. Se escribe en `.iridium/temporal/` y no al lado: el resto de un corte quedaría
 * entre las entradas para siempre.
 */
async function escribirSeguro(interna: string, destino: string, datos: Buffer | string): Promise<void> {
  const temporal = join(interna, TEMPORAL, randomBytes(8).toString('hex'))
  await mkdir(dirname(temporal), { recursive: true })
  await writeFile(temporal, datos, { flag: 'wx', flush: true })
  try {
    await renombrar(temporal, destino)
  } catch (e) {
    await rm(temporal, { force: true })
    throw e
  }
}

/** Escribe un archivo de una carpeta que todavía se está armando: aparece entera al final, con su cambio de nombre. */
async function escribirAparte(destino: string, datos: Buffer): Promise<void> {
  await mkdir(dirname(destino), { recursive: true })
  await writeFile(destino, datos, { flush: true })
}

/** Escribe un archivo dentro de `raiz`; si su carpeta es un enlace a otro lado, no escribe. */
async function escribirDentro(interna: string, raiz: string, ruta: string, datos: Buffer): Promise<void> {
  const destino = enDisco(raiz, ruta)
  await mkdir(dirname(destino), { recursive: true })
  const [real, carpeta] = await Promise.all([realpath(raiz), realpath(dirname(destino))])
  const r = relative(real, carpeta)
  if (r.startsWith('..') || /^[a-z]:/i.test(r))
    throw new Error(`${ruta} queda fuera de la carpeta Biblioteca`)
  await escribirSeguro(interna, destino, datos)
}

/** Borra un archivo y, si quedó vacía, su carpeta (nunca la de un área). */
async function borrarDentro(raiz: string, ruta: string): Promise<void> {
  await rm(enDisco(raiz, ruta), { force: true })
  if (ruta.split('/').length > 2) await rmdir(dirname(enDisco(raiz, ruta))).catch(() => {})
}

const rutaDeVersion = (ruta: string, huella: string) => `${ruta}/${huella}${extname(ruta)}`

async function guardarVersion(interna: string, ruta: string, x: Leido): Promise<void> {
  const destino = enDisco(join(interna, VERSIONES), rutaDeVersion(ruta, x.huella))
  if (
    await lstat(destino).then(
      () => true,
      () => false,
    )
  )
    return
  await mkdir(dirname(destino), { recursive: true })
  await escribirSeguro(interna, destino, x.datos)
}

async function anotarCambios(interna: string, cambios: readonly CambioBiblioteca[]): Promise<void> {
  if (!cambios.length) return
  const archivo = join(interna, CAMBIOS)
  const hay = await readFile(archivo, 'utf8').catch((e) => {
    if (noEsta(e)) return ''
    throw e
  })
  // Si lo último quedó cortado, el renglón nuevo empieza en el suyo.
  const salto = hay && !hay.endsWith('\n') ? '\n' : ''
  await appendFile(archivo, salto + cambios.map((c) => `${JSON.stringify(c)}\n`).join(''))
}

/**
 * Una biblioteca publicada (la semilla que trae la app), entera y comprobada contra su ficha. Si le falta un archivo o
 * uno no es el que dice, falla: una semilla a medias haría pasar por sacadas las entradas que no trae.
 */
export async function leerPublicada(carpeta: string): Promise<{ ficha: FichaPublicada; archivos: Archivos }> {
  const ficha = leerFicha(await readFile(join(carpeta, ARCHIVO_FICHA), 'utf8'))
  const archivos: Archivos = new Map()
  for (const [ruta, huella] of Object.entries(ficha.archivos)) {
    if (!rutaDeBiblioteca(ruta)) throw new Error(`${ruta} no es un archivo de la biblioteca`)
    const x = leido(await readFile(enDisco(carpeta, ruta)))
    if (x.huella !== huella) throw new Error(`${ruta} no es el que dice su ficha`)
    archivos.set(ruta, x)
  }
  if (!archivos.size) throw new Error('no trae ninguna entrada')
  return { ficha, archivos }
}

function leerPlan(texto: string): Plan {
  try {
    const plan = JSON.parse(texto) as Plan
    if (Array.isArray(plan.cambios)) return plan
  } catch {
    // Abajo.
  }
  throw new PendienteRoto('su plan está roto')
}

export class CarpetaBiblioteca {
  private cola: Promise<unknown> = Promise.resolve()

  constructor(
    private readonly o: {
      /** La biblioteca que trae la app (`leerPublicada`). */
      semilla: string
      registrar: (texto: string) => void
      ahora?: () => Date
    },
  ) {}

  /** De a uno, en orden, también con los de otro Iridium. Que uno falle no frena a los que siguen. */
  private enCola<T>(carpeta: string, hacer: () => Promise<T>): Promise<T> {
    const r = this.cola.then(() => conCandado(carpeta, hacer))
    this.cola = r.catch(() => {})
    return r
  }

  /** Corre algo sin que nadie escriba mientras tanto (mudar la carpeta). */
  aparte<T>(carpeta: string, hacer: () => Promise<T>): Promise<T> {
    return this.enCola(carpeta, hacer)
  }

  private fecha(): string {
    return (this.o.ahora?.() ?? new Date()).toISOString()
  }

  /**
   * Al abrir Iridium: crea la carpeta con la semilla si no está; si está, termina lo que quedó cortado, anota lo que se
   * editó por fuera y trae lo nuevo de la semilla sin tocar lo cambiado.
   */
  abrir(carpeta: string): Promise<void> {
    return this.enCola(carpeta, async () => {
      const semilla = await leerPublicada(this.o.semilla).catch((e: unknown) => {
        this.o.registrar(`Biblioteca: no se usa la que trae la app — ${e instanceof Error ? e.message : e}`)
        return null
      })
      if (!(await existeCarpeta(carpeta))) {
        if (semilla) await this.crear(carpeta, semilla)
        return
      }
      await this.prepararse(carpeta)
      if (semilla) await this.ponerAlDia(carpeta, semilla)
    })
  }

  /** Anota lo que se editó por fuera desde la última vez, y guarda cómo quedó. */
  notar(carpeta: string): Promise<void> {
    return this.enCola(carpeta, async () => {
      if (await existeCarpeta(carpeta)) await this.prepararse(carpeta)
    })
  }

  /**
   * Suma o corrige una entrada o un archivo suyo. `huella` es la del texto que se leyó: si ya no es la de ahora, no se
   * escribe nada. Sin `huella`, el archivo tiene que ser nuevo. Una IA no escribe `.py`: es código que otra IA correría.
   * `texto` puede armarse con lo que hay en ese momento, y ahí mismo decir que no va: nadie escribe entre esa revisión y
   * la escritura.
   */
  guardar(
    carpeta: string,
    d: {
      ruta: string
      texto: string | ArmarTexto
      huella: string | null
      de: 'ia' | 'usuario'
      proyecto?: string
      porque?: string
    },
  ): Promise<ResultadoEscribir> {
    return this.enCola(carpeta, async () => {
      if (!rutaDeBiblioteca(d.ruta))
        return { tipo: 'error', texto: `«${d.ruta}» no es la ruta de una entrada de la biblioteca` }
      if (d.de === 'ia' && !/\.(?:md|css)$/.test(d.ruta))
        return { tipo: 'error', texto: 'una IA guarda solo entradas (.md) y sus estilos (.css)' }
      // Si se mudó o se borró, no se empieza otra con una sola entrada.
      if (!(await existeCarpeta(carpeta))) return SIN_CARPETA
      const hay = await this.prepararse(carpeta)
      const actual = hay.get(d.ruta)
      if ((actual?.huella ?? null) !== d.huella) return { tipo: 'cambio', huella: actual?.huella ?? null }
      const entrada = entradaDe(d.ruta)
      if (entrada !== d.ruta && !hay.has(entrada))
        return { tipo: 'error', texto: `falta la entrada ${entrada}, de la que sería ese archivo` }
      const casi = [...hay.keys()].find((r) => r !== d.ruta && r.toLowerCase() === d.ruta.toLowerCase())
      if (casi) return { tipo: 'error', texto: `ya está ${casi}, con otras mayúsculas` }
      const armado = typeof d.texto === 'string' ? { texto: d.texto } : d.texto(textosDe(hay))
      if ('error' in armado) return { tipo: 'error', texto: armado.error }
      const nuevo = leido(Buffer.from(armado.texto, 'utf8'))
      if (nuevo.huella === actual?.huella) return { tipo: 'ok', huella: nuevo.huella }
      const antes = porEntrada(huellasDe(hay)).get(entrada) ?? null
      const tocadas = await this.hacer(
        carpeta,
        { cambios: [this.cambio(entrada, d, antes, { ...antes, [d.ruta]: nuevo.huella })] },
        new Map([[d.ruta, nuevo]]),
      )
      return tocadas.size ? this.cambiada(carpeta, d.ruta) : { tipo: 'ok', huella: nuevo.huella }
    })
  }

  /** Borra una entrada con sus archivos; sus versiones quedan. */
  borrar(carpeta: string, entrada: string, porque?: string): Promise<ResultadoEscribir> {
    return this.enCola(carpeta, async () => {
      if (!(await existeCarpeta(carpeta))) return SIN_CARPETA
      const antes = porEntrada(huellasDe(await this.prepararse(carpeta))).get(entrada)
      if (!antes) return { tipo: 'error', texto: `${entrada} ya no está en la biblioteca` }
      const c = this.cambio(entrada, { de: 'usuario', ...(porque ? { porque } : {}) }, antes, null)
      const tocadas = await this.hacer(carpeta, { cambios: [c] }, new Map())
      return tocadas.size ? this.cambiada(carpeta, entrada) : { tipo: 'ok', huella: null }
    })
  }

  /** Cómo quedó una entrada después de cada cambio, lo último primero; también si se borró. */
  async versiones(carpeta: string, entrada: string): Promise<VersionBiblioteca[]> {
    const cambios = await this.cambios(carpeta)
    return cambios
      .filter((c) => c.entrada === entrada)
      .reverse()
      .map(({ id, fecha, de, proyecto, porque, despues }) => ({
        id,
        fecha,
        de,
        ...(proyecto ? { proyecto } : {}),
        ...(porque ? { porque } : {}),
        archivos: despues,
      }))
  }

  /** Todo lo que cambió, en orden. */
  async cambios(carpeta: string): Promise<CambioBiblioteca[]> {
    return leerCambios(
      await readFile(join(carpeta, INTERNA, CAMBIOS), 'utf8').catch((e) => {
        if (noEsta(e)) return ''
        throw e
      }),
    )
  }

  /**
   * Deja la entrada como estaba antes o después de un cambio, con sus archivos. También una borrada, y también lo que
   * había antes de volver.
   */
  volver(carpeta: string, id: string, a: 'antes' | 'despues'): Promise<ResultadoEscribir> {
    return this.enCola(carpeta, async () => {
      if (!(await existeCarpeta(carpeta))) return SIN_CARPETA
      const hay = huellasDe(await this.prepararse(carpeta))
      const c = (await this.cambios(carpeta)).find((x) => x.id === id)
      if (!c) return { tipo: 'error', texto: 'esa versión ya no está' }
      const destino = c[a]
      const ahora = porEntrada(hay).get(c.entrada) ?? null
      if (iguales(ahora, destino)) return { tipo: 'ok', huella: destino?.[c.entrada] ?? null }
      const textos: Archivos = new Map()
      for (const [ruta, huella] of Object.entries(destino ?? {})) {
        if (ahora?.[ruta] === huella) continue
        const guardada = enDisco(join(carpeta, INTERNA, VERSIONES), rutaDeVersion(ruta, huella))
        const x = await readFile(guardada).then(leido, () => null)
        if (x?.huella !== huella) return { tipo: 'error', texto: `no está guardada esa versión de ${ruta}` }
        textos.set(ruta, x)
      }
      const porque = `volver a la del ${c.fecha.slice(0, 10)}`
      const tocadas = await this.hacer(
        carpeta,
        { cambios: [this.cambio(c.entrada, { de: 'usuario', porque }, ahora, destino)] },
        textos,
      )
      if (tocadas.size) return this.cambiada(carpeta, c.entrada)
      return { tipo: 'ok', huella: destino?.[c.entrada] ?? null }
    })
  }

  /** Alguien editó el archivo por fuera justo al escribir: quedó lo suyo, y se dice. */
  private async cambiada(carpeta: string, ruta: string): Promise<ResultadoEscribir> {
    const texto = await readFile(enDisco(carpeta, ruta)).then(leido, () => null)
    return { tipo: 'cambio', huella: texto?.huella ?? null }
  }

  private cambio(
    entrada: string,
    quien: Pick<CambioBiblioteca, 'de' | 'proyecto' | 'porque'>,
    antes: Huellas | null,
    despues: Huellas | null,
  ): CambioBiblioteca {
    const { de, proyecto, porque } = quien
    return {
      id: randomUUID(),
      fecha: this.fecha(),
      entrada,
      de,
      ...(proyecto ? { proyecto } : {}),
      ...(porque ? { porque } : {}),
      antes,
      despues,
    }
  }

  /** La carpeta nueva se arma aparte y aparece entera, o no aparece. */
  private async crear(
    carpeta: string,
    { ficha, archivos }: { ficha: FichaPublicada; archivos: Archivos },
  ): Promise<void> {
    const armando = join(dirname(carpeta), '.Biblioteca.armando')
    await borrarTodo(armando)
    const interna = join(armando, INTERNA)
    await mkdir(interna, { recursive: true })
    // Todos a la vez: esperar al disco de a uno tardaba 5 s, y nada se ve hasta el cambio de nombre del final.
    await Promise.all(
      [...archivos].flatMap(([ruta, x]) => [
        escribirAparte(enDisco(armando, ruta), x.datos),
        guardarVersion(interna, ruta, x),
      ]),
    )
    await anotarCambios(
      interna,
      diferencias({}, ficha.archivos).map((d) =>
        this.cambio(d.entrada, { de: 'publicada' }, null, d.despues),
      ),
    )
    await writeFile(join(interna, BASE), json(ficha), { flush: true })
    await borrarTodo(join(interna, TEMPORAL))
    await renombrar(armando, carpeta)
    this.o.registrar(`Biblioteca: creada en ${carpeta}, con ${archivos.size} archivos`)
  }

  /** Antes de cualquier cosa: termina lo cortado y anota lo editado por fuera. Devuelve lo que hay. */
  private async prepararse(carpeta: string): Promise<Archivos> {
    const interna = join(carpeta, INTERNA)
    await mkdir(interna, { recursive: true })
    // Sin terminar de armarse: no había empezado a cambiar nada.
    await borrarTodo(join(interna, `${PENDIENTE}.tmp`))
    await borrarTodo(join(interna, TEMPORAL))
    if (await existeCarpeta(join(interna, PENDIENTE))) {
      this.o.registrar('Biblioteca: se termina un cambio que había quedado cortado')
      await this.aplicar(carpeta).catch(async (e: unknown) => {
        if (!(e instanceof PendienteRoto)) throw e
        // Se aparta en vez de frenar para siempre todo lo que venga después; lo que había está en `versiones/`.
        this.o.registrar(`Biblioteca: el cambio cortado no se puede terminar — ${e.message}`)
        await borrarTodo(join(interna, `${PENDIENTE}.roto`))
        await renombrar(join(interna, PENDIENTE), join(interna, `${PENDIENTE}.roto`))
      })
    }
    const hay = await leerArchivos(carpeta)
    const editados = diferencias(loConocido(await this.cambios(carpeta)), huellasDe(hay))
    for (const { despues } of editados)
      for (const ruta of Object.keys(despues ?? {})) {
        const x = hay.get(ruta)
        if (x) await guardarVersion(interna, ruta, x)
      }
    await anotarCambios(
      interna,
      editados.map((d) => this.cambio(d.entrada, { de: 'a-mano' }, d.antes, d.despues)),
    )
    return hay
  }

  private async base(carpeta: string): Promise<FichaPublicada | null> {
    const texto = await readFile(join(carpeta, INTERNA, BASE), 'utf8').catch((e) => {
      if (noEsta(e)) return null
      throw e
    })
    return texto === null ? null : leerFicha(texto)
  }

  /** Trae lo que cambió en una biblioteca más nueva, sin tocar lo que cambiaste (D-430). */
  private async ponerAlDia(
    carpeta: string,
    nueva: { ficha: FichaPublicada; archivos: Archivos },
  ): Promise<void> {
    const base = await this.base(carpeta)
    if (Math.max(nueva.ficha.formato, base?.formato ?? 0) > FORMATO_BIBLIOTECA) return
    // Una app de antes no trae de vuelta sus entradas viejas.
    if (base && base.publicada > nueva.ficha.publicada) return
    const hay = huellasDe(await leerArchivos(carpeta))
    const filas = compararDeTres(hay, base?.archivos ?? {}, nueva.ficha.archivos)
    const cambian = filas.filter((f) => f.que === 'entra' || f.que === 'sale')
    const nuevas = Object.assign(
      {},
      ...filas.filter((f) => f.que === 'espera').map((f) => f.nueva),
    ) as Record<string, string>
    const esperaban = huellasDe(await leerArchivos(join(carpeta, INTERNA, NUEVAS)))
    const archivos = baseDespues(base?.archivos ?? {}, filas)
    if (
      base?.publicada === nueva.ficha.publicada &&
      !cambian.length &&
      iguales(nuevas, esperaban) &&
      iguales(archivos, base.archivos)
    )
      return
    const textos: Archivos = new Map()
    for (const f of cambian)
      for (const [ruta, huella] of Object.entries(f.nueva ?? {})) {
        const x = nueva.archivos.get(ruta)
        if (x && f.tuya?.[ruta] !== huella) textos.set(ruta, x)
      }
    await this.hacer(
      carpeta,
      {
        cambios: cambian.map((f) => this.cambio(f.entrada, { de: 'publicada' }, f.tuya, f.nueva)),
        base: { formato: FORMATO_BIBLIOTECA, publicada: nueva.ficha.publicada, archivos },
        nuevas,
      },
      textos,
      new Map([...nueva.archivos].filter(([ruta]) => ruta in nuevas)),
    )
    const cuantas = (que: string) => filas.filter((f) => f.que === que).length
    if (cambian.length || cuantas('espera'))
      this.o.registrar(
        `Biblioteca al día: entraron ${cuantas('entra')}, salieron ${cuantas('sale')} y esperan ${cuantas('espera')}`,
      )
  }

  /** Deja el cambio entero escrito aparte y recién entonces lo aplica. Devuelve las entradas que no se escribieron. */
  private async hacer(
    carpeta: string,
    plan: Plan,
    textos: Archivos,
    nuevas: Archivos = new Map(),
  ): Promise<ReadonlySet<string>> {
    const interna = join(carpeta, INTERNA)
    const armando = join(interna, `${PENDIENTE}.tmp`)
    await borrarTodo(armando)
    const grupos: [string, Archivos][] = [
      ['archivos', textos],
      [NUEVAS, nuevas],
    ]
    await Promise.all(
      grupos.flatMap(([donde, grupo]) =>
        [...grupo].map(([ruta, x]) => escribirAparte(enDisco(join(armando, donde), ruta), x.datos)),
      ),
    )
    await mkdir(armando, { recursive: true })
    await writeFile(join(armando, PLAN), json(plan), { flush: true })
    await renombrar(armando, join(interna, PENDIENTE))
    return this.aplicar(carpeta)
  }

  /**
   * Aplica lo que está en `pendiente/`. Se puede repetir desde cualquier punto: lo ya hecho se reconoce por su huella.
   * Una entrada que alguien tocó mientras tanto no se pisa: queda como está, sin anotar el cambio y con su base; son
   * las que devuelve.
   */
  private async aplicar(carpeta: string): Promise<ReadonlySet<string>> {
    const interna = join(carpeta, INTERNA)
    const pendiente = join(interna, PENDIENTE)
    const plan = leerPlan(
      await readFile(join(pendiente, PLAN), 'utf8').catch((e) => {
        if (noEsta(e)) return ''
        throw e
      }),
    )
    const textos = await leerArchivos(join(pendiente, 'archivos'))
    const hay = await leerArchivos(carpeta)
    const hechos: CambioBiblioteca[] = []
    const tocadas = new Set<string>()
    for (const c of plan.cambios) {
      const [antes, despues] = [c.antes ?? {}, c.despues ?? {}]
      const suyas = porEntrada(huellasDe(hay)).get(c.entrada) ?? {}
      const rutas = [...new Set([...Object.keys(antes), ...Object.keys(despues), ...Object.keys(suyas)])]
      if (rutas.some((r) => suyas[r] !== antes[r] && suyas[r] !== despues[r])) {
        tocadas.add(c.entrada)
        continue
      }
      for (const ruta of rutas) {
        const ahora = hay.get(ruta)
        if (ahora) await guardarVersion(interna, ruta, ahora)
        if (suyas[ruta] === despues[ruta]) continue
        const nuevo = textos.get(ruta)
        if (despues[ruta] === undefined) await borrarDentro(carpeta, ruta)
        else if (nuevo?.huella === despues[ruta]) {
          await guardarVersion(interna, ruta, nuevo)
          await escribirDentro(interna, carpeta, ruta, nuevo.datos)
        } else throw new PendienteRoto(`falta el texto de ${ruta}`)
      }
      hechos.push(c)
    }
    if (plan.nuevas) {
      const destino = join(interna, NUEVAS)
      const esperan = await leerArchivos(join(pendiente, NUEVAS))
      await borrarTodo(destino)
      for (const [ruta, x] of esperan) await escribirDentro(interna, interna, `${NUEVAS}/${ruta}`, x.datos)
    }
    if (plan.base) {
      const previa = porEntrada((await this.base(carpeta))?.archivos ?? {})
      const archivos = porEntrada(plan.base.archivos)
      for (const e of tocadas) {
        const suya = previa.get(e)
        if (suya) archivos.set(e, suya)
        else archivos.delete(e)
      }
      const base = { ...plan.base, archivos: Object.assign({}, ...archivos.values()) as Huellas }
      await escribirSeguro(interna, join(interna, BASE), json(base))
    }
    const anotados = new Set((await this.cambios(carpeta)).map((c) => c.id))
    await anotarCambios(
      interna,
      hechos.filter((c) => !anotados.has(c.id)),
    )
    // Fuera de su nombre antes de borrarlo: cortado a la mitad del borrado no se toma por uno sin aplicar.
    await renombrar(pendiente, join(interna, `${PENDIENTE}.tmp`))
    await borrarTodo(join(interna, `${PENDIENTE}.tmp`))
    return tocadas
  }
}
