// Lo que el chat del proyecto lee y escribe de la cola que dirige (T-441, `modulos/paralelo/encargos.md` › La cola que
// dirige el Director): las condiciones de un encargo, cómo está detenida, el registro de la fila y el encargo que sale de
// un paso de la lista de repartir. Las reglas de qué toca están en `core/encargos.ts`.
import { haceCuanto } from '../../compartido/encargos-vista'
import {
  aMediasEnLaFila,
  type Borrador,
  COMPLETA,
  CORRIDA,
  type Condiciones,
  colaDetenida,
  corriendo,
  type DatosEncargos,
  type Encargo,
  estaFrenada,
  mismoProyecto,
  quienEs,
  type Situacion,
  terminado,
  topeDe,
} from './encargos'
import type { CosaPorRepartir } from './repartir'

/** «22:30», la próxima vez que sean; «2027-01-02 08:00», ese día. En la hora de la PC; null si no se entiende. */
export function leerHora(texto: string, ahora: number): number | null {
  const m = /^(?:(\d{4})-(\d{2})-(\d{2})[ T])?(\d{1,2}):(\d{2})$/.exec(texto.trim())
  if (!m) return null
  const [h, min] = [Number(m[4]), Number(m[5])]
  if (h > 23 || min > 59) return null
  const hoy = new Date(ahora)
  if (m[1] !== undefined) {
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), h, min)
    return d.getMonth() === Number(m[2]) - 1 && d.getDate() === Number(m[3]) ? d.getTime() : null
  }
  const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate(), h, min)
  // Mañana por el calendario, no sumando 24 horas: el día que cambia la hora no dura eso.
  if (d.getTime() <= ahora) d.setDate(d.getDate() + 1)
  return d.getTime()
}

/** Las condiciones que pasó la IA; vacías, ninguna. */
export function leerCondiciones(
  v: unknown,
  ahora: number,
): { ok: true; condiciones: Condiciones } | { ok: false; falta: string } {
  if (!v || typeof v !== 'object' || Array.isArray(v))
    return { ok: false, falta: '`condiciones` lleva `desde`, `filaLibre` o `uso`; vacía, las saca' }
  const c = v as Record<string, unknown>
  const condiciones: Condiciones = {}
  if (typeof c.desde === 'string' && c.desde.trim()) {
    const desde = leerHora(c.desde, ahora)
    if (desde === null)
      return { ok: false, falta: `No se entiende la hora «${c.desde}»: va «22:30» o «2027-01-02 08:00»` }
    condiciones.desde = desde
  }
  if (c.filaLibre === true) condiciones.filaLibre = true
  if (c.uso !== undefined) {
    if (typeof c.uso !== 'number' || !Number.isInteger(c.uso) || c.uso < 0 || c.uso > 100)
      return { ok: false, falta: '`uso` es un porcentaje entero, de 0 a 100' }
    if (c.uso > 0) condiciones.uso = c.uso
  }
  return { ok: true, condiciones }
}

const hace = (desde: number, ahora: number) => haceCuanto(desde, ahora).replace('recién', 'un momento')

/** Lo que todavía corre en un proyecto: las IA que responden (sin `orden`) y los programas. `e`, null si es de su chat o de las
 * pruebas completas. */
export function quienesCorren(
  d: DatosEncargos,
  proyecto: string,
  s: Pick<Situacion, 'respondiendo'>,
): { e: Encargo | null; orden?: string; completa?: true }[] {
  const suyos = d.encargos.filter((e) => mismoProyecto(e.proyecto, proyecto) && !terminado(e))
  return [
    ...suyos.filter((e) => s.respondiendo.has(e.id)).map((e) => ({ e })),
    ...suyos.flatMap((e) => corriendo(d, quienEs(e)).map((p) => ({ e, orden: p.orden }))),
    ...['chat', CORRIDA].flatMap((encargo) =>
      corriendo(d, { proyecto, encargo }).map((p) => ({ e: null, orden: p.orden })),
    ),
    ...corriendo(d, { proyecto, encargo: COMPLETA }).map((p) => ({
      e: null,
      orden: p.orden,
      completa: true as const,
    })),
  ]
}

/** Lo mismo, dicho para su chat. */
export const loQueCorre = (
  d: DatosEncargos,
  proyecto: string,
  s: Pick<Situacion, 'respondiendo'>,
): string[] =>
  quienesCorren(d, proyecto, s).map(({ e, orden, completa }) =>
    completa
      ? 'las pruebas completas, que corre Iridium'
      : orden === undefined
        ? `la IA de ${e?.id}`
        : `«${orden}», ${e ? `de ${e.id}` : 'que lanzaste tú'}`,
  )

/** Uno que se empezó a la fuerza y no puede: se le dice igual al Director y al usuario (D-485). */
export const niALaFuerza = (motivo: string): string =>
  `todavía no puede arrancar, ni a la fuerza. ${motivo}. Queda primero y arranca apenas pueda`

/** Cómo está la cola, para `frentes_ver`: lo que la detiene, qué falta que termine y el tope. */
export function colaEnTexto(d: DatosEncargos, proyecto: string, s: Situacion, ahora: number): string[] {
  const partes: string[] = []
  const detenida = colaDetenida(d, proyecto)
  const corre = loQueCorre(d, proyecto, s)
  const falta = (xs: readonly string[]) =>
    xs.length ? `Falta que termine: ${xs.join('; ')}.` : 'Ya no corre nada.'
  if (detenida)
    partes.push(
      `Detuviste la cola hace ${hace(detenida.desde, ahora)}: ${detenida.por}. ${falta(corre)} Nadie empieza, sigue ni ` +
        'recibe un turno hasta que la sueltes con `cola` y la acción seguir; todos conservan su lugar.',
    )
  const sueltos = d.encargos.filter((e) => e.detenido && !terminado(e) && mismoProyecto(e.proyecto, proyecto))
  if (sueltos.length)
    partes.push(
      `Detuviste ${sueltos.map((e) => `${e.id} hace ${hace(e.detenido?.desde ?? ahora, ahora)} (${e.detenido?.por})`).join(', ')}. ` +
        'Los sueltas con `cola`, la acción seguir y sus números.',
    )
  if (s.porEntrar && s.entrada) {
    const { desde, pedida, faltan } = s.entrada
    partes.push(
      `${pedida ? 'Pediste poner la versión nueva de Iridium' : 'Está por entrar una versión nueva de Iridium'}: la cola está detenida en todos ` +
        `los proyectos desde hace ${hace(desde, ahora)}. ${faltan.length ? `Espera ${faltan.join('; ')}.` : 'Ya no falta nada: se reinicia en un momento.'} ` +
        'Los programas que corren siguen solos durante el reinicio. Después la cola sigue sola; si no puede entrar, también, y te lo dice.',
    )
  }
  const hay = aMediasEnLaFila(d, proyecto).length
  if (hay && !detenida && !estaFrenada(d, proyecto))
    partes.push(
      `A medias en la fila: ${hay}, con un tope de ${topeDe(d)}.${hay >= topeDe(d) ? ' No se abre otro hasta que baje, salvo a la fuerza.' : ''}`,
    )
  return partes
}

/** `frentes_ver` con `registro`: lo que se esperó en la fila por día, para decidir si el tope puede subir (D-478). */
export function registroEnTexto(d: DatosEncargos, proyecto: string): string {
  const dias = [...(d.registroFila ?? [])].sort((a, b) => (a.dia < b.dia ? 1 : -1))
  const tope = `El tope es ${topeDe(d)}: con esos encargos a medias en la fila no se abre otro.`
  if (!dias.length) return `${tope}\n\nTodavía no hay esperas anotadas.`
  const suyo = (id: string) => d.encargos.find((e) => e.id === id && mismoProyecto(e.proyecto, proyecto))
  const largo = (ms: number) => (ms < 60_000 ? 'menos de 1 min' : haceCuanto(0, ms))
  const renglones = dias.map((x) => {
    const suma = (f: (e: (typeof x.encargos)[number]) => number) => x.encargos.reduce((t, e) => t + f(e), 0)
    const deAca = x.encargos.filter((e) => suyo(e.id)).sort((a, b) => b.ms - a.ms)
    const otros = x.encargos.length - deAca.length
    return [
      `- ${x.dia}, con tope ${x.topes.join(' y ')}: ${suma((e) => e.esperas)} esperas, ${largo(suma((e) => e.ms))} en total, ` +
        `${suma((e) => e.largas)} de más de una hora.`,
      ...deAca.map(
        (e) =>
          `  - ${e.id} «${suyo(e.id)?.titulo}»: ${largo(e.ms)} en ${e.esperas} ${e.esperas === 1 ? 'espera' : 'esperas'}` +
          `${e.largas ? `, ${e.largas} de más de una hora` : ''}`,
      ),
      ...(otros ? [`  - ${otros} de otros proyectos`] : []),
    ].join('\n')
  })
  return [
    tope,
    `Lo que se esperó en la fila, por el día en que terminó cada espera. Los totales son de toda la PC y cuentan también el ` +
      `rato con Iridium cerrado.\n${renglones.join('\n')}`,
  ].join('\n\n')
}

/**
 * Por dónde un paso de la lista de repartir (PA-I21, D-448) entra a la cola: el encargo que le toca, o por qué no. Lo usa
 * el Director con `cola` y lo usará el reparto solo.
 */
export function encargoDeLaLista(
  c: CosaPorRepartir,
  proyecto: string,
): { ok: true; borrador: Borrador } | { ok: false; falta: string } {
  if (c.tipo !== 'paso' || !c.carpeta)
    return {
      ok: false,
      falta: `«${c.que}» no es un paso de un frente: lo haces tú o lo encargas con tus palabras`,
    }
  const estado = `docs/modulos/${c.carpeta}`
  return {
    ok: true,
    borrador: {
      proyecto,
      frente: c.carpeta,
      titulo: c.que,
      lograr:
        `Haz este paso de la ruta de tu frente, entero: «${c.que}» (${c.de}). Lo que hay que lograr está en ese documento ` +
        `y en lo que cita${c.codigos.length ? `: ${c.codigos.join(', ')}` : ''}.`,
      sabe: `Léelo en \`${estado}/estado.md\` antes de empezar: el paso, su detalle y el Próximo paso.`,
      comprobar:
        'Como lo pide el paso en los documentos de tu frente. Si no lo dicen, escribe los criterios antes de empezar.',
      noTocar: '',
      cambia: c.toca?.length ? [...new Set([...c.toca, estado])] : [estado],
      trae: [],
      entrega: [],
      motor: false,
      tamano: c.tamano ?? 'mediano',
      despuesDe: [],
    },
  }
}
