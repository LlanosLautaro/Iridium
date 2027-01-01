// «Ahora» de los encargos de un proyecto (T-339, T-353, PA-I22), sin disco: qué trabaja, qué espera y por qué, quién
// tiene cada turno y qué necesita al usuario. Sale de los mismos datos y las mismas reglas con las que se reparte
// (`core/encargos.ts`), así lo que se ve es lo que va a pasar.
import {
  type AhoraEncargos,
  type EncargoVisto,
  type NecesitaVisto,
  type OcupaMasVisto,
  ordenCorta,
  type ParteEncargo,
  type ResumenEncargos,
  type TurnoEsperado,
  type TurnoVisto,
} from '../../compartido/encargos-vista'
import { tamanoLegible } from '../../compartido/tamanos'
import { sueleSerCorta } from './cortas'
import { estaAvisado } from './director'
import {
  COMPLETA,
  clave,
  conLosDeAtras,
  corriendo,
  type DatosEncargos,
  type Encargo,
  estaFrenada,
  frenadosPorPapelera,
  loQueCambia,
  mismoProyecto,
  motorQueLoFrena,
  paraRetomar,
  pedidos,
  programaDelTurno,
  type Quien,
  queEspera,
  quienEs,
  quienLoOcupa,
  type Recurso,
  type Situacion,
  sinJuntarse,
  sinPapelera,
  type Turno,
  terminado,
  turnosDe,
} from './encargos'
import { aQuienesFrena, comoSoltarFreno, porGrupo, porQueFrena } from './frenos'
import { comoHacerLugar, type OcupaMas } from './papelera'

const NOMBRE: Record<Recurso, string> = {
  carpeta: 'La carpeta del proyecto',
  motor: 'El motor',
  pruebas: 'Las pruebas pesadas',
}

/** El nombre de un turno: las pruebas que van por el lugar de las cortas se dicen aparte (T-443). */
const nombreDelTurno = (t: Turno) => (t.corta ? 'Las pruebas cortas' : NOMBRE[t.que])

/** Pidió un turno y ya nada lo traba: se le da en la próxima vuelta. */
const SIGUE_YA = 'Sigue en un momento'

const minuscula = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)

/** Con su IA respondiendo, o quieta mientras corre un programa suyo (T-353). */
const trabaja = (d: DatosEncargos, e: Encargo, s: Situacion): boolean =>
  e.estado !== 'frenado' && (s.respondiendo.has(e.id) || corriendo(d, quienEs(e)).length > 0)

/** Por la papelera llena o por no poder juntarse: no cuenta como trabajando aunque su IA todavía escriba, porque no puede entregar (T-407, E-185). */
const sinEntregar = (d: DatosEncargos, e: Encargo, s: Situacion): boolean =>
  sinPapelera(d, e) !== null || sinJuntarse(d, e, s) !== null

const avanza = (d: DatosEncargos, e: Encargo, s: Situacion): boolean =>
  trabaja(d, e, s) && !sinEntregar(d, e, s)

const necesitaAlUsuario = (e: Encargo) => e.estado === 'frenado' && !paraRetomar(e)

const yaEmpezo = (e: Encargo) => e.historia.some((h) => h.que === 'trabajando')

/** Desde cuándo está así: lo que corre, lo que pidió o lo último que le pasó. */
function desdeCuando(d: DatosEncargos, e: Encargo, anda: boolean): number {
  if (!anda) return e.pide?.desde ?? e.historia.at(-1)?.cuando ?? 0
  const empezo = e.historia.findLast((h) => h.que === 'trabajando')?.cuando
  return empezo ?? corriendo(d, quienEs(e))[0]?.nacio ?? e.historia.at(-1)?.cuando ?? 0
}

function partesDe(e: Encargo, anda: boolean, conCarpeta: boolean, detalle: string): ParteEncargo[] {
  const preparar = 'Prepararlo en su copia'
  const meter = 'Meterlo en el proyecto'
  const ahora: ParteEncargo['estado'] = anda ? 'anda' : 'espera'
  const enElProyecto = conCarpeta || e.estado === 'hecho' || e.pide?.turnos.includes('carpeta') === true
  return enElProyecto
    ? [
        { texto: preparar, estado: 'hecha', detalle: '' },
        { texto: meter, estado: ahora, detalle },
      ]
    : [
        { texto: preparar, estado: ahora, detalle },
        { texto: meter, estado: 'falta', detalle: '' },
      ]
}

function ver(d: DatosEncargos, e: Encargo, s: Situacion): EncargoVisto {
  const anda = avanza(d, e, s)
  const conCarpeta = turnosDe(d, quienEs(e)).some((t) => t.que === 'carpeta')
  const programa = corriendo(d, quienEs(e))[0]
  const frenada = estaFrenada(d, e.proyecto)
  const donde = conCarpeta ? 'en la carpeta del proyecto' : 'en su copia'
  let detalle: string
  let espera: string | null = null
  if (necesitaAlUsuario(e))
    detalle =
      e.frenadoPor === 'usuario'
        ? 'lo detuviste'
        : e.frenadoPor === 'colgado'
          ? 'se colgó dos veces'
          : 'falló dos veces'
  else if (anda)
    detalle = programa
      ? programa.turno === 'motor'
        ? `corre con el motor: ${ordenCorta(programa.orden)}`
        : `corre sus pruebas: ${ordenCorta(programa.orden)}`
      : !conCarpeta && e.pide?.turnos.includes('carpeta')
        ? 'pidió la carpeta del proyecto'
        : `trabaja ${donde}`
  else if (frenada) detalle = yaEmpezo(e) ? 'a medias' : 'todavía no empezó'
  else {
    espera = queEspera(d, e.id, s)
    detalle = espera
      ? minuscula(espera)
      : e.estado === 'hecho'
        ? 'terminado, falta juntarlo'
        : minuscula(SIGUE_YA)
  }
  return {
    id: e.id,
    titulo: e.titulo,
    frente: e.frente,
    detalle,
    desde: desdeCuando(d, e, anda),
    ...(programa ? { programa: programa.orden } : {}),
    empezo: yaEmpezo(e),
    ...(e.copia ? { copia: e.copia } : {}),
    ...(espera ? { espera } : {}),
    ...(sinEntregar(d, e, s) ? { frenado: true as const } : {}),
    partes: partesDe(e, anda, conCarpeta, detalle),
    lograr: e.lograr,
    comprobar: e.comprobar,
    noTocar: e.noTocar,
    cambia: loQueCambia(e),
    entrega: e.entrega.map((x) => x.a),
  }
}

/** Lo que solo puede resolver el usuario (PA-19): su motor abierto, lo que detuvo y lo que falló dos veces. */
function loQueNecesita(
  d: DatosEncargos,
  proyecto: string,
  abiertos: readonly Encargo[],
  s: Situacion,
): NecesitaVisto[] {
  const salen: NecesitaVisto[] = []
  const porMotor = new Map<string, number>()
  for (const e of abiertos) {
    const motor = motorQueLoFrena(d, e, s)
    if (motor) porMotor.set(motor, (porMotor.get(motor) ?? 0) + 1)
  }
  for (const [motor, n] of porMotor)
    salen.push({
      clave: `motor:${motor}`,
      titulo: `Cierra ${motor} cuando puedas`,
      detalle: `${n === 1 ? 'Un encargo lo espera' : `${n} encargos lo esperan`}: con tu ${motor} abierto se pisarían.`,
    })
  const faltas = abiertos.flatMap((e) => sinPapelera(d, e) ?? [])
  if (faltas.length) {
    const seBorra = faltas.some((f) => f.borrar.length > 0)
    const { esperan, detras } = frenadosPorPapelera(d, proyecto, s)
    const n = esperan.length + detras.length
    const cadena = detras.length
      ? `${esperan.length === 1 ? 'Uno espera' : `${esperan.length} esperan`} lugar y ` +
        `${detras.length === 1 ? 'otro espera' : `otros ${detras.length} esperan`} detrás. `
      : ''
    salen.push({
      clave: 'papelera',
      titulo:
        `${n === 1 ? 'Un encargo está frenado' : `${n} encargos están frenados`} porque ` +
        (seBorra
          ? 'la papelera de Iridium está llena'
          : 'una copia de seguridad no entra en la papelera de Iridium'),
      detalle: cadena + comoHacerLugar(faltas),
      ...(seBorra ? { papelera: true as const } : {}),
    })
  }
  const frenos = (s.frenos ?? []).filter((f) => mismoProyecto(f.proyecto, proyecto))
  for (const [grupo, todos] of porGrupo(frenos)) {
    const { esperan, detras } = conLosDeAtras(d, proyecto, s, (e) => {
      const f = sinJuntarse(d, e, s)
      return f !== null && todos.includes(f)
    })
    const suyos = todos.filter((f) => !f.encargo || esperan.some((e) => e.id === f.encargo))
    if (!suyos[0]) continue
    const n = esperan.length + detras.length
    const frentes = suyos.flatMap((f) => (f.encargo ? [] : [f.frente]))
    salen.push({
      clave: `freno:${grupo}`,
      titulo: `${aQuienesFrena(n, frentes)} no se ${n + frentes.length === 1 ? 'puede' : 'pueden'} juntar`,
      detalle: `Porque ${porQueFrena(suyos)}. Nada se perdió. ${comoSoltarFreno(suyos[0].tipo)}`,
    })
  }
  for (const e of abiertos.filter(necesitaAlUsuario)) {
    const carpeta = turnosDe(d, quienEs(e)).find((t) => t.que === 'carpeta')
    const tuyo = e.frenadoPor === 'usuario'
    salen.push({
      clave: e.id,
      titulo: tuyo
        ? `«${e.titulo}» está detenido`
        : e.frenadoPor === 'colgado'
          ? `«${e.titulo}» se colgó dos veces`
          : `«${e.titulo}» falló dos veces`,
      detalle: tuyo
        ? carpeta?.porOrden
          ? 'Lo detuviste. Lo que corre en la carpeta del proyecto termina solo, y ahí queda libre.'
          : carpeta
            ? 'Lo detuviste con la carpeta del proyecto a medias: hasta que siga o se cierre, nadie más puede entrar.'
            : 'Lo detuviste. Lo que hizo está guardado en su copia.'
        : e.frenadoPor === 'colgado'
          ? 'Iridium cortó lo que corría, y los demás siguen. Este no vuelve solo: la IA del proyecto te cuenta qué pasó.'
          : 'No sigue solo. La IA del proyecto te cuenta qué pasó.',
      encargo: ver(d, e, s),
      seguir: true,
    })
  }
  if (estaAvisado(d, proyecto))
    salen.push({
      clave: 'chat',
      titulo: 'La IA del proyecto te necesita',
      detalle: 'Lo intentó varias veces y ningún encargo se terminó. Escríbele: te cuenta qué pasó.',
    })
  return salen
}

function losTurnos(d: DatosEncargos, proyecto: string, abiertos: readonly Encargo[], s: Situacion) {
  const suyos = d.turnos.filter((t) => t.que !== 'carpeta' || mismoProyecto(t.proyecto, proyecto))
  // El motor de otro proyecto solo importa si alguien de este lo espera.
  const vienen = ({ que, encargo, corta }: Turno) =>
    abiertos
      .filter((e) => e.pide?.turnos.includes(que) && e.id !== encargo)
      // Detrás de una corta solo va otra corta.
      .filter((e) => !corta || (!e.pide?.sola && sueleSerCorta(d, e.proyecto, e.pide?.orden ?? '')))
      .sort((a, b) => (a.pide?.desde ?? 0) - (b.pide?.desde ?? 0))
  return suyos.flatMap((t): TurnoVisto[] => {
    const deAca = mismoProyecto(t.proyecto, proyecto)
    const sigue = vienen(t)[0]
    if (!deAca && !sigue) return []
    // Las pruebas de otro proyecto no frenan las de este, salvo que llenen el tope (D-486).
    if (!deAca && !t.corta && quienLoOcupa(suyos, t.que, proyecto) !== t) return []
    const e = deAca ? d.encargos.find((x) => x.id === t.encargo) : undefined
    const p = programaDelTurno(d, t)
    const quieto = e
      ? !trabaja(d, e, s)
      : deAca && !s.chatRespondiendo.some((p) => mismoProyecto(p, proyecto))
    return [
      {
        que: nombreDelTurno(t),
        frente: e?.frente ?? null,
        quien: !deAca
          ? 'Un frente de otro proyecto'
          : t.encargo === COMPLETA
            ? 'Iridium, las pruebas completas'
            : 'La IA del proyecto',
        desde: t.desde,
        ...(p ? { corre: { desde: p.nacio, ...(deAca ? { orden: p.orden } : {}) } } : {}),
        detalle:
          t.paso === 'dando'
            ? 'se está preparando'
            : p
              ? p.avisado
                ? 'puede estar colgado'
                : t.alargada
                  ? 'tarda más de lo que suele: entró como corta'
                  : ''
              : quieto
                ? 'sin nadie trabajando'
                : '',
        sigue: sigue?.frente ?? null,
      },
    ]
  })
}

/** Quién ocupa más en la papelera, con lo que puede hacer el usuario (T-431). */
export function verOcupaMas(d: DatosEncargos, proyecto: string, o: OcupaMas): OcupaMasVisto {
  const e = d.encargos.find((x) => x.id === o.encargo && mismoProyecto(x.proyecto, o.proyecto))
  const deOtro = mismoProyecto(o.proyecto, proyecto)
    ? ''
    : `, de ${o.proyecto.replace(/[\\/]+$/, '').replace(/^.*[\\/]/, '')}`
  const queHacer =
    e && !terminado(e)
      ? 'Si guarda algo que se vuelve a armar, como una versión para jugar, pídele a la IA de ese proyecto que lo pase a «lo que se arma»: ya no se copia más.'
      : 'Ya terminó: si falta lugar, sus copias más viejas se borran solas.'
  return {
    titulo: `El que más ocupa: ${e ? `«${e.titulo}» (${o.encargo})` : o.encargo}${deOtro}`,
    detalle:
      `${tamanoLegible(o.bytes)} en ${o.copias === 1 ? 'una copia' : `${o.copias} copias`}. La papelera tiene ` +
      `${tamanoLegible(o.total)} de los ${tamanoLegible(o.tope)} que entran. ${queHacer}`,
  }
}

const abiertosDe = (d: DatosEncargos, proyecto: string) =>
  d.encargos.filter((e) => mismoProyecto(e.proyecto, proyecto) && !terminado(e))

/** Quién va primero: lo que ya empezó y después la cola, como los reparte `queToca`. */
const porTurno = (a: Encargo, b: Encargo) =>
  Number(yaEmpezo(b)) - Number(yaEmpezo(a)) ||
  Number(b.delUsuario ?? false) - Number(a.delUsuario ?? false) ||
  a.orden - b.orden

/** Todo lo de un proyecto. `ahora`: lo terminado se muestra solo si es de ese día. */
export function verAhora(d: DatosEncargos, proyecto: string, s: Situacion, ahora: number): AhoraEncargos {
  const abiertos = abiertosDe(d, proyecto).sort(porTurno)
  const deLaCola = abiertos.filter((e) => !necesitaAlUsuario(e))
  const hoy = new Date(ahora).toDateString()
  return {
    frenada: estaFrenada(d, proyecto),
    necesita: loQueNecesita(d, proyecto, abiertos, s),
    trabajando: deLaCola.filter((e) => avanza(d, e, s)).map((e) => ver(d, e, s)),
    cola: deLaCola.filter((e) => !avanza(d, e, s)).map((e) => ver(d, e, s)),
    turnos: losTurnos(d, proyecto, abiertos, s),
    hechos: d.encargos
      .filter(
        (e) =>
          mismoProyecto(e.proyecto, proyecto) &&
          e.estado === 'hecho' &&
          e.juntado !== undefined &&
          new Date(e.juntado).toDateString() === hoy,
      )
      .sort((a, b) => (b.juntado ?? 0) - (a.juntado ?? 0))
      .map((e) => ({ id: e.id, titulo: e.titulo, frente: e.frente, resumen: e.resumen ?? '' })),
  }
}

/** Las corridas que se miran para saber cuánto suele tardar una orden: con más, un cambio tardaría en notarse. */
const CORRIDAS = 9

/** Cuánto suele tardar una orden en un proyecto (ms): la del medio de sus últimas corridas; undefined si es la primera. */
export function sueleTardar(d: DatosEncargos, proyecto: string, orden: string): number | undefined {
  const tardaron = d.programas
    .filter((p) => mismoProyecto(p.proyecto, proyecto) && p.orden.trim() === orden.trim() && !p.colgado)
    .flatMap((p) => {
      const fin = p.ordenTermino ?? p.termino
      return fin === undefined ? [] : [{ fin, ms: fin - p.nacio }]
    })
    .filter((x) => x.ms > 0)
    .sort((a, b) => b.fin - a.fin)
    .slice(0, CORRIDAS)
    .map((x) => x.ms)
    .sort((a, b) => a - b)
  return tardaron[Math.floor(tardaron.length / 2)]
}

/** Quien pidió un turno y lo que le falta, en el orden en que los reparte `queToca`: el de llegada, con lo que ordenó el Director. */
interface EnEspera {
  quien: Quien
  /** null, el chat de un proyecto. */
  e: Encargo | null
  faltan: Recurso[]
}

/** Los que no pueden recibirlo no ocupan lugar: con la cola frenada, detenidos o sin poder entregar. */
function laFila(d: DatosEncargos, s: Situacion): EnEspera[] {
  const faltan = (q: Quien, turnos: readonly Recurso[]) => {
    const tiene = turnosDe(d, q).map((t) => t.que)
    return turnos.filter((r) => !tiene.includes(r))
  }
  return pedidos(d).flatMap(({ quien, pedido }): EnEspera[] => {
    const e = d.encargos.find((x) => x.id === quien.encargo) ?? null
    if (e && (estaFrenada(d, e.proyecto) || necesitaAlUsuario(e) || sinEntregar(d, e, s))) return []
    return [{ quien, e, faltan: faltan(quien, pedido.turnos) }]
  })
}

const ocupado = (d: DatosEncargos, r: Recurso, proyecto: string): boolean =>
  quienLoOcupa(d.turnos, r, proyecto) !== undefined

/**
 * Cuántos van antes de uno de `proyecto`: del motor, todos; de la carpeta y las pruebas, los suyos. Si son otros
 * proyectos los que llenan el tope de pruebas (D-486), también uno por cada proyecto que espera desde antes ese lugar.
 */
function vanAntes(d: DatosEncargos, que: Recurso, proyecto: string, antes: readonly EnEspera[]): number {
  const piden = antes.filter((o) => o.faltan.includes(que)).map((o) => o.quien.proyecto)
  if (que === 'motor') return piden.length
  const suyos = piden.filter((p) => mismoProyecto(p, proyecto)).length
  const ocupa = quienLoOcupa(d.turnos, que, proyecto)
  if (!ocupa || mismoProyecto(ocupa.proyecto, proyecto)) return suyos
  const corren = d.turnos.filter((t) => t.que === que).map((t) => t.proyecto)
  const otros = piden.filter((p) => ![proyecto, ...corren].some((x) => mismoProyecto(x, p)))
  return suyos + new Set(otros.map(clave)).size
}

/**
 * Las IA de un proyecto que esperan un turno (T-404), con su lugar en la fila (T-440). Uno de la cola que no empezó no
 * pidió nada. Si su IA todavía escribe, lo sabe la ventana (`iasEnMarcha`).
 */
function esperanTurno(
  d: DatosEncargos,
  proyecto: string,
  s: Situacion,
  fila: readonly EnEspera[],
): TurnoEsperado[] {
  if (estaFrenada(d, proyecto)) return []
  const frenados = abiertosDe(d, proyecto).flatMap((e): TurnoEsperado[] =>
    e.pide && e.copia && !necesitaAlUsuario(e) && sinEntregar(d, e, s)
      ? [
          {
            proyecto,
            copia: e.copia,
            frente: e.frente,
            recurso: e.pide.turnos[0] ?? 'carpeta',
            lugar: null,
            espera: queEspera(d, e.id, s) ?? SIGUE_YA,
          },
        ]
      : [],
  )
  const enFila = fila.flatMap((x, i): TurnoEsperado[] => {
    const copia = x.e ? x.e.copia : proyecto
    // Las pruebas completas ocupan su lugar en la fila, pero no las espera ninguna IA.
    if (!mismoProyecto(x.quien.proyecto, proyecto) || !copia || x.quien.encargo === COMPLETA) return []
    // Le falta más de uno: está en la fila del primero que tiene otro, como lo mira el reparto.
    const que = x.faltan.find((r) => ocupado(d, r, proyecto)) ?? x.faltan[0]
    if (!que) return []
    const espera = (x.e && queEspera(d, x.e.id, s)) ?? SIGUE_YA
    const loTieneOtro = ocupado(d, que, proyecto)
    return [
      {
        proyecto,
        copia,
        frente: x.e?.frente ?? null,
        recurso: que,
        lugar: vanAntes(d, que, proyecto, fila.slice(0, i)) + 1,
        espera,
        ...(x.e?.estado === 'hecho' ? { cerrado: true as const } : {}),
        ...(!loTieneOtro && espera !== SIGUE_YA ? { porque: espera } : {}),
      },
    ]
  })
  return [...frenados, ...enFila]
}

/** Los números de cada proyecto con algo abierto o la cola frenada, para Inicio. */
export function resumir(
  d: DatosEncargos,
  proyectos: readonly string[],
  s: Situacion,
  ahora: number,
): ResumenEncargos[] {
  const fila = laFila(d, s)
  return proyectos.flatMap((proyecto) => {
    const v = verAhora(d, proyecto, s, ahora)
    const turnos = esperanTurno(d, proyecto, s, fila)
    const r = {
      proyecto,
      trabajando: v.trabajando.length,
      esperan: v.cola.length,
      porEmpezar: v.cola.filter((e) => !e.empezo).length,
      necesitan: v.necesita.length,
      frenada: v.frenada,
      ...(turnos.length ? { turnos } : {}),
    }
    return r.trabajando || r.esperan || r.necesitan || r.frenada ? [r] : []
  })
}
