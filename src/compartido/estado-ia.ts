// Cómo está cada IA (T-440, D-479): trabajando, con un programa suyo corriendo, en la fila de un turno o esperando
// seguir. Una sola regla para las pestañas, la tarjeta, el robot, Frentes, el chat y el celular: lo único que gira es una
// IA encendida. Cada una está en un solo estado, el primero que valga en ese orden.
import type { ProgramaEnMarcha } from './avanzando'
import { avanceDe } from './avanzando'
import {
  type AhoraEncargos,
  type EncargoVisto,
  haceCuanto,
  ordenCorta,
  type PuestoVisto,
  type RecursoVisto,
  type ResumenEncargos,
  type TurnoEsperado,
} from './encargos-vista'
import { fondoCorto } from './fondo'
import { claveChat } from './pestanas-chat'
import type { FichaSesion } from './puente'

export type EstadoIA =
  | { e: 'trabaja' }
  /** Corre algo suyo con ella quieta. `fondo`: lo dejó de fondo, y puede ser otra IA (un ayudante). */
  | {
      e: 'programa'
      que: 'pruebas' | 'motor' | 'fondo'
      /** Desde cuándo; null si no se sabe. */
      desde: number | null
      /** Cuánto suele tardar esa misma orden (ms). */
      suele?: number
      /** Vuelve sola al terminar. */
      sigue: boolean
      /** Lo que corre, entero. */
      ordenes: string[]
    }
  | {
      e: 'fila'
      recurso: RecursoVisto
      lugar: number
      /** Ya cerró su encargo: solo falta juntarlo. */
      cerrado?: true
      /** Lo que además la frena, si no es solo que otro tiene el turno. */
      porque?: string
    }
  /** Empezó y todavía no le toca seguir: que haya lugar, que se libere uso. */
  | { e: 'espera'; porque: string }
  /** No sigue hasta que se resuelva algo (la papelera llena). */
  | { e: 'frenado'; porque: string }

export type Programa = Extract<EstadoIA, { e: 'programa' }>
export type EnFila = Extract<EstadoIA, { e: 'fila' }>

/** Una IA con algo en marcha: quién es y cómo está. */
export interface IaEnMarcha<E extends EstadoIA = EstadoIA> {
  /** La carpeta de su conversación. */
  ruta: string
  proyecto: string
  /** La carpeta del frente en `docs/modulos/`; null, el chat del proyecto. */
  frente: string | null
  /** Trabaja en una copia: su conversación es la de su frente. */
  enCopia: boolean
  estado: E
  /** El paso del avance solo que trabaja. */
  avance: string | null
  resumiendo: boolean
}

const FILA_DE: Record<RecursoVisto, string> = {
  pruebas: 'de las pruebas',
  motor: 'del motor',
  carpeta: 'de la carpeta',
}
/** El orden en que se muestran las filas. */
const RECURSOS: readonly RecursoVisto[] = ['pruebas', 'motor', 'carpeta']

export const nombreDeFila = (r: RecursoVisto): string => `En la fila ${FILA_DE[r]}`
export const lugarEnFila = (n: number): string => `${n}.º`

/** Los turnos que se esperan en todos los proyectos, de lo que la ventana sabe de sus encargos (T-404). */
export const turnosEsperados = (encargos: readonly ResumenEncargos[]): TurnoEsperado[] =>
  encargos.flatMap((r) => r.turnos ?? [])

/** El de una conversación por lo que dejó de fondo o los programas que lanzó; null si no corre nada suyo. */
function programaDe(ficha: FichaSesion | null, suyos: readonly ProgramaEnMarcha[]): Programa | null {
  const fondo = ficha?.fondo ?? []
  const primero = [...suyos].sort((a, b) => a.desde - b.desde)[0]
  if (fondo.length > 0)
    return {
      e: 'programa',
      que: 'fondo',
      desde: ficha?.fondoDesde ?? null,
      sigue: true,
      ordenes: [...fondo, ...suyos.map((p) => p.orden)],
    }
  if (!primero) return null
  return {
    e: 'programa',
    que: primero.turno,
    desde: primero.desde,
    ...(primero.suele && suyos.length === 1 ? { suele: primero.suele } : {}),
    sigue: suyos.every((p) => p.sigue),
    ordenes: suyos.map((p) => p.orden),
  }
}

const deTurno = (t: TurnoEsperado): EstadoIA =>
  t.lugar === null
    ? { e: 'frenado', porque: t.espera }
    : {
        e: 'fila',
        recurso: t.recurso,
        lugar: t.lugar,
        ...(t.cerrado ? { cerrado: true as const } : {}),
        ...(t.porque ? { porque: t.porque } : {}),
      }

/** Las IA con algo en marcha en todos los proyectos, una sola vez cada una. La que terminó o falló no está. */
export function iasEnMarcha(
  fichas: readonly FichaSesion[],
  programas: readonly ProgramaEnMarcha[],
  turnos: readonly TurnoEsperado[] = [],
): IaEnMarcha[] {
  const ias = new Map<string, IaEnMarcha>()
  const sumar = (
    ruta: string,
    proyecto: string,
    frente: string | null | undefined,
    estado: EstadoIA,
    f: FichaSesion | null,
  ) => {
    const enCopia = claveChat(ruta) !== claveChat(proyecto)
    ias.set(claveChat(ruta), {
      ruta,
      proyecto,
      frente: enCopia ? (frente ?? null) : null,
      enCopia,
      estado,
      avance: f && avanceDe(f),
      resumiendo: estado.e === 'trabaja' && !!f?.resumiendo,
    })
  }
  const de = (ruta: string) => programas.filter((p) => claveChat(p.copia) === claveChat(ruta))
  // La ficha de un turno terminado ya no dice su frente: lo dice el encargo.
  const frenteDe = (ruta: string) =>
    de(ruta)[0]?.frente ?? turnos.find((t) => claveChat(t.copia) === claveChat(ruta))?.frente
  for (const f of fichas) {
    const estado: EstadoIA | null = f.estado === 'trabajando' ? { e: 'trabaja' } : programaDe(f, de(f.ruta))
    if (estado) sumar(f.ruta, f.deProyecto ?? f.ruta, f.frente ?? frenteDe(f.ruta), estado, f)
  }
  for (const p of programas) {
    if (ias.has(claveChat(p.copia))) continue
    const estado = programaDe(null, de(p.copia))
    if (estado) sumar(p.copia, p.proyecto, p.frente, estado, null)
  }
  for (const t of turnos)
    if (!ias.has(claveChat(t.copia))) sumar(t.copia, t.proyecto, t.frente, deTurno(t), null)
  return [...ias.values()]
}

/** El estado de una conversación, por su carpeta; null si no tiene nada en marcha. */
export const estadoDe = (ias: readonly IaEnMarcha[], ruta: string): EstadoIA | null =>
  ias.find((x) => claveChat(x.ruta) === claveChat(ruta))?.estado ?? null

export const delProyecto = (ias: readonly IaEnMarcha[], proyecto: string): IaEnMarcha[] =>
  ias.filter((x) => claveChat(x.proyecto) === claveChat(proyecto))

const es =
  <T extends EstadoIA>(e: T['e']) =>
  (x: IaEnMarcha): x is IaEnMarcha<T> =>
    x.estado.e === e

/** Las mismas, separadas: las encendidas, las que corren un programa y las de cada fila, en su orden de verdad. */
export interface Separadas {
  trabajan: IaEnMarcha[]
  programas: IaEnMarcha<Programa>[]
  fila: IaEnMarcha<EnFila>[]
}
export function separar(ias: readonly IaEnMarcha[]): Separadas {
  return {
    // Primero el chat del proyecto y después sus frentes.
    trabajan: ias
      .filter(es<Extract<EstadoIA, { e: 'trabaja' }>>('trabaja'))
      .sort((a, b) => Number(a.enCopia) - Number(b.enCopia)),
    programas: ias.filter(es<Programa>('programa')),
    // La carpeta y las pruebas tienen una fila por proyecto (D-486): cada una junta. La del motor es una sola.
    fila: ias
      .filter(es<EnFila>('fila'))
      .sort(
        (a, b) =>
          (a.estado.recurso === b.estado.recurso && a.estado.recurso !== 'motor'
            ? claveChat(a.proyecto).localeCompare(claveChat(b.proyecto))
            : 0) || porFila(a.estado, b.estado),
      ),
  }
}

const porFila = (a: EnFila, b: EnFila) =>
  RECURSOS.indexOf(a.recurso) - RECURSOS.indexOf(b.recurso) || a.lugar - b.lugar

/** Lo que está en alguna fila, agrupado por cuál. */
export function porRecurso<T>(lista: readonly T[], cual: (x: T) => RecursoVisto): [RecursoVisto, T[]][] {
  return RECURSOS.map((r): [RecursoVisto, T[]] => [r, lista.filter((x) => cual(x) === r)]).filter(
    ([, xs]) => xs.length > 0,
  )
}

// ── Cómo se dice ─────────────────────────────────────────────────────────────────────────────────────────────────

const enMinuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
const sinPunto = (t: string) => t.replace(/\.$/, '')
const minutos = (ms: number) => Math.max(1, Math.round(ms / 60_000))

/** «6 min», para la marca y la tarjeta; vacío si no se sabe desde cuándo. */
export const cuantoLleva = (p: Programa, ahora: number): string =>
  p.desde === null ? '' : haceCuanto(p.desde, ahora)

/** «hace 6 min; suelen tardar 8»; sin las corridas de antes, solo lo que lleva. */
export function tiempoDe(p: Programa, ahora: number): string {
  if (p.desde === null) return ''
  const van = haceCuanto(p.desde, ahora)
  const hace = `hace ${van === 'recién' ? 'un momento' : van}`
  if (!p.suele) return hace
  const n = minutos(p.suele)
  // Con las dos en minutos, la unidad se dice una vez.
  const cuanto = /^\d+ min$/.test(van) && n < 60 ? `${n}` : haceCuanto(0, n * 60_000)
  return `${hace}; ${p.que === 'pruebas' ? 'suelen' : 'suele'} tardar ${cuanto}`
}

/** Qué corre, sin su tiempo: «Corren sus pruebas». */
export function queCorre(p: Programa): string {
  if (p.que === 'fondo') return 'Corre lo que dejó de fondo'
  if (p.ordenes.length > 1) return `Corren ${p.ordenes.length} programas suyos`
  return p.que === 'pruebas' ? 'Corren sus pruebas' : 'Corre su programa con el motor'
}

/** Lo que dice la marca al pasar el mouse, y la línea del chat: siempre lo mismo. Sin punto final. */
export function decir(estado: EstadoIA, ahora: number): string {
  switch (estado.e) {
    case 'trabaja':
      return 'La IA está trabajando'
    case 'programa': {
      const tiempo = tiempoDe(estado, ahora)
      const corre = `${queCorre(estado)}${tiempo && ` ${tiempo}`}`
      // Un ayudante de fondo es otra IA, y la suya sigue abierta: no se dice que está apagada.
      if (estado.que === 'fondo')
        return `${corre}: ${sinPunto(fondoCorto(estado.ordenes))}. La IA vuelve sola cuando termine`
      return `${corre}. La IA está apagada${estado.sigue ? ' y vuelve sola' : ''}`
    }
    case 'fila': {
      const donde = `${lugarEnFila(estado.lugar)} en la fila ${FILA_DE[estado.recurso]}`
      const porque = estado.porque ? `. ${sinPunto(estado.porque)}` : ''
      return `${donde}${porque}. ${
        estado.cerrado
          ? 'La IA ya terminó: falta juntar lo que hizo'
          : 'La IA está apagada y vuelve sola cuando le toque'
      }`
    }
    case 'espera':
      return `${sinPunto(estado.porque)}. La IA está apagada y vuelve sola`
    case 'frenado':
      return sinPunto(estado.porque)
  }
}

/** Lo mismo en medio de una frase: «Armas, corren sus pruebas…». */
export const dicho = (estado: EstadoIA, ahora: number): string => enMinuscula(decir(estado, ahora))

/** Lo que corre o espera, entero: para el mouse donde ya se leyó lo demás. */
export const entero = (estado: EstadoIA): string =>
  estado.e === 'programa' ? estado.ordenes.join('\n\n') : ''

/** «comercio-entre-jugadores» → «Comercio entre jugadores», hasta leer el nombre de verdad. */
export function nombreDeCarpeta(frente: string): string {
  const t = frente.replaceAll('-', ' ')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

const quien = (x: IaEnMarcha) => (x.enCopia ? nombreDeCarpeta(x.frente ?? 'en paralelo') : 'Director')

/** Una línea por IA, para el título de la pestaña y la tarjeta de su proyecto: primero las encendidas. */
export function lineasDe(ias: readonly IaEnMarcha[], ahora: number): string[] {
  const s = separar(ias)
  return [
    ...s.trabajan.map((x) => `${quien(x)}: ${x.avance ? `avanza sola, ${x.avance}` : 'trabajando'}`),
    ...[...s.programas, ...s.fila].map((x) => `${quien(x)}: ${dicho(x.estado, ahora)}`),
  ]
}

/** «1 IA trabajando, 1 programa corriendo y 3 en la fila»; sin ninguna encendida, «Nadie trabaja: 3 en la fila». */
export function textoSeparadas(s: Separadas): string {
  const [n, p, f] = [s.trabajan.length, s.programas.length, s.fila.length]
  const partes = [
    n > 0 && `${n} IA trabajando`,
    p > 0 && `${p} ${p === 1 ? 'programa' : 'programas'} corriendo`,
    f > 0 && `${f} en la fila`,
  ].filter((x): x is string => !!x)
  const ultima = partes.pop() ?? ''
  const juntas = partes.length ? `${partes.join(', ')} y ${ultima}` : ultima
  const proyectos = new Set([...s.trabajan, ...s.programas, ...s.fila].map((x) => claveChat(x.proyecto))).size
  return `${n === 0 && juntas ? 'Nadie trabaja: ' : ''}${juntas}${proyectos > 1 ? ` en ${proyectos} proyectos` : ''}`
}

// ── Los encargos ─────────────────────────────────────────────────────────────────────────────────────────────────

/** Cómo está un encargo abierto; null si todavía no empezó. Frenado manda: aunque su IA escriba, no avanza (T-407). */
export function estadoDeEncargo(
  a: AhoraEncargos,
  e: EncargoVisto,
  ias: readonly IaEnMarcha[],
): EstadoIA | null {
  if (e.frenado) return { e: 'frenado', porque: e.espera ?? 'Frenado' }
  const suyo = e.copia ? estadoDe(ias, e.copia) : null
  if (suyo) return suyo
  // La lista y las fichas llegan por separado: por un momento una puede ir adelante de la otra.
  if (a.trabajando.includes(e)) return { e: 'trabaja' }
  if (a.frenada || !e.empezo) return null
  return { e: 'espera', porque: e.espera ?? 'Sigue en un momento' }
}

/** Un renglón de una fila. Con `e`, el encargo que espera ahí; sin él, alguien que solo ocupa su lugar (E-213). */
export interface RenglonFila {
  p: PuestoVisto
  e?: EncargoVisto
  estado?: EnFila
}

/** Si espera en esa fila, y no solo ocupa un lugar: un encargo con su IA apagada, o lo que pidió el chat del proyecto. */
export const esperaAhi = (x: RenglonFila): boolean =>
  x.e !== undefined || ((x.p.quien === 'chat' || x.p.quien === 'corrida') && !x.p.en)

/** Las filas de los turnos en el orden en que se reparte, sin saltar lugares: con los de otros y lo del chat. */
function filasDe(a: AhoraEncargos, suyos: readonly { e: EncargoVisto; estado: EnFila }[]) {
  return RECURSOS.flatMap((r): [RecursoVisto, RenglonFila[]][] => {
    const faltan = new Map(suyos.filter((x) => x.estado.recurso === r).map((x) => [x.e.id, x]))
    const renglones = a.filas[r].map((p): RenglonFila => {
      const x = p.id === undefined ? undefined : faltan.get(p.id)
      if (x) faltan.delete(x.e.id)
      return { p, ...x }
    })
    // La fila y las marcas llegan por separado: por un momento una puede ir adelante de la otra.
    for (const x of [...faltan.values()].sort((b, c) => b.estado.lugar - c.estado.lugar))
      renglones.push({
        p: { lugar: x.estado.lugar, quien: 'encargo', id: x.e.id, titulo: x.e.titulo, desde: x.e.desde },
        ...x,
      })
    const hasta = renglones.findLastIndex(esperaAhi)
    return hasta < 0 ? [] : [[r, renglones.slice(0, hasta + 1)]]
  })
}

/** Una IA sin encargo abierto (E-213): de un frente abierto a mano, o `cerrado`, la de un encargo que ya terminó. */
export type AMano = IaEnMarcha<Extract<EstadoIA, { e: 'trabaja' }> | Programa> & { cerrado?: true }

/**
 * Las encendidas o con un programa suyo que ningún encargo de «Ahora» muestra. Al arrancar un encargo su IA se ve antes
 * que él: por eso la de una copia de encargo no cuenta mientras su frente tenga uno abierto.
 */
export function abiertasAMano(
  a: AhoraEncargos,
  ias: readonly IaEnMarcha[],
  proyecto: string,
  copias: readonly { carpeta: string; frente: string; deEncargo?: boolean }[],
): AMano[] {
  const abiertos = [...a.trabajando, ...a.cola, ...a.necesita.flatMap((n) => n.encargo ?? [])]
  return delProyecto(ias, proyecto).flatMap((x): AMano[] => {
    if (!x.enCopia || (x.estado.e !== 'trabaja' && x.estado.e !== 'programa')) return []
    const copia = copias.find((c) => claveChat(c.carpeta) === claveChat(x.ruta))
    const suyo = abiertos.some(
      (e) =>
        (e.copia !== undefined && claveChat(e.copia) === claveChat(x.ruta)) ||
        (copia?.deEncargo && e.frente === copia.frente),
    )
    if (!copia || suyo) return []
    return [
      {
        ...x,
        estado: x.estado,
        frente: copia.frente,
        ...(copia.deEncargo ? { cerrado: true as const } : {}),
      },
    ]
  })
}

export interface AhoraRepartido {
  trabajan: EncargoVisto[]
  programas: { e: EncargoVisto; estado: Programa }[]
  filas: [RecursoVisto, RenglonFila[]][]
  frenados: EncargoVisto[]
  /** Empezaron y esperan lugar o uso para seguir. */
  porSeguir: EncargoVisto[]
  porEmpezar: EncargoVisto[]
}

/** Los bloques de «Ahora» en Frentes. */
export function repartirAhora(a: AhoraEncargos, ias: readonly IaEnMarcha[]): AhoraRepartido {
  const r: AhoraRepartido = {
    trabajan: [],
    programas: [],
    filas: [],
    frenados: [],
    porSeguir: [],
    porEmpezar: [],
  }
  const fila: { e: EncargoVisto; estado: EnFila }[] = []
  for (const e of [...a.trabajando, ...a.cola]) {
    const estado = estadoDeEncargo(a, e, ias)
    if (estado === null) r.porEmpezar.push(e)
    else if (estado.e === 'trabaja') r.trabajan.push(e)
    else if (estado.e === 'programa') r.programas.push({ e, estado })
    else if (estado.e === 'fila') fila.push({ e, estado })
    else if (estado.e === 'frenado') r.frenados.push(e)
    else r.porSeguir.push(e)
  }
  r.filas = filasDe(a, fila)
  return r
}

/** Lo que corre un encargo, como se lee en un renglón: «Sus pruebas, hace 6 min; suelen tardar 8». */
export function detalleDePrograma(p: Programa, ahora: number): string {
  const que =
    p.que === 'fondo'
      ? 'Lo que dejó de fondo'
      : p.ordenes.length > 1
        ? `${p.ordenes.length} programas`
        : p.que === 'pruebas'
          ? 'Sus pruebas'
          : 'Su programa, con el motor'
  const tiempo = tiempoDe(p, ahora)
  return `${que}${tiempo && `, ${tiempo}`}: ${p.que === 'fondo' ? fondoCorto(p.ordenes) : p.ordenes.map(ordenCorta).join(' · ')}`
}
