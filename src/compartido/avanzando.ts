// Lo que la ventana muestra de un paso del avance solo que trabaja (frente En paralelo, PA-3, D-229 › 6): la tarjeta de
// Inicio, su menú (Frenar el avance) y la cuenta de la cabecera.
import type { Entrada, FichaSesion } from './puente'

/** Si la sesión es un paso del avance solo trabajando: su texto; si no (o la abrió el usuario), null. */
export function avanceDe(ficha: FichaSesion | null): string | null {
  return ficha?.estado === 'trabajando' && ficha.avance ? ficha.avance : null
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

/** Las IA que trabajan en las copias en paralelo de un proyecto (D-254 › 2): sus fichas. */
export function copiasTrabajandoDe(fichas: readonly FichaSesion[], ruta: string): FichaSesion[] {
  const r = ruta.toLowerCase()
  return fichas.filter((f) => f.estado === 'trabajando' && f.deProyecto?.toLowerCase() === r)
}

/**
 * Lo que trabaja en un proyecto, para el pie de su tarjeta (PA-12, D-274 › 8): los pasos del avance solo (en la carpeta
 * y en sus copias) y cuántas IA son del usuario; `lineas`, una por IA, para el título y el lector de pantalla.
 */
export interface TrabajoEnProyecto {
  avances: string[]
  tuyas: number
  lineas: string[]
}

export function trabajoEn(ficha: FichaSesion | null, copias: readonly FichaSesion[]): TrabajoEnProyecto {
  const avances: string[] = []
  const lineas: string[] = []
  let tuyas = 0
  const sumar = (f: FichaSesion, donde: string) => {
    const a = avanceDe(f)
    if (a) {
      avances.push(a)
      lineas.push(`Avanzando sola: ${a}${donde}`)
    } else if (f.estado === 'trabajando') {
      tuyas++
      lineas.push(`Trabajando${donde}`)
    }
  }
  if (ficha) sumar(ficha, ' (chat del proyecto)')
  for (const c of copias) sumar(c, c.frente ? ` (en paralelo: ${c.frente})` : ' (en paralelo)')
  return { avances, tuyas, lineas }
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
  /** Un programa de un encargo que corre sin su IA (T-348). */
  programa: boolean
}

export interface TrabajoDeProyecto {
  proyecto: string
  quienes: QuienTrabaja[]
}

/** Las IA que trabajan ahora, por proyecto (T-373): primero el chat del proyecto y después sus frentes. */
export function quienesTrabajan(
  fichas: readonly FichaSesion[],
  programas: readonly ProgramaEnMarcha[],
): TrabajoDeProyecto[] {
  const porProyecto = new Map<string, TrabajoDeProyecto>()
  conProgramas(fichas, programas).forEach((f, i) => {
    if (f.estado !== 'trabajando') return
    const proyecto = f.deProyecto ?? f.ruta
    const clave = proyecto.toLowerCase()
    const programa = i >= fichas.length
    const enCopia = f.ruta.toLowerCase() !== clave
    const avance = avanceDe(f)
    const grupo = porProyecto.get(clave) ?? { proyecto, quienes: [] }
    grupo.quienes.push({
      ruta: f.ruta,
      frente: enCopia ? (f.frente ?? null) : null,
      enCopia,
      detalle: programa
        ? `Corre un programa: ${avance}`
        : f.resumiendo
          ? 'Resumiendo la conversación'
          : avance
            ? `Avanza sola: ${avance}`
            : null,
      programa,
    })
    porProyecto.set(clave, grupo)
  })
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

/** «3 IA trabajando en 2 proyectos», y los programas aparte: «1 IA trabajando y 1 programa corriendo». */
export function textoQuienes(grupos: readonly TrabajoDeProyecto[]): string {
  const todos = grupos.flatMap((g) => g.quienes)
  const programas = todos.filter((q) => q.programa).length
  const ias = todos.length - programas
  const partes = [
    ias > 0 && `${ias} IA trabajando`,
    programas > 0 && `${programas} ${programas === 1 ? 'programa' : 'programas'} corriendo`,
  ].filter(Boolean)
  return `${partes.join(' y ')}${grupos.length > 1 ? ` en ${grupos.length} proyectos` : ''}`
}

/**
 * Las fichas más los programas de los encargos que corren sin su IA (T-348): cuentan como trabajando en la pestaña, en la
 * tarjeta y para reiniciar, igual que al cerrar. El que lanzó una IA que sigue trabajando ya se ve con ella.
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
      deProyecto: p.proyecto,
      ...(p.frente ? { frente: p.frente } : {}),
    })
  }
  return todas
}
