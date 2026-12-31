// El informe de avance (En paralelo, T-389): qué pasó en un proyecto desde el último que recibió el usuario. La lista la
// arma Iridium con sus datos, no la memoria de la IA. Sin disco: `app/informe.ts` lee las fuentes y guarda la marca.
import type { PreguntaNueva } from '../../compartido/puente'
import {
  type DatosEncargos,
  type Encargo,
  GUARDAR_MS,
  mismoProyecto,
  paraRetomar,
  sinPapelera,
} from './encargos'
import type { ItemTrabajo } from './trabajo'

/** Lo que mira el primer informe de un proyecto: lo mismo que guarda el avance solo, así ninguna fuente llega corta. */
export const DIAS_PRIMER_INFORME = 7
/** Cuántos informes se guardan por proyecto. */
export const INFORMES_GUARDADOS = 30
/** Cuántos commits se nombran; de los demás se dice cuántos son y cómo verlos. */
export const COMMITS_NOMBRADOS = 300

/**
 * Hasta dónde llegó el último informe. Los commits, los T-n, las D-n y las Q-n se comparan con los que ya había, no por su
 * fecha: un commit viejo puede entrar recién hoy al juntar una copia, y las fechas de los documentos no tienen hora.
 */
export interface Marca {
  hasta: number
  commit: string | null
  /** null: ese documento no se pudo leer nunca, y no se sabe qué había. */
  hechos: string[] | null
  decisiones: string[] | null
  preguntas: string[] | null
  /** Los pasos del avance solo que trabajaban, por su hora: si se cortan sin anotar cuándo, igual se cuentan. */
  pasos: number[]
}

export interface InformeGuardado {
  n: number
  desde: number
  hasta: number
  primero?: true
  lista: string
  /** Lo que escribió la IA, en Markdown. */
  respuesta: string
}

export interface DeProyecto {
  marca: Marca | null
  informes: InformeGuardado[]
}

/** Lo que se leyó de una fuente, o por qué no se pudo. */
export type Fuente<T> = { dato: T } | { falla: string }

export interface PasoSolo {
  cuando: number
  termino?: number
  /** Qué hacía: el frente y su paso, o que lo abrió el arranque. */
  que: string
  estado: 'trabajando' | 'terminada' | 'detenida' | 'error'
  agotado?: boolean
  preguntas: number
  sinJuntar?: boolean
}

export interface Commits {
  head: string | null
  lista: { corto: string; mensaje: string }[]
  /** Se buscaron por fecha porque no se pudo desde el último informe: por qué. */
  porFecha?: string
}

export interface Fuentes {
  /** null: el proyecto nunca trabajó por encargos. */
  encargos: Fuente<DatosEncargos | null>
  pasos: Fuente<PasoSolo[]>
  /** Desde cuándo guarda los pasos Iridium. */
  pasosDesde: number
  commits: Fuente<Commits | null>
  trabajo: Fuente<ItemTrabajo[]>
  decisiones: Fuente<Decision[]>
  preguntas: Fuente<PreguntaNueva[]>
  /** Las conversaciones que trabajan ahora y no son de un encargo ni del avance solo. */
  trabajando: string[]
  /** Otros avisos de la lectura: un archivo que se dañó y empezó de nuevo. */
  avisos: string[]
}

export interface Decision {
  codigo: string
  titulo: string
  fecha: string | null
}

export function leerDecisiones(texto: string): Decision[] {
  const salida: Decision[] = []
  let enCodigo = false
  for (const l of texto.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(l)) enCodigo = !enCodigo
    if (enCodigo) continue
    const m = /^#{2,3}\s+D-0*(\d{1,5})\b\s*(?:—|–|-|:)?\s*(.*)$/.exec(l)
    const ultima = salida.at(-1)
    if (m?.[1]) salida.push({ codigo: `D-${m[1]}`, titulo: (m[2] ?? '').trim(), fecha: null })
    else if (ultima && !ultima.fecha)
      ultima.fecha = /^[-*\s]*\**Fecha:\**\s*(\d{4}-\d{2}-\d{2})/i.exec(l)?.[1] ?? null
  }
  return salida
}

const dos = (n: number) => String(n).padStart(2, '0')
const dia = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}
/** «27/12/2026 14:30». */
export const momento = (ms: number): string => {
  const d = new Date(ms)
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()} ${dos(d.getHours())}:${dos(d.getMinutes())}`
}

const plano = (t: string) => t.replace(/\s+/g, ' ').trim()
const corto = (t: string, n: number) => (t.length > n ? `${t.slice(0, n).trimEnd()}…` : t)
const conPunto = (t: string) => t.replace(/[^.!?…]$/, '$&.')

export interface Junto {
  desde: number
  hasta: number
  primero: boolean
  /** Cuántas cosas nuevas hay. */
  nuevas: number
  /** Lo nuevo, contado: «2 encargos, 14 commits». */
  resumen: string
  lista: string
  marca: Marca
}

/** El período del próximo informe: desde la marca o, sin ella, los últimos días. */
export function periodo(marca: Marca | null, ahora: number): { desde: number; primero: boolean } {
  return marca
    ? { desde: Math.min(marca.hasta, ahora), primero: false }
    : { desde: ahora - DIAS_PRIMER_INFORME * 24 * 60 * 60_000, primero: true }
}

const NOMBRE_ESTADO = { cola: 'en la cola', trabajando: 'trabajando' } as const

interface EncargosDelPeriodo {
  terminaron: string[]
  frenados: string[]
  cancelados: string[]
  enMarcha: string[]
}

function deEncargos(d: DatosEncargos, proyecto: string, desde: number, hasta: number): EncargosDelPeriodo {
  const r: EncargosDelPeriodo = { terminaron: [], frenados: [], cancelados: [], enMarcha: [] }
  const entra = (c: number) => c > desde && c <= hasta
  for (const e of d.encargos.filter((x) => mismoProyecto(x.proyecto, proyecto))) {
    const ultimo = (que: RegExp) => e.historia.filter((h) => que.test(h.que)).at(-1)
    const nombre = `- ${e.id} «${plano(e.titulo)}» (${e.frente})`
    const freno = ultimo(/^frenado: /)
    const antes = freno && entra(freno.cuando) ? ' En el camino se frenó y siguió.' : ''
    if (e.estado === 'hecho' && e.juntado !== undefined && e.juntado <= hasta) {
      if (e.juntado > desde) r.terminaron.push(`${nombre}: ${entregado(e)}${antes}`)
    } else if (e.estado === 'hecho') r.enMarcha.push(`${nombre}: terminó y falta juntarlo con el proyecto.`)
    else if (e.estado === 'cancelado') {
      const cuando = ultimo(/^cancelado$/)?.cuando ?? e.historia.at(-1)?.cuando ?? hasta
      if (cuando > hasta) r.enMarcha.push(`${nombre}: se está cancelando.`)
      else if (cuando > desde)
        r.cancelados.push(`${nombre}: se canceló.${e.resumen ? ` ${conPunto(plano(e.resumen))}` : ''}`)
    } else if (e.estado === 'frenado' && !paraRetomar(e)) {
      const texto = `${nombre}: ${porQueSeFreno(e)}`
      if (!freno || entra(freno.cuando)) r.frenados.push(texto)
      else r.enMarcha.push(`${texto} Ya estaba frenado en el informe anterior.`)
    } else
      r.enMarcha.push(
        `${nombre}: ${e.estado === 'frenado' || e.cortado ? 'se cortó y sigue solo' : sinPapelera(d, e) ? 'frenado porque su copia de seguridad no entra en la papelera de Iridium' : NOMBRE_ESTADO[e.estado]}.${antes}`,
      )
  }
  return r
}

function porQueSeFreno(e: Encargo): string {
  const porque =
    e.frenadoPor === 'usuario'
      ? 'lo detuvo el usuario'
      : e.frenadoPor === 'sin-cerrar'
        ? 'terminó de responder sin cerrar ni decir qué esperaba'
        : e.frenadoPor === 'colgado'
          ? 'lo que corre se colgó dos veces'
          : 'falló'
  const motivo = e.historia.filter((h) => /^no se pudo/.test(h.que)).at(-1)?.que
  return `se frenó: ${porque}${motivo ? ` (${plano(motivo)})` : ''}. No sigue solo.${
    e.resumen ? ` ${conPunto(plano(e.resumen))}` : ''
  }`
}

/** Qué quedó de un encargo y lo que quedó sin comprobar. */
function entregado(e: Encargo): string {
  const c = e.cierre
  const partes: [string, string][] = [
    ['', c?.hecho || e.resumen || 'no dejó resumen'],
    ['FALLA', c?.fallan.join('; ') ?? ''],
    ['Sin comprobar', c?.sinComprobar.join('; ') ?? ''],
    ['Corregido después, sin que nadie lo volviera a mirar', c?.sinVolverAMirar ?? ''],
    ['No lo miró un evaluador', c?.sinInforme ?? ''],
    ['Probó y no anduvo', c?.noAnduvo ?? ''],
    ['Falta', c?.falta ?? ''],
  ]
  return partes
    .filter(([, t]) => t)
    .map(([que, t]) => conPunto(`${que ? `${que}: ` : ''}${plano(t)}`))
    .join(' ')
}

const COMO_TERMINO = {
  terminada: 'terminó',
  detenida: 'se detuvo antes de terminar',
  error: 'falló o se cortó',
} as const

function dePasos(pasos: readonly PasoSolo[], marca: Marca | null, desde: number, hasta: number) {
  const nuevos: string[] = []
  const enMarcha: string[] = []
  const siguen: number[] = []
  for (const p of [...pasos].sort((a, b) => a.cuando - b.cuando)) {
    if (p.cuando > hasta) continue
    // Uno ya terminado al que el usuario le volvió a escribir trabaja de nuevo, pero su paso terminó.
    if (p.termino === undefined ? p.estado === 'trabajando' : p.termino > hasta) {
      enMarcha.push(`- ${p.que} (avance solo, desde ${momento(p.cuando)}).`)
      siguen.push(p.cuando)
      continue
    }
    if ((p.termino ?? p.cuando) <= desde && !(p.termino === undefined && marca?.pasos.includes(p.cuando)))
      continue
    const como = p.agotado
      ? 'se quedó sin uso y se vuelve a tomar'
      : COMO_TERMINO[p.estado === 'trabajando' ? 'terminada' : p.estado]
    nuevos.push(
      `- ${momento(p.cuando)}, ${p.que}: ${como}.` +
        (p.preguntas ? ` Dejó ${p.preguntas === 1 ? '1 pregunta' : `${p.preguntas} preguntas`}.` : '') +
        (p.sinJuntar ? ' Su copia todavía no se pudo juntar con el proyecto.' : ''),
    )
  }
  return { nuevos, enMarcha, siguen }
}

/** Los que no estaban en el informe anterior; sin saber cuáles estaban, por su fecha. */
function nuevosDe<T extends { codigo: string }>(
  items: readonly T[],
  antes: readonly string[] | null,
  desde: number,
  fecha: (x: T) => string | null,
): { nuevos: T[]; sinFecha: number } {
  if (antes) return { nuevos: items.filter((x) => !antes.includes(x.codigo)), sinFecha: 0 }
  return {
    nuevos: items.filter((x) => (fecha(x) ?? '') >= dia(desde)),
    sinFecha: items.filter((x) => !fecha(x)).length,
  }
}

const fechaHecho = (i: ItemTrabajo) =>
  [...i.texto.matchAll(/\bHecho el (\d{4}-\d{2}-\d{2})/g)].at(-1)?.[1] ?? null

const cuenta = (n: number, uno: string, varios: string) => (n ? [`${n} ${n === 1 ? uno : varios}`] : [])

export function juntar(proyecto: string, f: Fuentes, marca: Marca | null, hasta: number): Junto {
  const { desde, primero } = periodo(marca, hasta)
  const sinMirar = [...f.avisos]
  const secciones: { titulo: string; lineas: string[] }[] = []
  const seccion = (titulo: string, lineas: string[]) => {
    if (lineas.length) secciones.push({ titulo: `${titulo} (${lineas.length})`, lineas })
  }
  const sin = (que: string, falla: string) => sinMirar.push(`${que}: no se pudo leer (${plano(falla)}).`)
  const enMarcha: string[] = []
  const nueva: Marca = {
    hasta,
    commit: marca?.commit ?? null,
    hechos: marca?.hechos ?? null,
    decisiones: marca?.decisiones ?? null,
    preguntas: marca?.preguntas ?? null,
    pasos: marca?.pasos ?? [],
  }
  const contados: string[] = []
  let nuevas = 0
  const contar = (n: number, uno: string, varios: string) => {
    nuevas += n
    contados.push(...cuenta(n, uno, varios))
  }

  if ('falla' in f.encargos) sin('Los encargos', f.encargos.falla)
  else if (f.encargos.dato) {
    const e = deEncargos(f.encargos.dato, proyecto, desde, hasta)
    seccion('Encargos que terminaron', e.terminaron)
    seccion('Encargos que se frenaron', e.frenados)
    seccion('Encargos cancelados', e.cancelados)
    enMarcha.push(...e.enMarcha)
    contar(e.terminaron.length + e.frenados.length + e.cancelados.length, 'encargo', 'encargos')
    if (desde < hasta - GUARDAR_MS)
      sinMirar.push(
        `Los encargos: Iridium guarda los terminados 30 días, así que faltan los de antes del ${momento(hasta - GUARDAR_MS)}.`,
      )
  }

  if ('falla' in f.pasos) sin('Los pasos del avance solo', f.pasos.falla)
  else {
    const p = dePasos(f.pasos.dato, marca, desde, hasta)
    seccion('Lo que Iridium avanzó solo', p.nuevos)
    enMarcha.push(...p.enMarcha)
    nueva.pasos = p.siguen
    contar(p.nuevos.length, 'paso solo', 'pasos solos')
    if (desde < f.pasosDesde)
      sinMirar.push(
        `Los pasos del avance solo: Iridium guarda 7 días, así que faltan los de antes del ${momento(f.pasosDesde)}.`,
      )
  }

  if ('falla' in f.trabajo) sin('Los trabajos (`docs/trabajo.md`)', f.trabajo.falla)
  else {
    const hechos = f.trabajo.dato.filter((i) => i.estado === 'hecho')
    const { nuevos, sinFecha } = nuevosDe(hechos, marca?.hechos ?? null, desde, fechaHecho)
    seccion(
      'Trabajos terminados',
      nuevos.map((i) => {
        const que = /\bHecho el \d{4}-\d{2}-\d{2}:\s*(.+)/.exec(i.texto)?.[1]
        return `- ${i.codigo} «${plano(i.titulo)}»${i.frente ? ` (${i.frente})` : ''}${que ? `: ${plano(que)}` : '.'}`
      }),
    )
    if (sinFecha)
      sinMirar.push(
        `Los trabajos: ${sinFecha === 1 ? 'hay uno hecho que no dice' : `hay ${sinFecha} hechos que no dicen`} cuándo, y no se sabe si es de este período.`,
      )
    nueva.hechos = hechos.map((i) => i.codigo)
    contar(nuevos.length, 'trabajo terminado', 'trabajos terminados')
  }

  if ('falla' in f.decisiones) sin('Las decisiones (`docs/decisiones.md`)', f.decisiones.falla)
  else {
    const { nuevos } = nuevosDe(f.decisiones.dato, marca?.decisiones ?? null, desde, (d) => d.fecha)
    seccion(
      'Decisiones nuevas',
      nuevos.map((d) => `- ${d.codigo} — ${plano(d.titulo)}`),
    )
    nueva.decisiones = f.decisiones.dato.map((d) => d.codigo)
    contar(nuevos.length, 'decisión', 'decisiones')
  }

  if ('falla' in f.commits) sin('Los commits', f.commits.falla)
  else if (f.commits.dato) {
    const { head, lista, porFecha } = f.commits.dato
    const lineas = lista
      .slice(0, COMMITS_NOMBRADOS)
      .map((c) => `- ${c.corto} ${corto(plano(c.mensaje), 160)}`)
    if (lista.length > lineas.length)
      lineas.push(
        `- Y ${lista.length - lineas.length} más, los más viejos: míralos con \`git log\` antes de contar el informe.`,
      )
    if (lista.length) secciones.push({ titulo: `Commits (${lista.length})`, lineas })
    if (porFecha) sinMirar.push(`Los commits: ${porFecha}`)
    nueva.commit = head
    contar(lista.length, 'commit', 'commits')
  }

  if ('falla' in f.preguntas) sin('Las preguntas abiertas', f.preguntas.falla)
  else {
    const antes = marca?.preguntas ?? null
    const esNueva = (q: PreguntaNueva) => antes !== null && !antes.includes(q.codigo)
    seccion(
      'Lo que espera al usuario',
      f.preguntas.dato.map(
        (q) =>
          `- ${q.codigo} — ${plano(q.pregunta)}${q.frena ? ' (frena)' : ''}${esNueva(q) ? ' (nueva)' : ''}`,
      ),
    )
    nueva.preguntas = f.preguntas.dato.map((q) => q.codigo)
    contar(f.preguntas.dato.filter(esNueva).length, 'pregunta', 'preguntas')
  }

  seccion('En marcha ahora', [...enMarcha, ...f.trabajando.map((t) => `- ${t}.`)])

  const cabeza = primero
    ? `Es el primer informe de este proyecto: no había uno anterior, así que Iridium tomó los últimos ${DIAS_PRIMER_INFORME} días, desde el ${momento(desde)} hasta el ${momento(hasta)}.`
    : `Desde el último informe (${momento(desde)}) hasta el ${momento(hasta)}.`
  const lista = [
    cabeza,
    ...(nuevas ? [] : ['No hay nada nuevo en este período.']),
    ...(sinMirar.length
      ? [`### Lo que falta en esta lista\n${sinMirar.map((x) => `- ${x.replace(/^- /, '')}`).join('\n')}`]
      : []),
    ...secciones.map((s) => `### ${s.titulo}\n${s.lineas.join('\n')}`),
  ].join('\n\n')
  return { desde, hasta, primero, nuevas, resumen: contados.join(', '), lista, marca: nueva }
}

const COMO_SE_CUENTA =
  'Cuéntaselo ahora, en tu respuesta y sin hacer otro trabajo, corto y en sus palabras: qué quedó hecho, qué se ' +
  'frenó y por qué, qué sigue y qué lo espera a él. No dejes afuera nada de la lista: lo chico se agrupa, pero se ' +
  'nombra. Los commits de un mismo trabajo van con él, sin sus códigos. Lo que quedó sin comprobar, dilo, ' +
  'y también desde cuándo cuenta y lo que falte en la lista. No sumes ' +
  'de memoria algo que no esté. Al terminar tu respuesta, Iridium anota que lo recibió: no lo escribas en ningún documento.'

/** Lo que lee la IA con la lista. */
export const paraLaIa = (n: number, lista: string): string =>
  `## Informe de avance nº ${n}, con lo que juntó Iridium\n\n${lista}\n\n${COMO_SE_CUENTA}`

/** Uno anterior, otra vez. */
export const paraRepetir = (i: InformeGuardado): string =>
  `## Informe de avance nº ${i.n}, otra vez\n\nEl usuario ya lo recibió y lo pide de nuevo: es el mismo período ` +
  `(${momento(i.desde)} a ${momento(i.hasta)}) y la misma lista de entonces. Dile que lo que pasó después va en el ` +
  `próximo.\n\n${i.lista}\n\n${COMO_SE_CUENTA}`

/** Suma un informe recibido y mueve la marca, que nunca vuelve atrás. */
export function conInforme(d: DeProyecto, i: InformeGuardado, marca: Marca): DeProyecto {
  return {
    marca: d.marca && d.marca.hasta > marca.hasta ? d.marca : marca,
    informes: [...d.informes, i].slice(-INFORMES_GUARDADOS),
  }
}

export const proximoNumero = (d: DeProyecto): number => (d.informes.at(-1)?.n ?? 0) + 1
