// Lo que la ventana muestra de los encargos de un proyecto (En paralelo, parte 7; T-339, T-353, PA-I22,
// `modulos/paralelo/ux.md` › PA-16, PA-17, PA-19, PA-20): «Ahora» en Frentes, el encargo de cada frente y el pie de la
// tarjeta en Inicio. Lo arma `main/core/ahora.ts`; esto son los datos y cómo se dicen.

/** Una parte del encargo: prepararlo en su copia y meterlo en el proyecto. */
export interface ParteEncargo {
  texto: string
  estado: 'hecha' | 'anda' | 'espera' | 'falta'
  /** Qué espera, o dónde anda. */
  detalle: string
}

export interface EncargoVisto {
  id: string
  titulo: string
  /** La carpeta del frente (`docs/modulos/<frente>`). */
  frente: string
  /** Dónde trabaja o qué espera, en palabras del usuario. */
  detalle: string
  /** Desde cuándo trabaja o espera. */
  desde: number
  /** El programa que corre, entero. */
  programa?: string
  /** Ya se lanzó alguna vez: no está «por empezar». */
  empezo: boolean
  /** La carpeta de su copia, si ya la tiene: la de su conversación. */
  copia?: string
  /** Qué espera, si no trabaja y sigue cuando se dé: el motor, la carpeta, las pruebas. */
  espera?: string
  /** Cómo empieza uno de la cola, si no es cuando le toque: a la fuerza, o cuando alguien lo empiece. */
  arranque?: 'ya' | 'mano'
  /** En qué lista se puede cambiar su lugar (E-213); sin esto, su lugar no se elige. */
  ordena?: 'fila' | 'cola'
  /** La IA del proyecto lo detuvo solo a él, y por qué. */
  detenido?: { desde: number; por: string }
  /** No sigue hasta que haya lugar en la papelera de las copias, aunque su IA todavía escriba (T-407). */
  frenado?: true
  partes: ParteEncargo[]
  lograr: string
  comprobar: string
  noTocar: string
  cambia: string[]
  entrega: string[]
}

/** Algo que nadie más puede resolver (PA-19). `seguir`: se resuelve ahí, con «Que siga». */
export interface NecesitaVisto {
  clave: string
  titulo: string
  detalle: string
  encargo?: EncargoVisto
  seguir?: true
  /** Se resuelve borrando algo de la papelera de las copias (T-382). */
  papelera?: true
}

export interface TurnoVisto {
  que: string
  /** El frente que lo tiene; null si es el chat del proyecto o un frente de otro proyecto. */
  frente: string | null
  quien: string
  desde: number
  /** Lo que corre con él y desde cuándo (T-408); `orden`, solo si es de este proyecto. */
  corre?: { desde: number; orden?: string }
  /** Cómo lo tiene, si no lo está usando. */
  detalle: string
  /** El frente que sigue en la fila. */
  sigue: string | null
  /** Sigue algo que pidió el chat del proyecto. */
  sigueChat?: true
  /** Siguen las pruebas completas, que corre Iridium sola. */
  sigueCompleta?: true
}

/** Una vez que Iridium borró solo copias viejas de su papelera porque faltaba lugar (T-407). */
export interface VezBorrada {
  cuando: number
  /** Los bytes que se liberaron de verdad. */
  libero: number
  /** Para qué hizo falta, en palabras. */
  para: string
  /** `id`, el nombre de su carpeta; `cuando`, de cuándo era. */
  copias: { proyecto: string; id: string; cuando: number; libero: number }[]
}

/** El encargo que más ocupa en la papelera de las copias, cuando está cerca de su tope (T-431). */
export interface OcupaMasVisto {
  titulo: string
  detalle: string
}

/** La cola detenida sin que la frenara el usuario (T-441): nadie empieza ni recibe un turno, y se puede soltar. */
export interface DetenidaVista {
  /** `director`, la IA del proyecto; `version`, está por entrar una versión nueva de Iridium: vale para todos. */
  quien: 'director' | 'version'
  desde: number
  por: string
  /** Lo que todavía tiene que terminar. */
  faltan: string[]
}

/** Lo que el usuario cambia de la cola desde «Ahora» (E-213): el lugar de uno, cómo empieza, o soltar lo detenido. */
export type OrdenDeCola =
  | { que: 'mover'; id: string; donde: 'antes' | 'despues'; de: string }
  | { que: 'empezar'; id: string; como: 'ya' | 'cola' }
  /** Sin ninguno, la cola entera. */
  | { que: 'soltar'; ids: string[] }

/** Alguien en la fila de un turno (E-213), en el orden en que se reparte. */
export interface PuestoVisto {
  lugar: number
  /** `corrida`, unas pruebas que pidió la IA del proyecto sin la carpeta (T-463); `completa`, las que corre Iridium sola
   * (E-195); `otro`, alguien de otro proyecto. */
  quien: 'encargo' | 'chat' | 'corrida' | 'completa' | 'otro'
  /** El encargo. */
  id?: string
  titulo?: string
  /** Lo que va a correr, si lo dijo y es de este proyecto. */
  orden?: string
  desde: number
  /** Espera primero este otro turno, y está en esa fila: acá solo ocupa su lugar. */
  en?: RecursoVisto
  /** Qué la frena, si no es solo que otro tiene el turno. */
  porque?: string
}

/** Cuántos encargos van para la próxima completa y cómo salió la última. */
export interface CompletaVista {
  titulo: string
  detalle: string
  /** Cuándo terminó la última. */
  cuando?: number
  /** La última salió en rojo. */
  mal?: true
}

export interface AhoraEncargos {
  /** El usuario frenó la cola (PA-20). */
  frenada: boolean
  detenida?: DetenidaVista[]
  /** La fila de cada turno que alguien de este proyecto espera. */
  filas: Record<RecursoVisto, PuestoVisto[]>
  necesita: NecesitaVisto[]
  trabajando: EncargoVisto[]
  /** Los que no trabajan, en el orden en que se reparte: primero los que ya empezaron. */
  cola: EncargoVisto[]
  turnos: TurnoVisto[]
  /** Los que terminaron hoy, el último primero. */
  hechos: { id: string; titulo: string; frente: string; resumen: string }[]
  /** Lo que se borró solo de la papelera en el último mes, de todos los proyectos: es una sola. La última vez primero. */
  borradas?: VezBorrada[]
  /** La papelera es una sola: puede ser de otro proyecto. Sin esto, no está cerca de su tope. */
  ocupaMas?: OcupaMasVisto
  /** Las pruebas completas, si el proyecto pide que las corra Iridium (E-195). */
  completa?: CompletaVista
}

/** Lo que se usa de a uno: la carpeta es la de cada proyecto; el motor y las pruebas, de toda la PC. */
export type RecursoVisto = 'carpeta' | 'motor' | 'pruebas'

/** Una IA que pidió un turno (la carpeta, el motor o las pruebas) y no puede seguir hasta tenerlo (T-404). */
export interface TurnoEsperado {
  proyecto: string
  /** La carpeta de su conversación. */
  copia: string
  /** null, el chat del proyecto. */
  frente: string | null
  recurso: RecursoVisto
  /** Su lugar en la fila de ese recurso, contando a los de otros proyectos; null si la papelera llena lo frena. */
  lugar: number | null
  /** Ya cerró su encargo: su turno es para juntarlo. */
  cerrado?: true
  /** Qué más la frena, si el turno no lo tiene otro. */
  porque?: string
  /** Qué espera, con las palabras de su chat: «Espera las pruebas: las tiene «Lo de armas»». */
  espera: string
}

/** Lo mismo en números, de cada proyecto con algo abierto: para Inicio. */
export interface ResumenEncargos {
  proyecto: string
  trabajando: number
  esperan: number
  necesitan: number
  frenada: boolean
  /** De los que esperan, los que todavía no empezaron. */
  porEmpezar: number
  /** Los que esperan un turno: también cuentan en `esperan`, salvo el chat del proyecto. */
  turnos?: TurnoEsperado[]
}

/** El programa como se lee en un renglón: sin las carpetas de cada ruta y sin pasarse de largo. */
export function ordenCorta(orden: string): string {
  const t = orden
    .trim()
    .replace(/^call\s+/i, '')
    .replace(/"([^"]*)"|(\S+)/g, (todo, entre: string | undefined, suelta: string | undefined) => {
      const palabra = entre ?? suelta ?? todo
      return /^[a-z]:[\\/]|^\.{1,2}[\\/]/i.test(palabra)
        ? palabra.replace(/[\\/]+$/, '').replace(/^.*[\\/]/, '')
        : todo
    })
    .trim()
  return t.length > 60 ? `${t.slice(0, 59).trimEnd()}…` : t
}

/** Cuánto hace, corto: «recién», «6 min», «2 h 5 min», «3 días». */
export function haceCuanto(desde: number, ahora: number): string {
  const min = Math.floor((ahora - desde) / 60_000)
  if (min < 1) return 'recién'
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return min % 60 ? `${h} h ${min % 60} min` : `${h} h`
  const dias = Math.floor(h / 24)
  return `${dias} ${dias === 1 ? 'día' : 'días'}`
}

/**
 * El pie de la tarjeta en Inicio por los encargos (T-353); null si no hay nada que decir. Lo que trabaja o corre ya
 * tiene su señal. `conSenal`: la tarjeta ya muestra algo en marcha, y va corto; `filaDicha`: esa señal es la de la fila,
 * que no se repite.
 */
export function pieDeEncargos(
  r: ResumenEncargos | undefined,
  { conSenal = false, filaDicha = false } = {},
): { texto: string; tono: 'ambar' | 'gris'; icono: 'espera' | 'pausa' | 'reloj' } | null {
  if (!r) return null
  if (r.necesitan)
    return {
      texto: conSenal
        ? r.necesitan === 1
          ? '1 te necesita'
          : `${r.necesitan} te necesitan`
        : r.necesitan === 1
          ? 'Un encargo te necesita'
          : `${r.necesitan} encargos te necesitan`,
      tono: 'ambar',
      icono: 'espera',
    }
  if (r.frenada) return { texto: 'Cola frenada', tono: 'ambar', icono: 'pausa' }
  const enFila = (r.turnos ?? []).filter((t) => t.lugar !== null).length
  const porSeguir = r.esperan - r.porEmpezar - (r.turnos ?? []).filter((t) => t.frente !== null).length
  const partes = [
    enFila > 0 && !filaDicha && `${enFila} en la fila`,
    porSeguir > 0 && `${porSeguir} por seguir`,
    r.porEmpezar > 0 && `${r.porEmpezar} por empezar`,
  ].filter((x): x is string => !!x)
  return partes.length ? { texto: partes.join(' · '), tono: 'gris', icono: 'reloj' } : null
}
