// Lo que Iridium podría repartir solo en un proyecto que trabaja por encargos, y por qué no lo demás (PA-I21, primera
// parte; T-339, `modulos/paralelo/director-tecnico.md`). Sin disco y sin lanzar nada: qué hay y en qué orden lo dice el
// avance solo (`AvanceSolo.paraRepartir`), y acá se le suma lo que saben los encargos.
import type { TamanoPaso } from '../../compartido/puente'
import type { PasoSolo } from './avance'
import {
  clave,
  type DatosEncargos,
  type Encargo,
  estaFrenada,
  mismoProyecto,
  ocupaLugar,
  paraRetomar,
  type Situacion,
  sePisan,
  terminado,
} from './encargos'

/** Por qué un paso de una ruta no se puede tomar, por lo que dicen los documentos. */
export type MotivoPaso =
  | 'pausa'
  | 'pregunta'
  | 'respuesta'
  | 'depende'
  | 'ya-paso'
  | 'sin-saber'
  | 'orden'
  | 'hito'
  | 'visto-bueno'
  | 'no-sola'
  | 'sin-tamano'

/** Un paso sin hacer de una ruta (o un trabajo del Núcleo), con por qué no se puede tomar; `motivo` null, se puede. */
export interface PasoMirado {
  paso: Omit<PasoSolo, 'tamano'> & { tamano: TamanoPaso | null }
  documento: string
  /** Los `T-n` y la iteración que nombra. */
  codigos: string[]
  /** Lo que toca su frente; null si no lo dice. */
  toca: string[] | null
  motivo: MotivoPaso | null
  detalle?: string
}

/** Lo que vale para todo el proyecto: mientras dure, no se repartiría nada. */
export type FrenoRepartir =
  | 'frenada'
  | 'apagar'
  | 'apagado'
  | 'horario'
  | 'actualizar'
  | 'usando-iridium'
  | 'tuyas'
  | 'en-uso'
  | 'afuera'
  | 'sin-uso'
  | 'sin-sesion'
  | 'lleno'

export type MotivoRepartir =
  | MotivoPaso
  | FrenoRepartir
  | 'apagado-aca'
  | 'trabajando'
  | 'encargo'
  | 'fallo'
  | 'detenido'
  | 'copia-abierta'
  | 'choca'
  | 'sin-toca'
  | 'carpeta'
  | 'reciente'
  | 'tamano'
  | 'uso'

interface PorQue<M> {
  motivo: M
  detalle?: string
}

/** Una cosa por hacer: `motivo` null si se podría repartir ahora. */
export interface CosaPorRepartir {
  tipo: 'respuesta' | 'comentario' | 'al-dia' | 'revision' | 'paso'
  que: string
  /** Cómo se llama su frente; null si no es de ninguno. */
  frente: string | null
  /** La carpeta de su frente (`docs/modulos/<carpeta>`); vacía sin frente. */
  carpeta: string
  tamano: TamanoPaso | null
  /** De dónde sale: el documento, con su línea si la tiene. */
  de: string
  /** Con qué códigos la nombraría un encargo. */
  codigos: string[]
  toca: string[] | null
  motivo: MotivoRepartir | null
  detalle?: string
}

export interface ListaPorRepartir {
  /** Lo que frena a todo el proyecto ahora; null si nada. */
  freno: PorQue<FrenoRepartir> | null
  /** Primero lo que se podría repartir, en orden; después, lo demás. */
  cosas: CosaPorRepartir[]
}

/** Lo que solo espera un rato: si además tiene un encargo o choca, eso explica más. */
const PASAJEROS: ReadonlySet<MotivoRepartir> = new Set(['reciente', 'tamano', 'uso'])

/** Que se usó hace poco va último: pedir la lista en el chat ya cuenta como usarlo, y taparía lo demás. */
const DE_PASO: ReadonlySet<FrenoRepartir> = new Set(['en-uso', 'afuera'])

const nombra = (e: Encargo, codigos: readonly string[]) =>
  codigos.some((c) => new RegExp(`\\b${c}\\b`).test(`${e.titulo}\n${e.lograr}`))

const cual = (e: Encargo) => `${e.id} «${e.titulo}»`

/** Por qué no, por los encargos que hay; null si por ellos se puede. */
function porLosEncargos(
  c: CosaPorRepartir,
  abiertos: readonly Encargo[],
  d: DatosEncargos,
  proyecto: string,
  s: Situacion,
): PorQue<MotivoRepartir> | null {
  // Lo de un frente, por su frente: tiene un encargo a la vez. Lo demás, si un encargo lo nombra.
  const deUnFrente = c.tipo === 'paso' && c.carpeta !== ''
  const suyo = abiertos.find((e) =>
    deUnFrente ? clave(e.frente) === clave(c.carpeta) : nombra(e, c.codigos),
  )
  if (suyo) {
    if (suyo.estado === 'frenado' && !paraRetomar(suyo))
      return { motivo: suyo.frenadoPor === 'usuario' ? 'detenido' : 'fallo', detalle: cual(suyo) }
    return { motivo: 'encargo', detalle: cual(suyo) }
  }
  if (!deUnFrente) {
    // Toca los documentos de todos: se hace en la carpeta del proyecto.
    const turno = d.turnos.find(
      (t) => t.que === 'carpeta' && t.encargo !== 'chat' && mismoProyecto(t.proyecto, proyecto),
    )
    const e = turno && d.encargos.find((x) => x.id === turno.encargo)
    return turno ? { motivo: 'carpeta', detalle: e ? cual(e) : turno.encargo } : null
  }
  if (s.copiasAjenas.some((x) => mismoProyecto(x.proyecto, proyecto) && clave(x.frente) === clave(c.carpeta)))
    return { motivo: 'copia-abierta' }
  const enMarcha = abiertos.filter((e) => ocupaLugar(e, s))
  const [primero] = enMarcha
  if (!primero) return null
  // También uno detenido o que falló: lo que cambió sigue en su copia, sin juntar.
  if (!c.toca) return { motivo: 'sin-toca', detalle: cual(primero) }
  for (const e of enMarcha) {
    const en = sePisan(e, { cambia: c.toca, entrega: [] }, s.deAUno)
    if (en.length) return { motivo: 'choca', detalle: `${cual(e)}: los dos cambian ${en.join(' y ')}` }
  }
  return null
}

/**
 * La lista del avance solo, con lo que dicen los encargos. El motivo de cada cosa es el que no se arregla esperando un
 * rato: primero lo que dicen sus documentos, después los encargos, después el uso y al final lo que frena a todo.
 */
export function conLosEncargos(
  lista: ListaPorRepartir,
  d: DatosEncargos,
  proyecto: string,
  s: Situacion,
): ListaPorRepartir {
  const abiertos = d.encargos.filter((e) => mismoProyecto(e.proyecto, proyecto) && !terminado(e))
  const freno: ListaPorRepartir['freno'] = estaFrenada(d, proyecto)
    ? { motivo: 'frenada' }
    : lista.freno && !DE_PASO.has(lista.freno.motivo)
      ? lista.freno
      : !s.hayUso
        ? { motivo: 'sin-uso' }
        : s.aLaVez - s.otrosTrabajando - s.respondiendo.size <= 0
          ? { motivo: 'lleno' }
          : lista.freno
  const cosas = lista.cosas.map((c): CosaPorRepartir => {
    const suyo =
      c.motivo === null || PASAJEROS.has(c.motivo) ? porLosEncargos(c, abiertos, d, proyecto, s) : null
    const porque = suyo ?? (c.motivo === null ? freno : null)
    if (!porque) return c
    const { detalle: _, ...resto } = c
    return { ...resto, ...porque }
  })
  const espera = (c: CosaPorRepartir) => c.motivo === null || c.motivo === freno?.motivo
  return { freno, cosas: [...cosas.filter(espera), ...cosas.filter((c) => !espera(c))] }
}

const POR_QUE: Record<MotivoRepartir, (detalle: string) => string> = {
  pausa: () => 'su frente está en pausa',
  pregunta: (q) => `espera tu respuesta a ${q}`,
  respuesta: (q) => `espera a que la IA procese tu respuesta a ${q}`,
  depende: (que) =>
    que ? `depende de otra cosa: ${que}` : 'está anotado que depende de otra cosa, sin decir aparte de cuál',
  'sin-saber': (que) => `puede que todavía espere algo, y eso Iridium no lo puede comprobar: ${que}`,
  'ya-paso': (que) => `lo que esperaba ya no lo frena: ${que}. Falta que la IA lo anote en su ruta`,
  orden: (antes) => `va después de «${antes}», que todavía no está hecho`,
  hito: (que) => `todavía no le toca: ${que}`,
  'visto-bueno': () => 'es tu visto bueno: lo das tú',
  'no-sola': () => 'necesita algo de ti: su ruta no dice que la IA pueda hacerlo sola',
  'sin-tamano': () => 'nadie anotó si es chico, mediano o grande',
  frenada: () => 'frenaste la cola con Frenar todo',
  apagar: () => 'pediste cerrar Iridium o apagar la PC al terminar',
  apagado: () => 'el avance solo está apagado en Ajustes',
  'apagado-aca': () => 'lo apagaste para que no avance solo',
  horario: (h) => `está fuera del horario que elegiste (${h})`,
  actualizar: () => 'hay una versión nueva de Iridium por entrar',
  'usando-iridium': () => 'estás usando Iridium, y elegiste que avance solo cuando no lo usas',
  tuyas: () => 'trabaja una IA que abriste tú, y elegiste que avance solo cuando no usas Iridium',
  'en-uso': () => 'usaste este proyecto hace menos de 10 minutos',
  afuera: () => 'usaste este proyecto fuera de Iridium hace poco',
  'sin-uso': () => 'no queda uso de la IA, contando lo que dejas libre',
  'sin-sesion': () => 'falta iniciar sesión con la IA',
  lleno: () => 'ya trabajan todas las IA que pueden a la vez',
  trabajando: () => 'el avance solo todavía trabaja en este proyecto',
  encargo: (e) => `ya tiene un encargo abierto: ${e}`,
  fallo: (e) => `su encargo falló dos veces y no se intenta otra vez: ${e}`,
  detenido: (e) => `detuviste su encargo: ${e}`,
  'copia-abierta': () => 'su frente ya trabaja aparte, en paralelo',
  choca: (e) => `se pisaría con ${e}, que no se puede mezclar`,
  'sin-toca': (e) =>
    `su frente no dice qué archivos toca, y podría pisarse con un encargo sin terminar: ${e}`,
  carpeta: (e) => `espera a que ${e} deje libre la carpeta del proyecto`,
  reciente: () => 'ya se intentó hace poco y no quedó hecho',
  tamano: () => 'elegiste que no avance solo con trabajos de ese tamaño',
  uso: (cuanto) => `no entra en el uso que queda: ${cuanto}`,
}

/** Por qué no se reparte, en palabras del usuario. */
export const porQueNo = (p: PorQue<MotivoRepartir>): string => POR_QUE[p.motivo](p.detalle ?? '')
