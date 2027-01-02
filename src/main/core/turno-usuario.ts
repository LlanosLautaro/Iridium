// El turno del usuario con la PC (T-472, AB-I4, `modulos/abrir/turno-usuario.md`), sin disco: qué lleva `encargos.json`,
// a quién frena, cuándo le toca, cuándo se le pregunta si sigue y cuándo se suelta. Recibe los datos y la hora; quien lo
// hace andar es `app/turno-usuario.ts`, y a los encargos los frena `trabaDelPedido` (`core/encargos.ts`).
import {
  alguienEspera,
  type EnLaPc,
  type EsperanLaPc,
  faltaDeTodo,
  LARGA_MS,
  type TurnoUsuarioVisto,
} from '../../compartido/turno-usuario'
import { sueleTardar } from './ahora'
import {
  COMPLETA,
  type DatosEncargos,
  esDelChat,
  type Pedido,
  type Programa,
  parado,
  pedidos,
  type Quien,
} from './encargos'

/**
 * Lo que se guarda. `pide`: la espera; `toma`: ya es suya. AB-I4 pide siempre la PC entera; «solo el motor» llega con
 * AB-I5, y una versión que no lo conoce lo lee como la PC entera, que frena de más y nunca de menos.
 */
export interface TurnoUsuario {
  pide?: 'pc'
  toma?: 'pc'
  /** Cuándo la pidió. Desde acá nada pesado empieza. */
  pidio: number
  /** Cuándo fue suya. */
  dio?: number
  /** La última vez que abrió algo desde Iridium con el turno en la mano. */
  abrio?: number
  /** Desde cuándo está la pregunta sin contestar, y por qué salió. */
  pregunto?: { cuando: number; por: PorQuePregunta }
  /** Contestó que sigue: hasta acá no se le vuelve a preguntar. */
  sigueHasta?: number
  /** La última vez que Iridium estuvo abierto con esto: cuánto estuvo cerrado. */
  visto: number
}
type PorQuePregunta = NonNullable<TurnoUsuarioVisto['pregunta']>['por']

/** Un rato en que la PC fue del usuario, o la esperaba: no cuenta como espera de los demás (D-487). */
export interface Pausa {
  desde: number
  hasta: number
}

/** Lo que tardaron los últimos armados de cada app: no pasan por los encargos, que guardan lo de sus corridas. */
export interface TardoArmado {
  clave: string
  ms: number[]
}

/** Los tiempos de las reglas. Las pruebas con la app abierta los acortan. */
export interface PlazosDelTurno {
  /** Sin abrir nada desde Iridium. */
  sinAbrir: number
  /** Con algo abierto y sin tocar la PC. */
  sinTocar: number
  /** Sin contestar. */
  respuesta: number
  /** Después de contestar que sigue. */
  sigue: number
  /** Con Iridium cerrado, cuánto conserva el lugar quien esperaba. */
  lugar: number
}
const MIN = 60_000
export const PLAZOS_DEL_TURNO: PlazosDelTurno = {
  sinAbrir: 10 * MIN,
  sinTocar: 15 * MIN,
  respuesta: 10 * MIN,
  sigue: 30 * MIN,
  lugar: 120 * MIN,
}
export const plazosDelTurnoRapidos = (veces: number): PlazosDelTurno => {
  const entre = Number.isFinite(veces) && veces >= 1 ? veces : 1
  return Object.fromEntries(
    Object.entries(PLAZOS_DEL_TURNO).map(([k, v]) => [k, Math.round(v / entre)]),
  ) as unknown as PlazosDelTurno
}

export const ESPERA_AL_USUARIO = 'Espera a que el usuario termine de probar'
/** Cuántos ratos se recuerdan: alcanza para lo que puede llevar esperando un encargo. */
const PAUSAS = 50
/** Cuántos armados de cada app se miran, como las corridas (`sueleTardar`). */
const ARMADOS = 9

// ── Leer ─────────────────────────────────────────────────────────────────────────────────────────────────────────

type Suelto = Record<string, unknown>
type DelUsuario = Pick<DatosEncargos, 'usuario' | 'pausas' | 'tardaron'>
const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const POR: readonly PorQuePregunta[] = ['sin-abrir', 'sin-tocar', 'desperto']

/** Lo del usuario en `encargos.json`. Lo que no se entiende se deja afuera: un turno a medias frenaría todo sin dueño. */
export function leerDelUsuario(j: Suelto): DelUsuario {
  const u = j.usuario as Suelto | undefined
  const pausas = (Array.isArray(j.pausas) ? (j.pausas as Suelto[]) : []).flatMap((p) =>
    p && esNumero(p.desde) && esNumero(p.hasta) ? [{ desde: p.desde, hasta: p.hasta }] : [],
  )
  const tardaron = (Array.isArray(j.tardaron) ? (j.tardaron as Suelto[]) : []).flatMap((t) =>
    t && typeof t.clave === 'string' && Array.isArray(t.ms)
      ? [{ clave: t.clave, ms: t.ms.filter(esNumero) }]
      : [],
  )
  const salen: DelUsuario = {
    ...(pausas.length ? { pausas } : {}),
    ...(tardaron.length ? { tardaron } : {}),
  }
  if (!u || typeof u !== 'object' || !esNumero(u.pidio)) return salen
  const toma = u.toma !== undefined && esNumero(u.dio)
  if (!toma && u.pide === undefined) return salen
  const pregunto = u.pregunto as Suelto | undefined
  const por = POR.find((x) => x === pregunto?.por)
  salen.usuario = {
    ...(toma ? { toma: 'pc' as const, dio: u.dio as number } : { pide: 'pc' as const }),
    pidio: u.pidio,
    ...(esNumero(u.abrio) ? { abrio: u.abrio } : {}),
    ...(pregunto && por && esNumero(pregunto.cuando) ? { pregunto: { cuando: pregunto.cuando, por } } : {}),
    ...(esNumero(u.sigueHasta) ? { sigueHasta: u.sigueHasta } : {}),
    visto: esNumero(u.visto) ? u.visto : u.pidio,
  }
  return salen
}

// ── Lo que corre ─────────────────────────────────────────────────────────────────────────────────────────────────

const nombreDeRuta = (ruta: string) => ruta.replace(/[\\/]+$/, '').replace(/^.*[\\/]/, '')

/** Terminó su orden y dejó el motor abierto: molesta igual, y hay que pedir que lo cierren. */
export const motorQueQuedo = (d: DatosEncargos): Programa[] =>
  d.programas.filter((p) => p.turno === 'motor' && p.termino === undefined && p.ordenTermino !== undefined)

function comoSeVe(d: DatosEncargos, p: Programa, ahora: number): EnLaPc {
  const e = d.encargos.find((x) => x.id === p.encargo)
  const suele = sueleTardar(d, p.proyecto, p.orden)
  return {
    que: e
      ? e.titulo
      : p.encargo === COMPLETA
        ? 'Todas las pruebas'
        : p.turno === 'motor'
          ? 'Lo que corre el chat del proyecto'
          : 'Las pruebas que pidió el chat del proyecto',
    de: nombreDeRuta(p.proyecto),
    clase: p.sola ? 'medicion' : p.turno,
    // Una que se lanza en esta vuelta todavía no tiene hora (`repartir`).
    desde: p.nacio || ahora,
    ...(suele === undefined ? {} : { suele }),
    ...(p.ordenTermino === undefined ? {} : { cerrando: true as const }),
  }
}

/** Todo lo pesado que corre ahora, del que más falta al que menos; lo que no se sabe, primero. */
export function loQueCorre(d: DatosEncargos, armados: readonly EnLaPc[], ahora: number): EnLaPc[] {
  const corren = d.programas.filter((p) => p.termino === undefined && p.ordenTermino === undefined)
  const falta = (c: EnLaPc) => faltaDeTodo([c], ahora) ?? Number.POSITIVE_INFINITY
  return [...[...corren, ...motorQueQuedo(d)].map((p) => comoSeVe(d, p, ahora)), ...armados].sort(
    (a, b) => falta(b) - falta(a) || a.desde - b.desde,
  )
}

/** Terminó un armado: cuánto tardó, para el próximo. */
export function anotarArmado(d: DatosEncargos, clave: string, ms: number): DatosEncargos {
  const antes = d.tardaron?.find((t) => t.clave === clave)?.ms ?? []
  const otros = (d.tardaron ?? []).filter((t) => t.clave !== clave)
  return { ...d, tardaron: [...otros, { clave, ms: [...antes, ms].slice(-ARMADOS) }] }
}

/** Cuánto suele tardar ese armado (ms): el del medio de los últimos; undefined si es el primero. */
export function sueleArmar(d: DatosEncargos, clave: string): number | undefined {
  const ms = [...(d.tardaron?.find((t) => t.clave === clave)?.ms ?? [])].sort((a, b) => a - b)
  return ms[Math.floor(ms.length / 2)]
}

// ── A quién frena ────────────────────────────────────────────────────────────────────────────────────────────────

const pesado = (p: Pick<Pedido, 'turnos'>) => p.turnos.some((r) => r !== 'carpeta')

/**
 * Por qué no se le da lo que pide, por el turno del usuario; null si no lo frena. La carpeta sola sigue. Mientras espera y
 * a lo que corre le falta más de media hora, entra lo que por sus corridas anteriores termina antes.
 */
export function trabaPorElUsuario(
  d: DatosEncargos,
  q: Quien,
  p: Pedido,
  armados: readonly EnLaPc[],
  ahora: number,
): string | null {
  if (!d.usuario || !pesado(p)) return null
  if (d.usuario.toma || !p.orden) return ESPERA_AL_USUARIO
  const falta = faltaDeTodo(loQueCorre(d, armados, ahora), ahora)
  const suele = sueleTardar(d, q.proyecto, p.orden)
  return falta !== null && falta > LARGA_MS && suele !== undefined && suele < falta ? null : ESPERA_AL_USUARIO
}

/** Los que pidieron algo pesado. Uno detenido o con la cola frenada no espera al usuario. */
export function esperanLaPc(d: DatosEncargos): EsperanLaPc {
  const suyos = pedidos(d).filter(({ quien, pedido }) => {
    const e = d.encargos.find((x) => x.id === quien.encargo)
    return pesado(pedido) && !(e && parado(d, e))
  })
  const sueltos = suyos.filter((x) => esDelChat(x.quien.encargo)).length
  return { encargos: suyos.length - sueltos, otros: sueltos }
}

/** Cuánto esperó de verdad desde esa hora: sin los ratos del usuario con la PC. */
export function esperaSinElUsuario(d: DatosEncargos, desde: number, ahora: number): number {
  const ratos = [...(d.pausas ?? []), ...(d.usuario ? [{ desde: d.usuario.pidio, hasta: ahora }] : [])]
  const suyo = ratos.reduce((n, r) => n + Math.max(0, Math.min(r.hasta, ahora) - Math.max(r.desde, desde)), 0)
  return Math.max(0, ahora - desde - suyo)
}

// ── Lo que pasa ──────────────────────────────────────────────────────────────────────────────────────────────────

const con = (d: DatosEncargos, usuario: TurnoUsuario): DatosEncargos => ({ ...d, usuario })

/** Pide la PC: desde acá nada pesado empieza. Si nada corre, `mirarElTurno` se la da enseguida. Otra vez no cambia nada. */
export const pedirLaPc = (d: DatosEncargos, ahora: number): DatosEncargos =>
  d.usuario ? d : con(d, { pide: 'pc', pidio: ahora, visto: ahora })

/** La suelta, o deja de esperarla. */
export function soltarLaPc(d: DatosEncargos, ahora: number): DatosEncargos {
  if (!d.usuario) return d
  const { usuario, ...resto } = d
  return { ...resto, pausas: [...(d.pausas ?? []), { desde: usuario.pidio, hasta: ahora }].slice(-PAUSAS) }
}

/** Contestó «Sigo probando». */
export function sigueProbando(d: DatosEncargos, ahora: number, plazos: PlazosDelTurno): DatosEncargos {
  if (!d.usuario?.toma) return d
  const { pregunto: _, ...u } = d.usuario
  return con(d, { ...u, sigueHasta: ahora + plazos.sigue })
}

/** Abrió algo desde Iridium: también contesta la pregunta. */
export function abrioAlgo(d: DatosEncargos, ahora: number): DatosEncargos {
  if (!d.usuario?.toma) return d
  const { pregunto: _, ...u } = d.usuario
  return con(d, { ...u, abrio: ahora })
}

export type PasoDelTurno = 'te-toca' | 'pregunta' | 'se-solto' | 'se-retiro' | null

/** Por qué toca preguntarle si sigue; null si no toca. */
function porQuePreguntar(
  u: TurnoUsuario,
  sinTocar: number,
  ahora: number,
  plazos: PlazosDelTurno,
): PorQuePregunta | null {
  if (ahora < (u.sigueHasta ?? 0)) return null
  if (u.abrio === undefined) return ahora - (u.dio ?? ahora) >= plazos.sinAbrir ? 'sin-abrir' : null
  return sinTocar >= plazos.sinTocar && ahora - u.abrio >= plazos.sinTocar ? 'sin-tocar' : null
}

/** Una mirada: si le toca, si hay que preguntarle y si se suelta. Solo pregunta si alguien espera. */
export function mirarElTurno(
  d: DatosEncargos,
  s: { corre: boolean; espera: boolean; sinTocar: number; ahora: number },
  plazos: PlazosDelTurno = PLAZOS_DEL_TURNO,
): { datos: DatosEncargos; paso: PasoDelTurno } {
  const u = d.usuario
  const igual = { datos: d, paso: null }
  if (!u) return igual
  if (!u.toma) {
    if (s.corre) return igual
    const { pide: _, ...resto } = u
    return { datos: con(d, { ...resto, toma: 'pc', dio: s.ahora }), paso: 'te-toca' }
  }
  if (u.pregunto) {
    if (!s.espera) {
      const { pregunto: _, ...resto } = u
      return { datos: con(d, resto), paso: null }
    }
    return s.ahora - u.pregunto.cuando >= plazos.respuesta
      ? { datos: soltarLaPc(d, s.ahora), paso: 'se-solto' }
      : igual
  }
  const por = s.espera ? porQuePreguntar(u, s.sinTocar, s.ahora, plazos) : null
  return por ? { datos: con(d, { ...u, pregunto: { cuando: s.ahora, por } }), paso: 'pregunta' } : igual
}

/**
 * Al abrir Iridium. El turno tomado sigue, salvo que la PC se haya apagado (`apagada`, cuándo): lo que estaba abierto ya
 * no está. Quien esperaba conserva el lugar un rato. Una pregunta a medias vuelve a contar: con Iridium cerrado nadie la
 * pudo contestar.
 */
export function alAbrirElTurno(
  d: DatosEncargos,
  ahora: number,
  apagada: number | null,
  plazos: PlazosDelTurno = PLAZOS_DEL_TURNO,
): { datos: DatosEncargos; paso: PasoDelTurno } {
  const u = d.usuario
  if (!u) return { datos: d, paso: null }
  if (u.toma && apagada !== null && apagada >= (u.dio ?? u.pidio))
    return { datos: soltarLaPc(d, apagada), paso: null }
  if (!u.toma && ahora - u.visto >= plazos.lugar) return { datos: soltarLaPc(d, u.visto), paso: 'se-retiro' }
  return {
    datos: con(d, {
      ...u,
      visto: ahora,
      ...(u.pregunto ? { pregunto: { ...u.pregunto, cuando: ahora } } : {}),
    }),
    paso: null,
  }
}

/** La PC volvió de dormir `ms`: ese rato no cuenta y, si alguien espera, pregunta. */
export function despertoLaPc(
  d: DatosEncargos,
  ms: number,
  espera: boolean,
  ahora: number,
): { datos: DatosEncargos; paso: PasoDelTurno } {
  const u = d.usuario
  if (!u?.toma) return { datos: d, paso: null }
  const { pregunto: _, ...resto } = u
  const corrido: TurnoUsuario = {
    ...resto,
    dio: (u.dio ?? ahora) + ms,
    ...(u.abrio === undefined ? {} : { abrio: u.abrio + ms }),
    ...(u.sigueHasta === undefined ? {} : { sigueHasta: u.sigueHasta + ms }),
  }
  return espera
    ? { datos: con(d, { ...corrido, pregunto: { cuando: ahora, por: 'desperto' } }), paso: 'pregunta' }
    : { datos: con(d, corrido), paso: null }
}

/** Lo que muestra la ventana, sin los avisos, que son de quien lo hace andar. */
export function verElTurno(
  d: DatosEncargos,
  armados: readonly EnLaPc[],
  esperan: EsperanLaPc,
  ahora: number,
  plazos: PlazosDelTurno = PLAZOS_DEL_TURNO,
): TurnoUsuarioVisto {
  const u = d.usuario
  return {
    estado: !u ? 'sin-pedir' : u.toma ? 'tuyo' : 'espera',
    corre: loQueCorre(d, armados, ahora),
    esperan,
    ...(u?.dio === undefined ? {} : { dio: u.dio }),
    ...(u?.pregunto && alguienEspera(esperan)
      ? {
          pregunta: {
            desde: u.pregunto.cuando,
            por: u.pregunto.por,
            sueltaEn: u.pregunto.cuando + plazos.respuesta,
          },
        }
      : {}),
  }
}
