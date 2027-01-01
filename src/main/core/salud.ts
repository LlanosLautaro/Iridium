// La salud de Iridium en el registro (T-184): si el cierre anterior no fue normal, cuánto procesador y memoria usa y
// qué tenía corriendo. Reglas puras; los archivos y las métricas de Electron, en `infra/salud.ts`.

/** La marca de la sesión abierta: se escribe al arrancar, se pone al día en cada latido y se borra al cerrar bien. */
export interface MarcaSesion {
  version: string
  /** ms del arranque. */
  desde: number
  /** ms del último latido. */
  latido: number
  /** Lo último que se vio: el uso y lo que estaba trabajando. */
  ultimo: string
}

/** Un proceso de Electron, como lo da `app.getAppMetrics()` (solo lo que se usa). */
export interface MetricaProceso {
  type: string
  /** % de un núcleo desde la medida anterior. */
  cpu: number
  /** KB en memoria. */
  memoriaKb: number
}

export interface UsoIridium {
  /** % de toda la PC, como lo muestra el Administrador de tareas, sumando los procesos de Electron. */
  cpu: number
  /** % de toda la PC del proceso principal (el que lee los proyectos, git y el motor). */
  cpuPrincipal: number
  memoriaMb: number
  procesos: number
}

/** `metricas` en % de un núcleo, como las da Electron; el resultado, en % de la PC entera (`nucleos`). */
export function resumirUso(metricas: readonly MetricaProceso[], nucleos: number): UsoIridium {
  const n = Math.max(1, nucleos)
  let cpu = 0
  let cpuPrincipal = 0
  let kb = 0
  for (const m of metricas) {
    cpu += m.cpu
    kb += m.memoriaKb
    if (m.type === 'Browser') cpuPrincipal += m.cpu
  }
  return {
    cpu: Math.round(cpu / n),
    cpuPrincipal: Math.round(cpuPrincipal / n),
    memoriaMb: Math.round(kb / 1024),
    procesos: metricas.length,
  }
}

const hora = (ms: number) => {
  const f = new Date(ms)
  const d = (n: number) => String(n).padStart(2, '0')
  return `${d(f.getDate())}/${d(f.getMonth() + 1)} ${d(f.getHours())}:${d(f.getMinutes())}:${d(f.getSeconds())}`
}

export function textoUso(u: UsoIridium, trabajando: readonly string[]): string {
  const ias = trabajando.length === 0 ? 'ninguna IA trabajando' : `trabajando: ${trabajando.join(', ')}`
  return `procesador ${u.cpu} % de la PC (principal ${u.cpuPrincipal} %), ${u.memoriaMb} MB en ${u.procesos} procesos; ${ias}`
}

/** La línea del registro cuando la marca del arranque anterior sigue ahí: Iridium se cerró sin pasar por su cierre. */
export function textoCierreAnterior(m: MarcaSesion): string {
  return (
    `El cierre anterior no fue normal: ${m.version} abierto desde ${hora(m.desde)}, ` +
    `vivo por última vez a las ${hora(m.latido)} (${m.ultimo})`
  )
}

/** Cuántos minutos seguidos de uso alto hacen falta para anotarlo, y cada cuánto se repite como mucho. */
export const UMBRAL_CPU = 40
export const MINUTOS_ALTO = 3
export const REPETIR_ALTO_MIN = 10

/**
 * Lleva la cuenta de los minutos de uso alto. Devuelve true cuando hay que anotarlo: al tercer minuto seguido por
 * encima del umbral, y después como mucho cada diez minutos mientras siga.
 */
export class VigiaUsoAlto {
  private seguidos = 0
  private ultimaVez = Number.NEGATIVE_INFINITY

  medir(cpu: number, minuto: number): boolean {
    if (cpu < UMBRAL_CPU) {
      this.seguidos = 0
      return false
    }
    this.seguidos++
    if (this.seguidos < MINUTOS_ALTO) return false
    if (minuto - this.ultimaVez < REPETIR_ALTO_MIN) return false
    this.ultimaVez = minuto
    return true
  }
}

/**
 * Una lectura que se pide de nuevo mientras corre no se apila: corre una vez más al terminar, con lo último. Con
 * `pausaMs`, esa vez más espera ese tiempo antes de empezar (y junta lo que llegue mientras): con varias IA escribiendo
 * sin parar, la lectura no corre una detrás de otra (T-187).
 */
export function sinApilar<T>(leer: () => Promise<T>, pausaMs = 0): () => Promise<T> {
  let enCurso: Promise<T> | null = null
  let otraVez: Promise<T> | null = null
  return () => {
    // En la pausa ya no corre ninguna, pero la que viene ya está pedida: va con esa.
    if (otraVez) return otraVez
    if (!enCurso) {
      enCurso = leer().finally(() => {
        enCurso = null
      })
      return enCurso
    }
    otraVez = enCurso
      .catch(() => undefined)
      .then(() => (pausaMs > 0 ? new Promise((r) => setTimeout(r, pausaMs)) : undefined))
      .then(() => {
        otraVez = null
        enCurso = leer().finally(() => {
          enCurso = null
        })
        return enCurso
      })
    return otraVez
  }
}

/**
 * `sinApilar` para lo que se lee de varias carpetas: una fila por clave, que se olvida cuando no queda nada en curso.
 * Los que comparten una lectura reciben el mismo valor: no se cambia.
 */
export function sinApilarPorClave<T>(leer: (clave: string) => Promise<T>): (clave: string) => Promise<T> {
  const filas = new Map<string, { pedir: () => Promise<T>; esperan: number }>()
  return async (clave) => {
    let fila = filas.get(clave)
    if (!fila) {
      fila = { pedir: sinApilar(() => leer(clave)), esperan: 0 }
      filas.set(clave, fila)
    }
    fila.esperan++
    try {
      return await fila.pedir()
    } finally {
      fila.esperan--
      if (fila.esperan === 0) filas.delete(clave)
    }
  }
}

/** Corre `f` cuando haya lugar: como mucho `lugares` a la vez, en el orden en que se piden. */
export function conLugares(lugares: number): <T>(f: () => Promise<T>) => Promise<T> {
  let libres = lugares
  const fila: (() => void)[] = []
  return async (f) => {
    if (libres > 0) libres--
    else await new Promise<void>((r) => fila.push(r))
    try {
      return await f()
    } finally {
      const sigue = fila.shift()
      if (sigue) sigue()
      else libres++
    }
  }
}

/** La memoria del proceso principal, en MB. */
export interface MemoriaPrincipal {
  /** La de JavaScript: lo que llena el techo de 4 GB. */
  js: number
  /** De esa, la de objetos grandes: textos de documentos, conversaciones y archivos enteros. */
  grandes: number
  /** Lo que JavaScript tiene fuera de su memoria (archivos sin convertir a texto). */
  externa: number
  /** Todo el proceso, como lo muestra el Administrador de tareas. */
  total: number
}

/** Desde cuántos MB de JavaScript se anota, y cuánto tiene que crecer para anotarlo otra vez. */
export const MEMORIA_ALTA_MB = 600
export const MEMORIA_CRECE = 1.5
/** Mientras sigue alta, se anota de nuevo cada tanto. */
export const REPETIR_MEMORIA_MS = 10 * 60_000
/** Cuántas subidas desde abajo se anotan en ese tiempo; las que pasan el triple del umbral, siempre. */
export const SUBIDAS_SEGUIDAS = 5

/**
 * Cuándo anotar la memoria del proceso principal (T-455): al pasar los 600 MB, cada vez que crece la mitad más (un
 * cierre por memoria llega en segundos: lo último anotado queda cerca del final), cada diez minutos mientras siga alta y
 * al volver a bajar, con su pico. Si sube y baja sin parar, las subidas chicas dejan de anotarse por un rato.
 */
export class VigiaMemoria {
  private anotada: number | null = null
  private pico = 0
  private cuando = 0
  private subidas: number[] = []

  /** Otro umbral, solo para las pruebas; baja a los dos tercios. */
  constructor(private readonly alta = MEMORIA_ALTA_MB) {}

  medir(js: number, ahora: number): { tipo: 'sube' } | { tipo: 'baja'; pico: number } | null {
    if (this.anotada === null) {
      this.subidas = this.subidas.filter((c) => ahora - c < REPETIR_MEMORIA_MS)
      if (js < (this.subidas.length < SUBIDAS_SEGUIDAS ? this.alta : this.alta * 3)) return null
      this.subidas.push(ahora)
      this.anotada = js
      this.cuando = ahora
      this.pico = js
      return { tipo: 'sube' }
    }
    this.pico = Math.max(this.pico, js)
    if (js < (this.alta * 2) / 3) {
      const pico = this.pico
      this.anotada = null
      return { tipo: 'baja', pico }
    }
    const sigueAlta = js >= this.alta && ahora - this.cuando >= REPETIR_MEMORIA_MS
    if (js < this.anotada * MEMORIA_CRECE && !sigueAlta) return null
    this.anotada = js
    this.cuando = ahora
    return { tipo: 'sube' }
  }
}

export function textoMemoria(m: MemoriaPrincipal, haciendo: string, trabajando: readonly string[]): string {
  const ias = trabajando.length === 0 ? 'ninguna IA trabajando' : `trabajando: ${trabajando.join(', ')}`
  return (
    `JavaScript ${m.js} MB (objetos grandes ${m.grandes}), fuera de JavaScript ${m.externa} MB, ` +
    `proceso principal entero ${m.total} MB; en marcha: ${haciendo || 'nada anotado'}; ${ias}`
  )
}
