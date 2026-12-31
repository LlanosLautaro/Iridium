// Lo que la ventana muestra de un paso del avance solo que trabaja (frente En paralelo, PA-3, D-229 › 6): la tarjeta de
// Inicio, su menú (Frenar el avance) y la cuenta de la cabecera.
import {
  type AhoraEncargos,
  type EncargoVisto,
  ordenCorta,
  type ResumenEncargos,
  type TurnoEsperado,
} from './encargos-vista'
import { fondoCorto, tareaCorta } from './fondo'
import type { Entrada, FichaSesion } from './puente'

/** Si la sesión es un paso del avance solo trabajando: su texto; si no (o la abrió el usuario), null. */
export function avanceDe(ficha: FichaSesion | null): string | null {
  return ficha?.estado === 'trabajando' && !ficha.programa && ficha.avance ? ficha.avance : null
}

/** Cuántas IA de las copias en paralelo de un proyecto trabajan (D-254 › 2), para su tarjeta de Inicio. */
export function enParaleloDe(fichas: readonly FichaSesion[], ruta: string): number {
  const r = ruta.toLowerCase()
  return fichas.filter((f) => f.estado === 'trabajando' && f.deProyecto?.toLowerCase() === r).length
}

/**
 * Cuántas IA trabajan en un proyecto sin contar el avance solo, que tiene su señal: la del chat del proyecto y las de
 * sus copias en paralelo («● 2 trabajando», PA-7).
 */
export function trabajandoEn(ficha: FichaSesion | null, enParalelo: number): number {
  const propia = ficha?.estado === 'trabajando' && !avanceDe(ficha) ? 1 : 0
  return propia + enParalelo
}

/** Lo que una IA dejó de fondo y espera con su turno terminado (T-65); vacío si trabaja o no espera nada. */
export const deFondoDe = (f: FichaSesion | null): readonly string[] =>
  f && f.estado !== 'trabajando' ? (f.fondo ?? []) : []

/** Con su turno terminado, no terminó del todo: espera lo que dejó de fondo (T-395) o un turno que pidió (T-404). */
export const quedaEsperando = (f: FichaSesion | null): boolean =>
  deFondoDe(f).length > 0 || (!!f?.turno && f.estado !== 'trabajando')

/**
 * Las IA que trabajan en las copias en paralelo de un proyecto (D-254 › 2) y las que esperan lo que dejaron de fondo
 * (T-395) o un turno (T-404): sus fichas. Con las de `conEsperas`, también los programas que esperan (`programa`), aunque los haya lanzado
 * el chat del proyecto.
 */
export function copiasTrabajandoDe(fichas: readonly FichaSesion[], ruta: string): FichaSesion[] {
  const r = ruta.toLowerCase()
  return fichas.filter(
    (f) => (f.estado === 'trabajando' || quedaEsperando(f)) && f.deProyecto?.toLowerCase() === r,
  )
}

/**
 * Lo que trabaja en un proyecto, para el pie de su tarjeta (PA-12, D-274 › 8): los pasos del avance solo (en la carpeta
 * y en sus copias) y cuántas IA son del usuario; `lineas`, una por IA, para el título y el lector de pantalla.
 */
export interface TrabajoEnProyecto {
  avances: string[]
  tuyas: number
  lineas: string[]
  /**
   * Lo que se espera sin que nadie trabaje: los programas que corren sin su IA (T-391), lo que una dejó de fondo
   * (T-395) y el turno que pidió (T-404). Una línea por cada una.
   */
  esperan: string[]
  /** Lo primero que se espera, corto, para la tarjeta; null si nada. */
  espera: string | null
}

/** Lo que se espera, con las mismas palabras en todos lados (T-391). */
export const esperaPrograma = (orden: string): string => `Espera que termine un programa: ${orden}`
export const esperaFondo = (tareas: readonly string[]): string =>
  `Espera lo que dejó de fondo · ${fondoCorto(tareas)}`

export function trabajoEn(ficha: FichaSesion | null, copias: readonly FichaSesion[]): TrabajoEnProyecto {
  const avances: string[] = []
  const lineas: string[] = []
  const esperan: string[] = []
  let espera: string | null = null
  let tuyas = 0
  const sumar = (f: FichaSesion, donde: string) => {
    const a = avanceDe(f)
    const fondo = deFondoDe(f)
    if (f.programa) {
      esperan.push(`${esperaPrograma(f.programa)}${donde}`)
      espera ??= f.programa
    } else if (fondo.length > 0) {
      esperan.push(`${esperaFondo(fondo)}${donde}`)
      espera ??= tareaCorta(fondo[0] ?? '')
    } else if (f.turno && f.estado !== 'trabajando') {
      esperan.push(`${f.turno}${donde}`)
      espera ??= f.turno.replace(/^Espera /, '').replace(/^./, (l) => l.toLowerCase())
    } else if (a) {
      avances.push(a)
      lineas.push(`Avanzando sola: ${a}${donde}`)
    } else if (f.estado === 'trabajando') {
      tuyas++
      lineas.push(`Trabajando${donde}`)
    }
  }
  if (ficha) sumar(ficha, ' (chat del proyecto)')
  for (const c of copias)
    sumar(
      c,
      c.programa && c.ruta === c.deProyecto
        ? ' (chat del proyecto)'
        : c.frente
          ? ` (en paralelo: ${c.frente})`
          : ' (en paralelo)',
    )
  return { avances, tuyas, lineas, esperan, espera }
}

/** «Avanzando sola · Ver las fotos» con uno; «2 avanzando solas · Ver las fotos, Pegar imágenes» con varios (PA-12). */
export function textoAvances(avances: readonly string[]): string {
  return avances.length === 1
    ? `Avanzando sola · ${avances[0]}`
    : `${avances.length} avanzando solas · ${avances.join(', ')}`
}

/**
 * Las conversaciones del avance solo que trabajan en un proyecto: la de su carpeta y las de sus copias (D-274 › 8).
 * Frenar el avance las detiene todas.
 */
export function rutasDelAvance(fichas: readonly FichaSesion[], ruta: string): string[] {
  const r = ruta.toLowerCase()
  return fichas
    .filter((f) => avanceDe(f) !== null && (f.ruta.toLowerCase() === r || f.deProyecto?.toLowerCase() === r))
    .map((f) => f.ruta)
}

/**
 * Un programa de un encargo que sigue corriendo (T-348): el frente espera a que termine (compilar, abrir el motor) sin
 * ninguna IA escribiendo. `copia`, la carpeta de su IA; sin `frente`, lo lanzó el chat del proyecto.
 */
export interface ProgramaEnMarcha {
  proyecto: string
  copia: string
  frente: string | null
  titulo: string
  /** La orden entera, como la lanzó. */
  orden: string
  /** Su IA sigue sola cuando termine: no la detuvo el usuario ni está frenada la cola (T-391). */
  sigue: boolean
}

/** Lo que espera el chat de una conversación con programas corriendo y su IA quieta (T-391), en una línea. */
export function textoEsperaPrograma(programas: readonly Pick<ProgramaEnMarcha, 'orden' | 'sigue'>[]): string {
  const varios = programas.length > 1
  const cuales = programas.map((p) => ordenCorta(p.orden)).join(' · ')
  return (
    `Esperando que ${varios ? `terminen ${programas.length} programas` : 'termine un programa'}: ${cuales}` +
    (programas.every((p) => p.sigue) ? `. Sigue sola cuando ${varios ? 'terminen' : 'termine'}.` : '')
  )
}

/** Un renglón de la lista de IA que trabajan (T-373): quién y qué hace. */
export interface QuienTrabaja {
  /** La carpeta de su conversación. */
  ruta: string
  /** La carpeta del frente en `docs/modulos/`; null, el chat del proyecto. */
  frente: string | null
  /** Trabaja en una copia: su conversación es la pestaña de su frente. */
  enCopia: boolean
  /** Qué hace, si se sabe por su ficha; null: lo dice lo último de su conversación (`loQueHace`). */
  detalle: string | null
  /** No escribe: espera un programa de un encargo (T-348), lo que dejó de fondo (T-395) o un turno (T-404). */
  espera: boolean
}

export interface TrabajoDeProyecto {
  proyecto: string
  quienes: QuienTrabaja[]
}

/** Las IA que trabajan o esperan ahora, por proyecto (T-373): primero el chat del proyecto y después sus frentes. */
export function quienesTrabajan(
  fichas: readonly FichaSesion[],
  programas: readonly ProgramaEnMarcha[],
  turnos: readonly TurnoEsperado[] = [],
): TrabajoDeProyecto[] {
  const porProyecto = new Map<string, TrabajoDeProyecto>()
  for (const f of conEsperas(fichas, programas, turnos)) {
    const fondo = deFondoDe(f)
    if (f.estado !== 'trabajando' && !quedaEsperando(f)) continue
    const proyecto = f.deProyecto ?? f.ruta
    const clave = proyecto.toLowerCase()
    const enCopia = f.ruta.toLowerCase() !== clave
    const avance = avanceDe(f)
    const grupo = porProyecto.get(clave) ?? { proyecto, quienes: [] }
    grupo.quienes.push({
      ruta: f.ruta,
      frente: enCopia ? (f.frente ?? null) : null,
      enCopia,
      detalle: f.programa
        ? esperaPrograma(f.programa)
        : fondo.length > 0
          ? esperaFondo(fondo)
          : f.turno && f.estado !== 'trabajando'
            ? f.turno
            : f.resumiendo
              ? 'Resumiendo la conversación'
              : avance
                ? `Avanza sola: ${avance}`
                : null,
      espera: !!f.programa || quedaEsperando(f),
    })
    porProyecto.set(clave, grupo)
  }
  const grupos = [...porProyecto.values()]
  for (const g of grupos) g.quienes.sort((a, b) => Number(a.enCopia) - Number(b.enCopia))
  return grupos
}

/** Lo que hace una IA que trabaja, con las palabras de su chat: «Corriendo las pruebas», o «Trabajando» entre pasos. */
export function loQueHace(entradas: readonly Entrada[] | undefined): string {
  const ultima = entradas?.at(-1)
  if (!ultima) return 'Trabajando'
  return ultima.tipo === 'herramienta' ? (ultima.ahora ?? ultima.accion) : 'Trabajando'
}

/** «3 IA trabajando en 2 proyectos», y las que esperan algo, aparte: «1 IA trabajando y 1 esperando» (T-391). */
export function textoQuienes(grupos: readonly TrabajoDeProyecto[]): string {
  const todos = grupos.flatMap((g) => g.quienes)
  const esperan = todos.filter((q) => q.espera).length
  const ias = todos.length - esperan
  const partes = [ias > 0 && `${ias} IA trabajando`, esperan > 0 && `${esperan} esperando`].filter(Boolean)
  return `${partes.join(' y ')}${grupos.length > 1 ? ` en ${grupos.length} proyectos` : ''}`
}

/**
 * Las fichas más los programas de los encargos que corren sin su IA (T-348): ocupan como una que trabaja, para que la
 * pestaña y la tarjeta los muestren, y llevan `programa` para decir «Esperando» (T-391). El que lanzó una IA que sigue
 * trabajando ya se ve con ella.
 */
export function conProgramas(
  fichas: readonly FichaSesion[],
  programas: readonly ProgramaEnMarcha[],
): FichaSesion[] {
  const todas = [...fichas]
  for (const p of programas) {
    const r = p.copia.toLowerCase()
    if (todas.some((f) => f.estado === 'trabajando' && f.ruta.toLowerCase() === r)) continue
    todas.push({
      ruta: p.copia,
      estado: 'trabajando',
      preguntas: [],
      motivo: null,
      avance: p.titulo,
      programa: ordenCorta(p.orden),
      deProyecto: p.proyecto,
      ...(p.frente ? { frente: p.frente } : {}),
    })
  }
  return todas
}

/** Los turnos que se esperan en todos los proyectos, de lo que la ventana sabe de sus encargos (T-404). */
export const turnosEsperados = (encargos: readonly ResumenEncargos[]): TurnoEsperado[] =>
  encargos.flatMap((r) => r.turnos ?? [])

/**
 * Las fichas con el turno que espera cada una (T-404). La que trabaja o ya espera un programa o lo de fondo queda como
 * está: es una sola, y su chat dice eso primero. Sin ficha (al volver a abrir Iridium), se le arma una.
 */
function conTurnos(fichas: readonly FichaSesion[], turnos: readonly TurnoEsperado[]): FichaSesion[] {
  const todas = [...fichas]
  for (const t of turnos) {
    const r = t.copia.toLowerCase()
    const suyas = todas.filter((f) => f.ruta.toLowerCase() === r)
    if (suyas.some((f) => f.estado === 'trabajando' || quedaEsperando(f))) continue
    const suya = suyas[0]
    // La ficha de un turno terminado ya no dice su frente: lo dice el encargo.
    const mas = { turno: t.espera, ...(t.frente ? { deProyecto: t.proyecto, frente: t.frente } : {}) }
    if (suya) todas[todas.indexOf(suya)] = { ...suya, ...mas }
    else todas.push({ ruta: t.copia, estado: 'terminada', preguntas: [], motivo: null, ...mas })
  }
  return todas
}

/**
 * `conProgramas`, contando una sola vez a la que espera las dos cosas: el programa se suma a lo que dejó de fondo, como
 * lo dice su chat (T-395). Con `turnos`, también las que solo esperan su turno (T-404).
 */
export function conEsperas(
  fichas: readonly FichaSesion[],
  programas: readonly ProgramaEnMarcha[],
  turnos: readonly TurnoEsperado[] = [],
): FichaSesion[] {
  const suya = (p: ProgramaEnMarcha, f: FichaSesion) =>
    deFondoDe(f).length > 0 && f.ruta.toLowerCase() === p.copia.toLowerCase()
  const juntas = fichas.map((f) => {
    const ordenes = programas.filter((p) => suya(p, f)).map((p) => p.orden)
    return ordenes.length > 0 ? { ...f, fondo: [...(f.fondo ?? []), ...ordenes] } : f
  })
  const conSusProgramas = conProgramas(
    juntas,
    programas.filter((p) => !fichas.some((f) => suya(p, f))),
  )
  return conTurnos(conSusProgramas, turnos)
}

/** Un encargo en marcha que solo espera: tampoco trabaja la parte en la que está (T-395, T-396). */
const quieto = (e: EncargoVisto, por: 'programa' | 'fondo', detalle: string): EncargoVisto => ({
  ...e,
  detalle,
  quieto: por,
  partes: e.partes.map((p) => (p.estado === 'anda' ? { ...p, estado: 'espera', detalle } : p)),
})

/**
 * «Ahora» con los encargos cuya IA terminó su turno y espera su programa (T-396) o lo que dejó de fondo (T-395): siguen
 * en marcha, pero esperan. Lo de fondo lo dicen las fichas, que la ventana tiene al día.
 */
export function ahoraConEsperas(a: AhoraEncargos, fichas: readonly FichaSesion[]): AhoraEncargos {
  return {
    ...a,
    trabajando: a.trabajando.map((e) => {
      const copia = e.copia?.toLowerCase()
      const fondo = deFondoDe(fichas.find((f) => f.ruta.toLowerCase() === copia) ?? null)
      if (fondo.length === 0) return e.quieto ? quieto(e, e.quieto, e.detalle) : e
      const espera = esperaFondo(e.programa ? [...fondo, e.programa] : fondo)
      return quieto(e, 'fondo', espera.charAt(0).toLowerCase() + espera.slice(1))
    }),
  }
}
