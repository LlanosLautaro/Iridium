// Las pruebas completas cada tantos encargos juntados (E-195, D-483; `modulos/paralelo/encargos.md` › Las pruebas
// completas), sin disco: la regla que pide un proyecto en su ficha, la cuenta de lo juntado, cuándo toca y, si salen en
// rojo, qué se repite y quién lo rompió. `app/encargos.ts` las corre y anota acá cómo salieron.
import {
  type Borrador,
  type DatosEncargos,
  type Encargo,
  loQueCambia,
  mismoProyecto,
  terminado,
} from './encargos'

/** Lo que pide un proyecto en el campo `pruebas` de su ficha. Sin él, Iridium no corre nada solo. */
export interface ReglaCompleta {
  /** La orden que corre todo: «pnpm test». */
  orden: string
  /** Cada cuántos encargos juntados. */
  cada: number
  /** La orden que corre solo algunas, con `{pruebas}` donde van sus archivos. Sin ella, se repite todo. */
  repetir?: string
  /** Las rutas que usa toda la app: al juntar un encargo que las cambió, se corre sin esperar a los demás. */
  antes: string[]
}

/** Un cambio de lo guardado en git del proyecto: de qué commit a cuál, y el encargo que lo hizo. */
export interface PasoJuntado {
  encargo: string
  antes: string
  commit: string
  /** Lo que tocó de lo que usa toda la app. */
  toda?: string
}

/** Un lugar donde probar. Sin encargo, lo guardó el chat del proyecto, el usuario o Iridium. */
interface Punto {
  commit: string
  encargo?: string
}

/** Una prueba que falla: pasa en el punto `bien` (-1, no se sabe) y falla en `mal`. */
interface Busqueda {
  prueba: string
  bien: number
  mal: number
}

export interface Probando {
  commit: string
  desde: number
  porque: string
  juntados: string[]
  pasos: PasoJuntado[]
  /** Dónde terminó la anterior, y si se llegó a probar. */
  base: string
  probada: boolean
  fase: 'completa' | 'repite' | 'busca'
  puntos: Punto[]
  fallan: string[]
  busca: Busqueda[]
  /** Las veces seguidas que se cortó sin terminar. */
  cortes: number
  /** El programa que la corre ahora. */
  corre?: { pid: number; nacio: number }
  /** Dónde quedó escrito cómo fallaron. */
  salida?: string
}

export interface FallaCompleta {
  pruebas: string[]
  /** El encargo que la rompió; sin él, no fue de un encargo o no se pudo saber. */
  encargo?: string
  /** El que la arregla. */
  arreglo?: string
  /** Ya fallaba en la anterior, o antes de empezar a contar. */
  deAntes?: true
}

export interface UltimaCompleta {
  cuando: number
  commit: string
  /** `falsa`: algo falló y, repetido solo, pasó. `cortada`: no se pudo terminar. */
  como: 'bien' | 'falsa' | 'mal' | 'cortada'
  juntados: string[]
  /** Con `falsa`, las que fallaron una vez. */
  fallas: FallaCompleta[]
}

/** La cuenta de un proyecto. */
export interface Completa {
  proyecto: string
  /** El commit desde donde se cuenta, el de la última completa, y si se llegó a probar. */
  base: string
  probada: boolean
  desde: number
  pasos: PasoJuntado[]
  juntados: string[]
  /** Las que fallan en `base`, con el encargo que las arregla. */
  rojas: { prueba: string; arreglo?: string }[]
  probando?: Probando
  /** Se cortó con esos juntados: no se vuelve a intentar hasta que entre otro. */
  cortada?: number
  ultima?: UltimaCompleta
}

/** Toda la suite, cuando no se sabe qué archivo falló. */
export const TODAS = '*'
/** Cuántas veces seguidas se corta antes de dejarla. */
const MAXIMO_CORTES = 2
/** Con más archivos, la orden no entra en la consola de Windows: se repite todo. */
const MAXIMO_ARCHIVOS = 100

// ── Leer ─────────────────────────────────────────────────────────────────────────────────────────────────────────

type Suelto = Record<string, unknown>
const esObjeto = (v: unknown): v is Suelto => !!v && typeof v === 'object' && !Array.isArray(v)
const esTexto = (v: unknown): v is string => typeof v === 'string' && v.trim() !== ''
const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const textos = (v: unknown): string[] => (Array.isArray(v) ? v.filter(esTexto) : [])
const objetos = (v: unknown): Suelto[] => (Array.isArray(v) ? v.filter(esObjeto) : [])

/** El campo `pruebas` de la ficha: la regla, o qué está mal. Sin el campo, ninguna de las dos. */
export function leerRegla(v: unknown): { regla?: ReglaCompleta; mal?: string } {
  if (v === undefined) return {}
  if (!esObjeto(v)) return { mal: '`pruebas` es un objeto con `completa` y `cada`' }
  if (!esTexto(v.completa) || /[\r\n]/.test(v.completa))
    return { mal: 'a `pruebas` le falta `completa`, la orden que corre todas, en una línea' }
  if (!esNumero(v.cada) || !Number.isInteger(v.cada) || v.cada < 1)
    return {
      mal: '`cada` de `pruebas` es un número entero, de 1 en adelante: cada cuántos encargos juntados',
    }
  if (v.repetir !== undefined && (!esTexto(v.repetir) || !v.repetir.includes('{pruebas}')))
    return { mal: '`repetir` de `pruebas` es la orden con `{pruebas}` donde van los archivos' }
  if (v.antes !== undefined && (!Array.isArray(v.antes) || !v.antes.every(esTexto)))
    return { mal: '`antes` de `pruebas` es una lista de rutas del proyecto' }
  return {
    regla: {
      orden: v.completa.trim(),
      cada: v.cada,
      ...(esTexto(v.repetir) ? { repetir: v.repetir.trim() } : {}),
      antes: textos(v.antes),
    },
  }
}

/** La regla que pide una ficha; null si no la pide o no se entiende. */
export function reglaDeFicha(ficha: string): ReglaCompleta | null {
  try {
    const j: unknown = JSON.parse(ficha.replace(/^\uFEFF/, ''))
    return (esObjeto(j) && leerRegla(j.pruebas).regla) || null
  } catch {
    return null
  }
}

const leerPasos = (v: unknown): PasoJuntado[] =>
  objetos(v).flatMap((p) =>
    esTexto(p.encargo) && esTexto(p.antes) && esTexto(p.commit)
      ? [
          {
            encargo: p.encargo,
            antes: p.antes,
            commit: p.commit,
            ...(esTexto(p.toda) ? { toda: p.toda } : {}),
          },
        ]
      : [],
  )

function leerProbando(v: unknown): Probando | null {
  if (!esObjeto(v) || !esTexto(v.commit) || !esTexto(v.base) || !esNumero(v.desde)) return null
  const fase = (['completa', 'repite', 'busca'] as const).find((f) => f === v.fase)
  const puntos = objetos(v.puntos).flatMap((p) =>
    esTexto(p.commit) ? [{ commit: p.commit, ...(esTexto(p.encargo) ? { encargo: p.encargo } : {}) }] : [],
  )
  if (!fase || !puntos.length) return null
  const corre = esObjeto(v.corre) ? v.corre : {}
  return {
    commit: v.commit,
    desde: v.desde,
    porque: esTexto(v.porque) ? v.porque : '',
    juntados: textos(v.juntados),
    pasos: leerPasos(v.pasos),
    base: v.base,
    probada: v.probada === true,
    fase,
    puntos,
    fallan: textos(v.fallan),
    busca: objetos(v.busca).flatMap((b) =>
      esTexto(b.prueba) && esNumero(b.bien) && esNumero(b.mal) && b.mal < puntos.length
        ? [{ prueba: b.prueba, bien: b.bien, mal: b.mal }]
        : [],
    ),
    cortes: esNumero(v.cortes) ? v.cortes : 0,
    ...(esNumero(corre.pid) && esNumero(corre.nacio)
      ? { corre: { pid: corre.pid, nacio: corre.nacio } }
      : {}),
    ...(esTexto(v.salida) ? { salida: v.salida } : {}),
  }
}

function leerUltima(v: unknown): UltimaCompleta | null {
  if (!esObjeto(v) || !esNumero(v.cuando) || !esTexto(v.commit)) return null
  const como = (['bien', 'falsa', 'mal', 'cortada'] as const).find((c) => c === v.como)
  if (!como) return null
  return {
    cuando: v.cuando,
    commit: v.commit,
    como,
    juntados: textos(v.juntados),
    fallas: objetos(v.fallas).map((f) => ({
      pruebas: textos(f.pruebas),
      ...(esTexto(f.encargo) ? { encargo: f.encargo } : {}),
      ...(esTexto(f.arreglo) ? { arreglo: f.arreglo } : {}),
      ...(f.deAntes === true ? { deAntes: true as const } : {}),
    })),
  }
}

/** Las cuentas guardadas en `encargos.json`. */
export function leerCompletas(v: unknown): Completa[] {
  return objetos(v).flatMap((c): Completa[] => {
    if (!esTexto(c.proyecto) || !esTexto(c.base)) return []
    const probando = leerProbando(c.probando)
    const ultima = leerUltima(c.ultima)
    return [
      {
        proyecto: c.proyecto,
        base: c.base,
        probada: c.probada === true,
        desde: esNumero(c.desde) ? c.desde : 0,
        pasos: leerPasos(c.pasos),
        juntados: textos(c.juntados),
        rojas: objetos(c.rojas).flatMap((r) =>
          esTexto(r.prueba)
            ? [{ prueba: r.prueba, ...(esTexto(r.arreglo) ? { arreglo: r.arreglo } : {}) }]
            : [],
        ),
        ...(probando ? { probando } : {}),
        ...(esNumero(c.cortada) ? { cortada: c.cortada } : {}),
        ...(ultima ? { ultima } : {}),
      },
    ]
  })
}

// ── Contar ───────────────────────────────────────────────────────────────────────────────────────────────────────

export const completaDe = (d: DatosEncargos, proyecto: string): Completa | undefined =>
  d.completas?.find((c) => mismoProyecto(c.proyecto, proyecto))

/** Cambia la cuenta de un proyecto en una copia de los datos; sin cuenta, los devuelve como están. */
function con(
  d: DatosEncargos,
  proyecto: string,
  cambio: (c: Completa, n: DatosEncargos) => void,
): DatosEncargos {
  if (!completaDe(d, proyecto)) return d
  const n = structuredClone(d)
  const c = completaDe(n, proyecto)
  if (c) cambio(c, n)
  return n
}

/** Lo juntado que falta contar. */
export const sinContar = (d: DatosEncargos, proyecto: string): Encargo[] =>
  d.encargos.filter((e) => mismoProyecto(e.proyecto, proyecto) && e.juntado !== undefined && !e.enCompleta)

/** Empieza a contar en un proyecto desde lo que tiene ahora: lo de antes no entra. */
export function empezarACuenta(
  d: DatosEncargos,
  proyecto: string,
  commit: string,
  ahora: number,
): DatosEncargos {
  if (completaDe(d, proyecto)) return d
  const n = structuredClone(d)
  for (const e of sinContar(n, proyecto)) e.enCompleta = true
  n.completas = [
    ...(n.completas ?? []),
    { proyecto, base: commit, probada: false, desde: ahora, pasos: [], juntados: [], rojas: [] },
  ]
  return n
}

/** Suma los juntados desde la última vez. */
export function contarJuntados(d: DatosEncargos, proyecto: string): DatosEncargos {
  if (!completaDe(d, proyecto) || !sinContar(d, proyecto).length) return d
  return con(d, proyecto, (c, n) => {
    for (const e of sinContar(n, proyecto)) {
      e.enCompleta = true
      c.juntados.push(e.id)
    }
  })
}

/**
 * Un encargo cambió lo guardado en git del proyecto. `desde`: cuándo recibió la carpeta; si fue antes de empezar la última
 * completa, lo de ese rato ya se contó en ella.
 */
export function anotarPaso(
  d: DatosEncargos,
  proyecto: string,
  paso: PasoJuntado,
  desde = Number.POSITIVE_INFINITY,
): DatosEncargos {
  if (paso.antes === paso.commit) return d
  return con(d, proyecto, (c) => {
    const ultimo = c.pasos.at(-1)?.commit ?? c.base
    const antes = desde < c.desde ? ultimo : paso.antes
    if (antes !== paso.commit) c.pasos.push({ ...paso, antes })
  })
}

/** Por qué toca correrla ahora; null si no toca. */
export function tocaCompleta(c: Completa, r: ReglaCompleta): string | null {
  if (c.probando || !c.juntados.length || c.cortada === c.juntados.length) return null
  const toda = c.pasos.find((p) => p.toda && c.juntados.includes(p.encargo))
  if (toda) return `${toda.encargo} cambió \`${toda.toda}\`, que usa toda la app`
  if (c.juntados.length < r.cada) return null
  return c.juntados.length === 1 ? 'se juntó 1 encargo' : `se juntaron ${c.juntados.length} encargos`
}

/** Los lugares donde se puede probar, del más viejo al más nuevo: el primero es donde terminó la anterior. */
function puntosDe(base: string, pasos: readonly PasoJuntado[], commit: string): Punto[] {
  const puntos: Punto[] = [{ commit: base }]
  const sumar = (p: Punto) => {
    if (puntos.at(-1)?.commit !== p.commit) puntos.push(p)
  }
  for (const p of pasos) {
    // Lo que se guardó entre uno y otro no es de ninguno de los dos.
    sumar({ commit: p.antes })
    sumar({ commit: p.commit, encargo: p.encargo })
  }
  sumar({ commit })
  return puntos
}

/** Cierra la tanda con lo que tiene el proyecto en `commit`: lo que se junte desde acá es de la próxima. */
export function empezarCompleta(
  d: DatosEncargos,
  proyecto: string,
  commit: string,
  porque: string,
  ahora: number,
): DatosEncargos {
  return con(d, proyecto, (c) => {
    if (c.probando) return
    const { base, probada, juntados, pasos } = c
    c.probando = {
      commit,
      desde: ahora,
      porque,
      juntados,
      pasos,
      base,
      probada,
      fase: 'completa',
      puntos: puntosDe(base, pasos, commit),
      fallan: [],
      busca: [],
      cortes: 0,
    }
    c.base = commit
    c.probada = false
    c.desde = ahora
    c.juntados = []
    c.pasos = []
    delete c.cortada
  })
}

// ── Qué se corre ─────────────────────────────────────────────────────────────────────────────────────────────────

/** El punto que se prueba ahora: la mitad de lo que falta mirar de la primera sin resolver. */
function puntoDeAhora(p: Probando): number {
  const b = p.busca.find((x) => x.mal - x.bien > 1)
  return b ? Math.floor((b.bien + b.mal) / 2) : p.puntos.length - 1
}

/** Las que se prueban en esa corrida: todas las que aprovechan el mismo punto. */
function pruebasDeAhora(p: Probando): string[] {
  if (p.fase !== 'busca') return p.fallan
  const i = puntoDeAhora(p)
  return p.busca.filter((b) => b.bien < i && i < b.mal).map((b) => b.prueba)
}

const sePuedeNombrar = (archivo: string) => /^[\w@./+ ()[\]-]+$/.test(archivo)

/** La orden que corre solo esas. */
export function ordenDe(r: ReglaCompleta, pruebas: readonly string[]): string {
  if (!r.repetir || !pruebas.length || pruebas.includes(TODAS)) return r.orden
  return r.repetir.replaceAll('{pruebas}', pruebas.map((x) => (/[ ()]/.test(x) ? `"${x}"` : x)).join(' '))
}

/** Lo que hay que correr ahora y en qué commit; null si no se está probando nada o ya corre. */
export function corridaQueSigue(c: Completa, r: ReglaCompleta): { orden: string; commit: string } | null {
  const p = c.probando
  if (!p || p.corre) return null
  return {
    orden: p.fase === 'completa' ? r.orden : ordenDe(r, pruebasDeAhora(p)),
    commit: p.puntos[p.fase === 'busca' ? puntoDeAhora(p) : p.puntos.length - 1]?.commit ?? p.commit,
  }
}

/** Empezó a correr. */
export function completaCorre(
  d: DatosEncargos,
  proyecto: string,
  corre: { pid: number; nacio: number },
): DatosEncargos {
  return con(d, proyecto, (c) => {
    if (c.probando) c.probando.corre = { pid: corre.pid, nacio: corre.nacio }
  })
}

// ── Cómo salió ───────────────────────────────────────────────────────────────────────────────────────────────────

/** Los archivos de pruebas que dicen que fallaron (Vitest y Jest: «FAIL  tests/a.test.ts > …»); `TODAS` si no se sabe. */
export function lasQueFallaron(salida: string): string[] {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: los colores de la consola
  const limpia = salida.replace(/\u001b\[[0-9;]*m/g, '')
  const archivos = [
    ...limpia.matchAll(/^\s*FAIL\s+(?:\|[^|\r\n]+\|\s+)?(.+?\.(?:test|spec)\.[cm]?[jt]sx?)(?=\s|$)/gm),
  ].map((m) => (m[1] as string).replace(/\\/g, '/'))
  const unos = [...new Set(archivos)]
  // Un error suelto no es de ningún archivo: repetir solo los que se nombran lo escondería.
  const suelto = /Unhandled (?:Errors?|Rejection)/i.test(limpia)
  return !unos.length || suelto || unos.length > MAXIMO_ARCHIVOS || !unos.every(sePuedeNombrar)
    ? [TODAS]
    : unos
}

/** De las que se corrieron, las que fallaron. */
function fallaronDe(corridas: readonly string[], codigo: number, salida: string): string[] {
  if (codigo === 0) return []
  // En un commit de antes la prueba todavía no existía: ahí no fallaba.
  if (/No test files found/i.test(salida)) return []
  const dichas = lasQueFallaron(salida)
  return corridas.filter((x) => x === TODAS || dichas.includes(TODAS) || dichas.includes(x))
}

interface Resuelta {
  datos: DatosEncargos
  /** Terminó, con lo que hay que encargar y contar, y cómo se buscó. */
  termino?: { ultima: UltimaCompleta; probo: Probando }
}

function terminar(
  c: Completa,
  p: Probando,
  como: UltimaCompleta['como'],
  ahora: number,
  fallas: FallaCompleta[] = [],
): UltimaCompleta {
  c.ultima = { cuando: ahora, commit: p.commit, como, juntados: p.juntados, fallas }
  delete c.probando
  return c.ultima
}

/** Junta las resueltas por quien las rompió. */
function porCulpable(c: Completa, p: Probando): FallaCompleta[] {
  const fallas: FallaCompleta[] = []
  const sumar = (prueba: string, f: Omit<FallaCompleta, 'pruebas'>) => {
    const ya = fallas.find(
      (x) => x.encargo === f.encargo && x.arreglo === f.arreglo && x.deAntes === f.deAntes,
    )
    if (ya) ya.pruebas.push(prueba)
    else fallas.push({ pruebas: [prueba], ...f })
  }
  for (const prueba of p.fallan) {
    const b = p.busca.find((x) => x.prueba === prueba)
    const arreglo = c.rojas.find((r) => r.prueba === prueba)?.arreglo
    if (!b) sumar(prueba, { deAntes: true, ...(arreglo ? { arreglo } : {}) })
    else if (b.mal - b.bien > 1) sumar(prueba, {})
    else if (b.mal === 0) sumar(prueba, { deAntes: true })
    else {
      const encargo = p.puntos[b.mal]?.encargo
      sumar(prueba, encargo ? { encargo } : {})
    }
  }
  return fallas
}

function cerrarEnRojo(c: Completa, p: Probando, ahora: number): UltimaCompleta {
  const fallas = porCulpable(c, p)
  c.probada = true
  c.rojas = p.fallan.map((prueba) => {
    const arreglo = fallas.find((f) => f.pruebas.includes(prueba))?.arreglo
    return { prueba, ...(arreglo ? { arreglo } : {}) }
  })
  return terminar(c, p, 'mal', ahora, fallas)
}

/**
 * Terminó lo que corría. `codigo`: sin él, se cortó. La completa en rojo se repite una vez, solo lo que falló; si vuelve a
 * fallar, se busca por mitades en qué cambio empezó.
 */
export function completaSalio(
  d: DatosEncargos,
  proyecto: string,
  salio: { codigo?: number; texto: string; salida?: string },
  ahora: number,
): Resuelta {
  let ultima: UltimaCompleta | undefined
  let probo: Probando | undefined
  const datos = con(d, proyecto, (c) => {
    const p = c.probando
    if (!p) return
    probo = p
    const corridas = pruebasDeAhora(p)
    const punto = puntoDeAhora(p)
    delete p.corre
    if (salio.codigo === undefined) {
      p.cortes++
      if (p.cortes < MAXIMO_CORTES) return
      // Ya se sabe que falla: lo que faltó es saber desde cuándo.
      if (p.fase === 'busca') ultima = cerrarEnRojo(c, p, ahora)
      else {
        c.juntados = [...p.juntados, ...c.juntados]
        c.pasos = [...p.pasos, ...c.pasos]
        c.base = p.base
        c.probada = p.probada
        c.cortada = c.juntados.length
        ultima = terminar(c, p, 'cortada', ahora)
      }
      return
    }
    p.cortes = 0
    if (p.fase === 'completa') {
      if (salio.codigo === 0) {
        c.probada = true
        c.rojas = []
        ultima = terminar(c, p, 'bien', ahora)
        return
      }
      p.fallan = lasQueFallaron(salio.texto)
      p.fase = 'repite'
      if (salio.salida) p.salida = salio.salida
      return
    }
    const fallaron = fallaronDe(corridas, salio.codigo, salio.texto)
    if (p.fase === 'repite') {
      if (!fallaron.length) {
        c.probada = true
        c.rojas = []
        ultima = terminar(c, p, 'falsa', ahora, [{ pruebas: p.fallan }])
        return
      }
      p.fallan = fallaron
      if (salio.salida) p.salida = salio.salida
      p.fase = 'busca'
      p.busca = fallaron
        .filter((prueba) => !c.rojas.some((r) => r.prueba === prueba))
        .map((prueba) => ({ prueba, bien: p.probada ? 0 : -1, mal: p.puntos.length - 1 }))
    } else
      for (const b of p.busca) {
        if (!corridas.includes(b.prueba)) continue
        if (fallaron.includes(b.prueba)) b.mal = punto
        else b.bien = punto
      }
    if (!p.busca.some((b) => b.mal - b.bien > 1)) ultima = cerrarEnRojo(c, p, ahora)
  })
  return { datos, ...(ultima && probo ? { termino: { ultima, probo } } : {}) }
}

// ── Lo que se encarga y se cuenta ────────────────────────────────────────────────────────────────────────────────

const nombrar = (pruebas: readonly string[], n = 8): string =>
  pruebas.includes(TODAS)
    ? 'las pruebas completas'
    : `${pruebas
        .slice(0, n)
        .map((x) => `\`${x}\``)
        .join(', ')}${pruebas.length > n ? ` y ${pruebas.length - n} más` : ''}`

/** El encargo que arregla lo que rompió otro, para su frente. */
export function encargoDeArreglo(
  e: Encargo,
  f: FallaCompleta,
  p: Pick<Probando, 'puntos' | 'busca' | 'salida'>,
  r: ReglaCompleta,
): Borrador {
  const b = p.busca.find((x) => x.prueba === f.pruebas[0])
  const [bien, mal] = [p.puntos[b?.bien ?? 0]?.commit, p.puntos[b?.mal ?? 0]?.commit]
  const todas = f.pruebas.includes(TODAS)
  const cuales = todas
    ? 'las pruebas completas'
    : f.pruebas.length === 1
      ? `la prueba ${f.pruebas[0]?.replace(/^.*\//, '').replace(/\.(?:test|spec)\.\w+$/, '')}`
      : `${f.pruebas.length} pruebas`
  return {
    proyecto: e.proyecto,
    frente: e.frente,
    titulo: `Arreglar ${cuales}, que rompió ${e.id}`,
    lograr:
      `Que ${f.pruebas.length === 1 ? 'vuelva' : 'vuelvan'} a pasar: ${nombrar(f.pruebas, MAXIMO_ARCHIVOS)}. ` +
      `Empezó con lo que juntó ${e.id} «${e.titulo}». Corrige la causa; si la prueba quedó vieja por un cambio pedido, ` +
      'ponla al día sin aflojar lo que comprueba.',
    sabe:
      'Lo encontró Iridium en las pruebas completas, que corre cada tantos encargos juntados. Falló dos veces, la segunda ' +
      `repetida sola.${bien && mal ? ` Con \`${bien.slice(0, 10)}\` pasaba y con \`${mal.slice(0, 10)}\` falla: \`git diff ${bien.slice(0, 10)} ${mal.slice(0, 10)}\` es lo que cambió.` : ''}` +
      `${p.salida ? ` Cómo falló, en \`${p.salida}\`.` : ''}`,
    comprobar: `\`${ordenDe(r, f.pruebas)}\` termina bien, con los tipos y el lint.`,
    noTocar: 'No quites ni aflojes pruebas para que pasen.',
    cambia: [...new Set([...loQueCambia(e), ...f.pruebas.filter((x) => x !== TODAS)])],
    trae: [],
    entrega: [],
    motor: false,
    tamano: 'chico',
    despuesDe: [],
  }
}

/** Anota en qué encargo quedó el arreglo de unas. */
export function anotarArreglo(
  d: DatosEncargos,
  proyecto: string,
  pruebas: readonly string[],
  arreglo: string,
): DatosEncargos {
  return con(d, proyecto, (c) => {
    for (const r of c.rojas) if (pruebas.includes(r.prueba)) r.arreglo = arreglo
    for (const f of c.ultima?.fallas ?? [])
      if (f.pruebas.some((x) => pruebas.includes(x))) f.arreglo = arreglo
  })
}

/** Lo que tiene que saber el chat del proyecto de la que terminó; null si no hay nada que decidir. */
export function avisoDeCompleta(
  d: DatosEncargos,
  proyecto: string,
  u: UltimaCompleta,
): { corto: string; texto: string } | null {
  if (u.como === 'cortada')
    return {
      corto: 'las pruebas completas no se pudieron terminar',
      texto:
        'Las pruebas completas se cortaron dos veces sin terminar: no se sabe si lo juntado anda. Iridium las vuelve a ' +
        'correr cuando se junte otro encargo',
    }
  if (u.como !== 'mal') return null
  const abierto = (id: string) => d.encargos.some((e) => e.id === id && !terminado(e))
  const lineas = (completaDe(d, proyecto)?.ultima ?? u).fallas.flatMap((f) => {
    const que = nombrar(f.pruebas)
    if (f.encargo)
      return `${que}: lo rompió ${f.encargo}. ${
        f.arreglo
          ? `${f.arreglo} lo arregla y ya está en la cola`
          : 'No se pudo dejar el encargo que lo arregla: déjalo tú'
      }`
    if (f.deAntes)
      return f.arreglo && abierto(f.arreglo)
        ? []
        : `${que}: ya fallaba antes de estos encargos${f.arreglo ? `, y ${f.arreglo} no lo arregló` : ''}. Encárgalo tú`
    return `${que}: no se pudo saber qué encargo fue. Puede ser algo guardado fuera de los encargos. Encárgalo tú`
  })
  if (!lineas.length) return null
  return {
    corto: 'las pruebas completas salieron en rojo',
    texto: `Las pruebas completas salieron en rojo en ${u.commit.slice(0, 8)} (${u.juntados.join(', ')}), y repetidas solas volvieron a fallar: ${lineas.join('. ')}`,
  }
}

// ── Lo que se ve ─────────────────────────────────────────────────────────────────────────────────────────────────

const FASE: Record<Probando['fase'], string> = {
  completa: 'Corren las pruebas completas',
  repite: 'Algunas pruebas fallaron: se repiten solas',
  busca: 'Algo falla: se busca qué encargo lo rompió',
}

const cuantas = (fallas: readonly FallaCompleta[]): string => {
  const n = fallas.flatMap((f) => f.pruebas)
  return n.includes(TODAS)
    ? 'algo falló'
    : n.length === 1
      ? 'falló 1 archivo'
      : `fallaron ${n.length} archivos`
}

/** Cómo salió la última, en palabras del usuario, sin cuándo. */
function comoSalio(u: UltimaCompleta): string {
  if (u.como === 'bien') return 'salió bien'
  if (u.como === 'cortada') return 'se cortó sin terminar'
  if (u.como === 'falsa') return `salió bien: ${cuantas(u.fallas)} y, al repetirlo solo, pasó`
  const arreglan = [...new Set(u.fallas.flatMap((f) => f.arreglo ?? []))]
  return `salió en rojo: ${cuantas(u.fallas)}${arreglan.length ? `. Lo arregla ${arreglan.join(' y ')}` : ''}`
}

/** Cuántos van y cómo salió la última. */
export function verCompleta(
  c: Completa,
  r: ReglaCompleta,
): { titulo: string; detalle: string; cuando?: number; mal?: true } {
  const p = c.probando
  const van = `${c.juntados.length} de ${r.cada} encargos juntados`
  return {
    titulo: p
      ? p.corre || p.fase !== 'completa'
        ? FASE[p.fase]
        : 'Las pruebas completas esperan su turno'
      : van,
    detalle:
      (p ? `Porque ${p.porque}. Para la próxima: ${van}. ` : '') +
      (c.ultima ? `La última ${comoSalio(c.ultima)}` : 'Todavía no corrieron'),
    ...(c.ultima ? { cuando: c.ultima.cuando } : {}),
    ...(c.ultima?.como === 'mal' ? { mal: true as const } : {}),
  }
}
